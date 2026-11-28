import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { createHmac, randomUUID } from "node:crypto";
const url = (source) =>
  `data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source, { mode: "transform" })).toString("base64")}`;
const coreUrl = url(
  await readFile(new URL("../lib/orders/core.ts", import.meta.url), "utf8"),
);
const core = await import(coreUrl);
const paymentUrl = url(
  (
    await readFile(
      new URL("../lib/payments/nowpayments-core.ts", import.meta.url),
      "utf8",
    )
  ).replaceAll('"../orders/core"', JSON.stringify(coreUrl)),
);
const { createPayment, reconcilePayment, verifyIpn, units } = await import(
  paymentUrl
);
const catalog = [
  {
    slug: "fixture",
    name: "Sandbox fixture",
    variations: [{ id: "small", name: "Small", priceCents: 1500 }],
  },
];
function memory() {
  let state = { version: 1, orders: [], limits: {} },
    revision = 0;
  return {
    read: async () => ({
      state: structuredClone(state),
      version: String(revision),
    }),
    write: async (next, version) => {
      if (version !== String(revision)) return false;
      state = structuredClone(next);
      revision++;
      return true;
    },
  };
}
async function fixture() {
  const repository = memory();
  const order = await core.placeOrder({
    repository,
    catalog,
    input: {
      customer: { name: "Sandbox Buyer", email: "buyer@example.invalid" },
      lines: [{ slug: "fixture", variation: "small", quantity: 2 }],
    },
    key: randomUUID(),
    accessCode: "x".repeat(43),
    rateKey: "test",
    eligibility: () => ({ allowed: true, quantity: 2 }),
  });
  let status = "waiting",
    paid = "0",
    creates = 0;
  const response = () => ({
    payment_id: "12345",
    order_id: order.id,
    price_amount: "30.00",
    price_currency: "usd",
    pay_amount: "31.123456",
    pay_currency: "usdttrc20",
    pay_address: "T" + "A".repeat(33),
    payment_status: status,
    actually_paid: paid,
  });
  const gateway = {
    create: async () => {
      creates++;
      return response();
    },
    read: async () => response(),
  };
  return {
    repository,
    order,
    gateway,
    response,
    creates: () => creates,
    set: (next, amount = "0") => {
      status = next;
      paid = amount;
    },
  };
}
test("IPN HMAC SHA512 uses sorted keys and rejects tampering, wrong secrets and absent signatures", () => {
  const body = { z: 1, a: { z: 2, a: 3 } };
  const signature = createHmac("sha512", "test-secret")
    .update('{"a":{"a":3,"z":2},"z":1}')
    .digest("hex");
  assert.equal(verifyIpn(body, signature, "test-secret"), true);
  assert.equal(verifyIpn({ ...body, z: 2 }, signature, "test-secret"), false);
  assert.equal(verifyIpn(body, signature, "wrong-secret"), false);
  assert.equal(verifyIpn(body, "", "test-secret"), false);
  assert.throws(() => units("0.001", 2));
  assert.equal(units("1.000000"), units("1"));
});
test("concurrent payment creation and retries issue exactly one provider request", async () => {
  const f = await fixture();
  await Promise.all([
    createPayment(f.repository, f.gateway, f.order.id),
    createPayment(f.repository, f.gateway, f.order.id),
  ]);
  await createPayment(f.repository, f.gateway, f.order.id);
  assert.equal(f.creates(), 1);
  assert.equal(
    (await f.repository.read()).state.orders[0].payment.paymentId,
    "12345",
  );
});
test("a timed-out create request is held for reconciliation and never blindly reissued", async () => {
  const f = await fixture();
  const provider = {
    ...f.gateway,
    create: async () => {
      await f.gateway.create();
      throw new Error("timeout");
    },
  };
  await assert.rejects(
    () => createPayment(f.repository, provider, f.order.id),
    /reconciliation/,
  );
  const retry = await createPayment(f.repository, provider, f.order.id);
  assert.equal(retry.payment.creation, "uncertain");
  assert.equal(f.creates(), 1);
  assert.equal(
    core.remainingQuantity(
      [retry],
      retry.lines[0],
      2,
      Date.parse(retry.expiresAt) + 1,
    ),
    0,
  );
});
test("failure to save the payment claim never calls the provider", async () => {
  const f = await fixture();
  f.repository.write = async () => false;
  await assert.rejects(
    () => createPayment(f.repository, f.gateway, f.order.id),
    /creation is busy/,
  );
  assert.equal(f.creates(), 0);
});
test("only finished plus full provider-verified payment confirms; duplicate concurrent callbacks consume stock once", async () => {
  const f = await fixture();
  await createPayment(f.repository, f.gateway, f.order.id);
  for (const state of [
    "waiting",
    "confirming",
    "confirmed",
    "sending",
    "partially_paid",
  ]) {
    f.set(state, "31.123456");
    const result = await reconcilePayment(
      f.repository,
      f.gateway,
      f.order.id,
      "12345",
    );
    assert.equal(result.paymentStatus, "unpaid");
    assert.equal(result.status, "pending-payment");
  }
  f.set("finished", "30");
  await assert.rejects(
    () => reconcilePayment(f.repository, f.gateway, f.order.id, "12345"),
    /not fully paid/,
  );
  f.set("finished", "31.123456");
  const notification = { ...f.response(), pay_amount: "31.123456000" };
  const first = await reconcilePayment(
    f.repository,
    f.gateway,
    f.order.id,
    "12345",
    notification,
    Date.now(),
    () => 2,
  );
  await Promise.all(
    Array.from({ length: 4 }, () =>
      reconcilePayment(
        f.repository,
        f.gateway,
        f.order.id,
        "12345",
        notification,
        Date.now() + 1,
        () => 2,
      ),
    ),
  );
  const saved = (await f.repository.read()).state.orders[0];
  assert.equal(saved.status, "confirmed");
  assert.equal(saved.paymentStatus, "paid");
  assert.equal(saved.stockCommittedAt, first.stockCommittedAt);
  assert.equal(
    core.remainingQuantity(
      [saved],
      saved.lines[0],
      2,
      Date.parse(saved.expiresAt) + 86400000,
    ),
    0,
  );
  assert.equal(core.publicOrder(saved).payment.mode, "sandbox");
  assert.equal(f.creates(), 1);
});
test("wrong provider order, price, currency, address or payment ID cannot confirm an order", async () => {
  const f = await fixture();
  await createPayment(f.repository, f.gateway, f.order.id);
  f.set("finished", "31.123456");
  for (const change of [
    { order_id: "CV-" + "F".repeat(24) },
    { price_amount: "1" },
    { price_currency: "eur" },
    { pay_currency: "usdtbsc" },
    { pay_address: "T" + "B".repeat(33) },
    { payment_id: "99999" },
    { pay_amount: "1" },
  ]) {
    const bad = {
      ...f.gateway,
      read: async () => ({ ...f.response(), ...change }),
    };
    await assert.rejects(() =>
      reconcilePayment(f.repository, bad, f.order.id, "12345"),
    );
  }
  assert.equal(
    (await f.repository.read()).state.orders[0].paymentStatus,
    "unpaid",
  );
});
test("failed provider payment releases an unpaid reservation; late success cannot oversell stock", async () => {
  const f = await fixture();
  await createPayment(f.repository, f.gateway, f.order.id);
  f.set("failed");
  let saved = await reconcilePayment(
    f.repository,
    f.gateway,
    f.order.id,
    "12345",
  );
  assert.equal(saved.paymentStatus, "failed");
  assert.equal(core.remainingQuantity([saved], saved.lines[0], 2), 2);
  await core.placeOrder({
    repository: f.repository,
    catalog,
    input: {
      customer: { name: "Other Buyer", email: "other@example.invalid" },
      lines: saved.lines,
    },
    key: randomUUID(),
    accessCode: "y".repeat(43),
    rateKey: "other",
    eligibility: () => ({ allowed: true, quantity: 2 }),
  });
  f.set("finished", "31.123456");
  await assert.rejects(
    () =>
      reconcilePayment(
        f.repository,
        f.gateway,
        f.order.id,
        "12345",
        undefined,
        Date.now(),
        () => 2,
      ),
    /reserved stock/,
  );
});
test("out-of-order waiting notifications do not undo paid status, and refunds never auto-restock consumed stock", async () => {
  const f = await fixture();
  await createPayment(f.repository, f.gateway, f.order.id);
  f.set("finished", "31.123456");
  const paid = await reconcilePayment(
    f.repository,
    f.gateway,
    f.order.id,
    "12345",
  );
  f.set("waiting");
  assert.equal(
    (await reconcilePayment(f.repository, f.gateway, f.order.id, "12345"))
      .paymentStatus,
    "paid",
  );
  f.set("refunded", "31.123456");
  const refunded = await reconcilePayment(
    f.repository,
    f.gateway,
    f.order.id,
    "12345",
  );
  assert.equal(refunded.paymentStatus, "refunded");
  assert.equal(refunded.stockCommittedAt, paid.stockCommittedAt);
  assert.equal(core.remainingQuantity([refunded], refunded.lines[0], 2), 0);
});
test("verified failure can retry the same order with one new attempt, while duplicate retries and old callbacks stay harmless", async () => {
  const f = await fixture();
  await createPayment(f.repository, f.gateway, f.order.id);
  f.set("failed");
  await reconcilePayment(f.repository, f.gateway, f.order.id, "12345");
  let requests = 0;
  const next = {
    create: async () => {
      requests++;
      return {
        ...f.response(),
        payment_id: "12346",
        payment_status: "waiting",
      };
    },
    read: async () => ({
      ...f.response(),
      payment_id: "12346",
      payment_status: "waiting",
    }),
  };
  await Promise.all([
    createPayment(f.repository, next, f.order.id, Date.now(), {
      retry: true,
      inventory: () => 2,
    }),
    createPayment(f.repository, next, f.order.id, Date.now(), {
      retry: true,
      inventory: () => 2,
    }),
  ]);
  let saved = (await f.repository.read()).state.orders[0];
  assert.equal(requests, 1);
  assert.equal(saved.payment.paymentId, "12346");
  assert.equal(saved.paymentHistory.length, 1);
  assert.equal(saved.paymentStatus, "unpaid");
  assert.equal((await f.repository.read()).state.orders.length, 1);
  assert.equal(core.remainingQuantity([saved], saved.lines[0], 2), 0);
  await reconcilePayment(f.repository, f.gateway, f.order.id, "12345");
  saved = (await f.repository.read()).state.orders[0];
  assert.equal(saved.payment.paymentId, "12346");
  assert.equal(saved.paymentStatus, "unpaid");
});
