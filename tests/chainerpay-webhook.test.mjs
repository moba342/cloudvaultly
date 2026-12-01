import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { createHmac, randomUUID } from "node:crypto";
const url = (s) =>
  `data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(s, { mode: "transform" })).toString("base64")}`;
const coreUrl = url(
  await readFile(new URL("../lib/orders/core.ts", import.meta.url), "utf8"),
);
const core = await import(coreUrl);
const gatewayUrl = url(
  (
    await readFile(
      new URL("../lib/payments/chainerpay.ts", import.meta.url),
      "utf8",
    )
  ).replace('"../orders/core"', JSON.stringify(coreUrl)),
);
const pay = await import(gatewayUrl);
const stubGateway = url(
  `export { verifyWebhook,reconcileChainerPayment } from ${JSON.stringify(gatewayUrl)}; export const chainerConfig=()=>({secret:'fixture-webhook-secret',mode:globalThis.chainerFixture?.mode||'test'}); export const chainerRequest=async()=>{globalThis.chainerFixture.lookups++;return globalThis.chainerFixture.invoice;};`,
);
const stubRepository = url(
  "export const repository={read:()=>globalThis.chainerFixture.repo.read(),write:(s,v)=>globalThis.chainerFixture.repo.write(s,v)};",
);
const stubService = url(
  'export const adminAuthorized=r=>r.headers.get("authorization")==="Bearer fixture_admin"; export const readBody=async r=>r.json(); export const responseHeaders={"Cache-Control":"private, no-store"};export const errorResponse=e=>Response.json({error:"Rejected"},{status:e.status||503});',
);
const stubAvailability = url(
  "export const getAvailability=()=>({quantity:2});",
);
let source = await readFile(
  new URL("../app/api/payments/chainerpay/webhook/route.ts", import.meta.url),
  "utf8",
);
for (const [path, replacement] of [
  ["@/lib/orders/core", coreUrl],
  ["@/lib/orders/repository", stubRepository],
  ["@/lib/orders/service", stubService],
  ["@/lib/availability", stubAvailability],
  ["@/lib/payments/chainerpay", stubGateway],
])
  source = source.replace(JSON.stringify(path), JSON.stringify(replacement));
const { POST } = await import(url(source));
async function fixture() {
  let state = { version: 1, orders: [], limits: {} },
    revision = 0;
  const repo = {
    async read() {
      return { state: structuredClone(state), version: String(revision) };
    },
    async write(next, v) {
      if (v !== String(revision)) return false;
      state = structuredClone(next);
      revision++;
      return true;
    },
  };
  const order = await core.placeOrder({
    repository: repo,
    input: {
      customer: { name: "Fixture", email: "fixture@example.invalid" },
      lines: [{ slug: "fixture", variation: "one", quantity: 1 }],
    },
    catalog: [
      {
        slug: "fixture",
        name: "Fixture",
        variations: [{ id: "one", name: "One", priceCents: 1500 }],
      },
    ],
    key: randomUUID(),
    accessCode: "x".repeat(43),
    rateKey: "fixture",
    paymentIntent: "chainerpay-test",
    eligibility: () => ({ allowed: true, quantity: 2 }),
  });
  const invoice = {
    id: "inv_fixture",
    order_id: order.id,
    amount: "15.00",
    currency: "USD",
    mode: "test",
    livemode: false,
    status: "pending",
    store: { id: 1 },
    settlement: "direct",
    checkout_url: "https://chainerpay.com/pay/inv_fixture",
    payment_options: [
      { network: "bep20_usdt", address: "TEST_BSC_FIXTURE", amount: "15.0000" },
    ],
    payment: null,
  };
  await pay.startChainerPayment(
    repo,
    order.id,
    () => true,
    async () => invoice,
  );
  globalThis.chainerFixture = { repo, invoice, lookups: 0 };
  return { repo, order, invoice };
}
function eventFor(f, type = "invoice.paid") {
  return {
    id: "whd_fixture",
    type,
    livemode: false,
    data: {
      ...f.invoice,
      status: type === "invoice.expired" ? "expired" : "paid",
    },
  };
}
function request(event, options = {}) {
  const body = JSON.stringify(event),
    timestamp = String(options.timestamp || Math.floor(Date.now() / 1000));
  const signature =
    "v1=" +
    createHmac("sha256", "fixture-webhook-secret")
      .update(`${timestamp}.${body}`)
      .digest("hex");
  return new Request(
    "https://cloudvaultly.com/api/payments/chainerpay/webhook/",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Timestamp": timestamp,
        "X-Webhook-Signature": options.signature || signature,
        "X-Webhook-Id": event.id,
        "X-Webhook-Event": event.type,
      },
      body: options.tamper ? body + " " : body,
    },
  );
}
test("real handler rejects altered bodies, stale signatures and live events before any provider lookup", async () => {
  const f = await fixture();
  const event = eventFor(f);
  for (const req of [
    request(event, { tamper: true }),
    request(event, { timestamp: 1 }),
    request({ ...event, livemode: true }),
    request(event, { signature: "v1=" + "0".repeat(64) }),
  ])
    assert.equal((await POST(req)).status, 400);
  assert.equal(globalThis.chainerFixture.lookups, 0);
  assert.equal((await f.repo.read()).state.orders[0].paymentStatus, "unpaid");
});
test("signed paid payload cannot confirm an independently pending invoice", async () => {
  const f = await fixture();
  assert.equal((await POST(request(eventFor(f)))).status, 200);
  assert.equal(globalThis.chainerFixture.lookups, 1);
  assert.equal((await f.repo.read()).state.orders[0].paymentStatus, "unpaid");
});
test("authenticated callback confirms verified full test payment once and never sends a real alert", async () => {
  const f = await fixture();
  globalThis.chainerFixture.invoice = {
    ...f.invoice,
    status: "paid",
    payment: {
      network: "bep20_usdt",
      token: "USDT",
      address: "TEST_BSC_FIXTURE",
      expected_amount: "15.0000",
      amount_received: "15.0000",
      tx_hash: "test_" + "a".repeat(56),
      confirmations: 15,
      simulated: true,
    },
  };
  const event = eventFor(f);
  assert.equal((await POST(request(event))).status, 200);
  const before = (await f.repo.read()).state.orders[0];
  assert.equal((await POST(request(event))).status, 200);
  const after = (await f.repo.read()).state.orders[0];
  assert.equal(after.paymentStatus, "paid");
  assert.equal(after.stockCommittedAt, before.stockCommittedAt);
  assert.equal(after.paidNotification, undefined);
});
test("signed expiry is reconciled independently and releases only an unpaid reservation", async () => {
  const f = await fixture();
  globalThis.chainerFixture.invoice = {
    ...f.invoice,
    status: "expired",
    payment: null,
  };
  assert.equal(
    (await POST(request(eventFor(f, "invoice.expired")))).status,
    200,
  );
  const saved = (await f.repo.read()).state.orders[0];
  assert.equal(saved.paymentStatus, "failed");
  assert.ok(saved.chainerPayment.reservationReleasedAt);
});

let adminSource = await readFile(
  new URL("../app/api/admin/orders/route.ts", import.meta.url),
  "utf8",
);
for (const [path, replacement] of [
  ["@/lib/orders/core", coreUrl],
  ["@/lib/orders/repository", stubRepository],
  ["@/lib/orders/service", stubService],
])
  adminSource = adminSource.replaceAll(
    JSON.stringify(path),
    JSON.stringify(replacement),
  );
const { POST: cancelOrder } = await import(url(adminSource));
test("operator cancellation cannot release an expired invoice with observed funds", async () => {
  for (const observed of [true, false]) {
    const f = await fixture();
    const invoice = {
      ...f.invoice,
      status: "expired",
      payment: observed
        ? {
            network: "bep20_usdt",
            token: "USDT",
            address: "TEST_BSC_FIXTURE",
            expected_amount: "15.0000",
            amount_received: "5.0000",
            tx_hash: "test_" + "c".repeat(56),
            confirmations: 15,
            simulated: true,
          }
        : null,
    };
    await pay.reconcileChainerPayment(f.repo, invoice, "whd_expired", () => 2);
    const response = await cancelOrder(
      new Request("https://cloudvaultly.com/api/admin/orders/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer fixture_admin",
        },
        body: JSON.stringify({ id: f.order.id, action: "cancel" }),
      }),
    );
    assert.equal(response.status, observed ? 409 : 200);
    assert.equal(
      (await f.repo.read()).state.orders[0].status,
      observed ? "pending-payment" : "cancelled",
    );
  }
});

test("mode-specific authenticated live callback rejects simulation and processes only verified mainnet data", async () => {
  const f = await fixture();
  const { state, version } = await f.repo.read();
  state.orders[0].paymentIntent = "chainerpay-live";
  Object.assign(state.orders[0].chainerPayment, {
    mode: "live",
    recipient: "0x" + "a".repeat(40),
  });
  await f.repo.write(state, version);
  globalThis.chainerFixture.mode = "live";
  globalThis.chainerFixture.invoice = {
    ...f.invoice,
    mode: "mainnet",
    livemode: true,
    status: "paid",
    payment: {
      network: "bep20_usdt",
      token: "USDT",
      address: "0x" + "a".repeat(40),
      expected_amount: "15.0000",
      amount_received: "15.0000",
      tx_hash: "0x" + "b".repeat(64),
      confirmations: 15,
      simulated: false,
    },
  };
  const event = { ...eventFor(f), livemode: true };
  assert.equal((await POST(request(event))).status, 200);
  const saved = (await f.repo.read()).state.orders[0];
  assert.equal(saved.paymentStatus, "paid");
  assert.equal(saved.paidNotification.currency, "USDT");
  assert.equal(saved.paidNotification.amount, "15.0000");
  assert.equal(
    (await POST(request({ ...event, livemode: false }))).status,
    400,
  );
});
