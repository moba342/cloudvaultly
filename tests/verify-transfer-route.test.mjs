import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
const load = async (path) =>
  "data:text/javascript;base64," +
  Buffer.from(
    stripTypeScriptTypes(
      await readFile(new URL(path, import.meta.url), "utf8"),
      { mode: "transform" },
    ),
  ).toString("base64");
const { OrderError, validateOrder } = await import(
  await load("../lib/orders/core.ts")
);
let state, requests;
const fixture = {
  products: [
    {
      slug: "fixture",
      name: "Fixture",
      variations: [
        { id: "small", name: "Small", priceCents: 1500 },
        { id: "quote", name: "Scoped" },
      ],
    },
  ],
  configuredWallets: () => [{ id: "bep20", address: "0x" + "1".repeat(40) }],
  OrderError,
  validateOrder,
  repository: {
    read: async () => ({ state: structuredClone(state), version: "1" }),
    write: async (next) => {
      state = next;
      return true;
    },
  },
  readBody: (r) => r.json(),
  rateKey: () => "test-ip",
  responseHeaders: { "Cache-Control": "private, no-store" },
  errorResponse: (e) =>
    Response.json({ error: e.message }, { status: e.status || 503 }),
  verifyChainTransfer: async (options) => {
    requests.push(options);
    return { status: "matched", received: "30" };
  },
};
globalThis.__transferTest = fixture;
const raw = await readFile(
  new URL("../app/api/payments/verify-transfer/route.ts", import.meta.url),
  "utf8",
);
const route = stripTypeScriptTypes(
  raw.replace(/import[\s\S]*?from\s+"[^"]+";/g, ""),
  { mode: "transform" },
);
const { POST } = await import(
  "data:text/javascript;base64," +
    Buffer.from(
      "const {products,configuredWallets,OrderError,validateOrder,repository,readBody,rateKey,responseHeaders,errorResponse,verifyChainTransfer}=globalThis.__transferTest;\n" +
        route,
    ).toString("base64")
);
function reset() {
  state = { version: 1, orders: [], limits: {} };
  requests = [];
}
const input = () => ({
  network: "bep20",
  txid: "0x" + "a".repeat(64),
  lines: [{ slug: "fixture", variation: "small", quantity: 2, priceCents: 1 }],
  amount: 1,
  customer: { email: "private@example.com" },
});
const send = (data) =>
  POST(
    new Request("https://cloudvaultly.com/api/payments/verify-transfer/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  );
test("transfer endpoint calculates catalog totals and forwards no customer information; matching transfer cannot create Paid orders", async () => {
  reset();
  const response = await send(input());
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.expectedCents, 3000);
  assert.equal(body.orderConfirmed, false);
  assert.equal(requests[0].expectedCents, 3000);
  assert.equal(requests[0].receiver, "0x" + "1".repeat(40));
  assert.ok(!("customer" in requests[0]));
  assert.deepEqual(state.orders, []);
  assert.equal(response.headers.get("Cache-Control"), "private, no-store");
});
test("transfer endpoint rejects malformed hashes, unconfigured networks, unknown variants and quote-only prices without provider lookup", async () => {
  reset();
  for (const patch of [
    { txid: "bad" },
    { network: "erc20" },
    { lines: [{ slug: "fixture", variation: "missing", quantity: 2 }] },
    { lines: [{ slug: "fixture", variation: "quote", quantity: 1 }] },
    { lines: [{ slug: "fixture", variation: "small", quantity: 100 }] },
  ]) {
    const response = await send({ ...input(), ...patch });
    assert.ok(response.status >= 400);
  }
  assert.equal(requests.length, 0);
  assert.deepEqual(state.orders, []);
});
test("transfer endpoint enforces persistent per-IP throttling without altering orders", async () => {
  reset();
  for (let i = 0; i < 20; i++) assert.equal((await send(input())).status, 200);
  assert.equal((await send(input())).status, 429);
  assert.equal(requests.length, 20);
  assert.deepEqual(state.orders, []);
});
