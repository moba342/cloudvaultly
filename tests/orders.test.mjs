import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { randomUUID } from "node:crypto";
const source = await readFile(
  new URL("../lib/orders/core.ts", import.meta.url),
  "utf8",
);
const {
  placeOrder,
  validateOrder,
  isAuthorized,
  publicOrder,
  digest,
  remainingQuantity,
  privateOrders,
} = await import(
  `data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source, { mode: "transform" })).toString("base64")}`
);
const catalog = [
  {
    slug: "fixture-compute",
    name: "Fixture compute",
    variations: [
      { id: "small", name: "Small", priceCents: 1500 },
      { id: "large", name: "Large", priceCents: 2500 },
      { id: "quote", name: "Scoped" },
    ],
  },
];
const input = {
  customer: { name: "Test Buyer", email: "test@example.invalid" },
  lines: [
    { slug: "fixture-compute", variation: "small", quantity: 2, priceCents: 1 },
  ],
};
function memory() {
  let state = { version: 1, orders: [], limits: {} },
    version = 0;
  return {
    read: async () => ({
      state: structuredClone(state),
      version: String(version),
    }),
    write: async (next, expected) => {
      if (expected !== String(version)) return false;
      state = structuredClone(next);
      version++;
      return true;
    },
  };
}
function options(overrides = {}) {
  return {
    repository: memory(),
    input,
    catalog,
    key: randomUUID(),
    accessCode: "x".repeat(43),
    eligibility: () => ({ allowed: true, quantity: null }),
    rateKey: "fixture-client",
    ...overrides,
  };
}
test("server derives prices from catalog; invalid, duplicate and unpriced lines fail closed", () => {
  const order = validateOrder(
    { ...input, subtotalCents: 1, currency: "USDT" },
    catalog,
  );
  assert.equal(order.subtotalCents, 3000);
  assert.equal(order.lines[0].priceCents, 1500);
  for (const quantity of [0, -1, 100, 1.5, "2"])
    assert.throws(() =>
      validateOrder(
        { ...input, lines: [{ ...input.lines[0], quantity }] },
        catalog,
      ),
    );
  for (const lines of [
    [],
    [...input.lines, ...input.lines],
    [{ ...input.lines[0], slug: "missing" }],
    [{ ...input.lines[0], variation: "quote" }],
  ])
    assert.throws(() => validateOrder({ ...input, lines }, catalog));
  assert.throws(() =>
    validateOrder({ ...input, customer: { name: "", email: "bad" } }, catalog),
  );
  assert.throws(() =>
    validateOrder(
      { ...input, customer: { name: "Test Buyer", email: "invalid" } },
      catalog,
    ),
  );
});
test("authorization requires explicit current evidence and permission, independently of stock", () => {
  const record = {
    authorized: true,
    allowOrders: true,
    evidenceReference: "fixture-only-evidence",
    expiresAt: "2099-01-01T00:00:00Z",
  };
  assert.equal(isAuthorized(record), true);
  for (const invalid of [
    undefined,
    { ...record, evidenceReference: "" },
    { ...record, authorized: false },
    { ...record, allowOrders: false },
    { ...record, expiresAt: "invalid" },
    { ...record, expiresAt: "2020-01-01" },
  ])
    assert.equal(isAuthorized(invalid), false);
});
test("durably saved order receives unique reference, private capability hash and unpaid status", async () => {
  const opts = options();
  const order = await placeOrder(opts);
  assert.match(order.id, /^CV-[A-F0-9]{24}$/);
  assert.equal(order.paymentStatus, "unpaid");
  assert.equal(order.status, "pending-payment");
  assert.equal((await opts.repository.read()).state.orders[0].id, order.id);
  assert.equal(order.accessHash, digest(opts.accessCode));
  assert.equal(order.subtotalCents, 3000);
  const receipt = publicOrder(order);
  assert.equal(receipt.customer, undefined);
  assert.equal(receipt.accessHash, undefined);
  assert.equal(receipt.idempotencyHash, undefined);
  assert.equal(
    publicOrder(order, Date.parse(order.expiresAt) + 1).status,
    "expired",
  );
});
test("idempotent retries return the same saved order; changed details or access fail", async () => {
  const opts = options();
  const first = await placeOrder(opts);
  const second = await placeOrder(opts);
  assert.equal(first.id, second.id);
  assert.equal((await opts.repository.read()).state.orders.length, 1);
  await assert.rejects(
    () =>
      placeOrder({
        ...opts,
        input: {
          ...input,
          customer: { ...input.customer, name: "Other Buyer" },
        },
      }),
    /already used/,
  );
  await assert.rejects(
    () => placeOrder({ ...opts, accessCode: "y".repeat(43) }),
    /already used/,
  );
});
test("simultaneous stock reservation never oversells", async () => {
  const repository = memory();
  const base = {
    repository,
    eligibility: () => ({ allowed: true, quantity: 2 }),
  };
  const results = await Promise.allSettled([
    placeOrder(options(base)),
    placeOrder(options(base)),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(results.filter((r) => r.status === "rejected").length, 1);
  assert.equal((await repository.read()).state.orders.length, 1);
});
test("storage failure, repeated CAS conflicts and ineligible inventory never return order success", async () => {
  await assert.rejects(
    () =>
      placeOrder(
        options({
          repository: {
            read: async () => {
              throw new Error("offline");
            },
            write: async () => false,
          },
        }),
      ),
    /offline/,
  );
  const repository = memory();
  repository.write = async () => {
    throw new Error("write failed");
  };
  await assert.rejects(
    () => placeOrder(options({ repository })),
    /write failed/,
  );
  const conflicts = memory();
  conflicts.write = async () => false;
  await assert.rejects(
    () => placeOrder(options({ repository: conflicts })),
    /Ordering is busy/,
  );
  const blocked = options({
    eligibility: () => ({ allowed: false, quantity: 99 }),
  });
  await assert.rejects(() => placeOrder(blocked), /not currently eligible/);
  assert.equal((await blocked.repository.read()).state.orders.length, 0);
});
test("expired reservations release quantities and persistent rate limits reject excessive orders", async () => {
  const repository = memory();
  const start = Date.parse("2026-01-01T00:00:00Z");
  await placeOrder(
    options({
      repository,
      now: start,
      eligibility: () => ({ allowed: true, quantity: 2 }),
    }),
  );
  await placeOrder(
    options({
      repository,
      now: start + 86400001,
      eligibility: () => ({ allowed: true, quantity: 2 }),
    }),
  );
  const limited = memory();
  for (let i = 0; i < 5; i++)
    await placeOrder(options({ repository: limited }));
  await assert.rejects(
    () => placeOrder(options({ repository: limited })),
    /Too many orders/,
  );
  assert.equal((await limited.read()).state.orders.length, 5);
});
test("production authorization starts closed without invented third-party records", async () => {
  const config = JSON.parse(
    await readFile(
      new URL("../data/internal/order-authorization.json", import.meta.url),
      "utf8",
    ),
  );
  assert.deepEqual(config.variations, {});
});

test("public stock snapshots subtract only active matching reservations", async () => {
  const settings = options();
  const order = await placeOrder(settings);
  const orders = [order];
  const line = { slug: "fixture-compute", variation: "small", quantity: 1 };
  assert.equal(remainingQuantity(orders, line, 5), 3);
  assert.equal(
    remainingQuantity(orders, { ...line, variation: "large" }, 5),
    5,
  );
  assert.equal(remainingQuantity(orders, line, null), null);
  assert.equal(
    remainingQuantity(orders, line, 5, Date.parse(order.expiresAt) + 1),
    5,
  );
  assert.equal(
    remainingQuantity([{ ...order, status: "cancelled" }], line, 5),
    5,
  );
  assert.equal(remainingQuantity(orders, line, 1), 0);
});
test("private order dashboard lists only capability-authorized orders without identity or authentication data", async () => {
  const settings = options();
  const order = await placeOrder(settings);
  assert.deepEqual(privateOrders([order], []), []);
  assert.deepEqual(
    privateOrders([order], [{ id: order.id, code: "wrong" }]),
    [],
  );
  const visible = privateOrders(
    [order],
    [{ id: order.id, code: settings.accessCode }],
  );
  assert.equal(visible.length, 1);
  assert.equal(visible[0].id, order.id);
  assert.equal(visible[0].paymentStatus, "unpaid");
  for (const field of [
    "customer",
    "accessHash",
    "idempotencyHash",
    "requestHash",
  ])
    assert.equal(visible[0][field], undefined);
});
