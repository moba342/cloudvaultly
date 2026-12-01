import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { createHmac, randomUUID } from "node:crypto";
const moduleUrl = (s) =>
  `data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(s, { mode: "transform" })).toString("base64")}`;
const coreUrl = moduleUrl(
  await readFile(new URL("../lib/orders/core.ts", import.meta.url), "utf8"),
);
const core = await import(coreUrl);
const pay = await import(
  moduleUrl(
    (
      await readFile(
        new URL("../lib/payments/chainerpay.ts", import.meta.url),
        "utf8",
      )
    ).replace('"../orders/core"', JSON.stringify(coreUrl)),
  )
);
function memory() {
  let state = { version: 1, orders: [], limits: {} },
    revision = 0;
  return {
    async read() {
      return { state: structuredClone(state), version: String(revision) };
    },
    async write(next, version) {
      if (version !== String(revision)) return false;
      state = structuredClone(next);
      revision++;
      return true;
    },
  };
}
const catalog = [
  {
    slug: "fixture",
    name: "Fixture",
    variations: [{ id: "one", name: "One", priceCents: 1500 }],
  },
];
const now = Date.now();
async function fixture() {
  const repository = memory();
  const order = await core.placeOrder({
    repository,
    catalog,
    input: {
      customer: { name: "Buyer", email: "fixture@example.invalid" },
      lines: [{ slug: "fixture", variation: "one", quantity: 1 }],
    },
    key: randomUUID(),
    accessCode: "x".repeat(43),
    rateKey: "fixture",
    paymentIntent: "chainerpay-test",
    eligibility: () => ({ allowed: true, quantity: 2 }),
    now,
  });
  return { repository, order };
}
function invoice(order) {
  return {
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
      {
        network: "bep20_usdt",
        address: "0x" + "a".repeat(40),
        amount: "15.0041",
      },
    ],
    payment: null,
  };
}
function paid(order) {
  return {
    ...invoice(order),
    status: "paid",
    payment: {
      network: "bep20_usdt",
      token: "USDT",
      address: "0x" + "a".repeat(40),
      expected_amount: "15.0041",
      amount_received: "15.0041",
      tx_hash: "0x" + "b".repeat(64),
      confirmations: 15,
    },
  };
}
async function ready() {
  const f = await fixture();
  await pay.startChainerPayment(
    f.repository,
    f.order.id,
    () => true,
    async () => invoice(f.order),
    now,
  );
  return f;
}
test("ChainerPay signs the exact canonical request and verifies fresh raw webhook signatures", () => {
  const body = '{"amount":"15.00"}',
    ts = Math.floor(now / 1000),
    secret = "fixture";
  assert.equal(
    pay.signRequest(secret, "post", "/api/v1/invoices", body, ts),
    createHmac("sha256", secret)
      .update(`${ts}\nPOST\n/api/v1/invoices\n${body}`)
      .digest("hex"),
  );
  const signature =
    "v1=" + createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex");
  assert.ok(pay.verifyWebhook(secret, body, String(ts), signature, now));
  for (const [b, t, s] of [
    [body + " ", ts, signature],
    [body, ts - 301, signature],
    [body, ts, "v1=bad"],
  ])
    assert.equal(pay.verifyWebhook(secret, b, String(t), s, now), false);
});
test("live keys/mode and production namespace cannot activate this test integration", () => {
  const names = [
    "CHAINERPAY_ENABLED",
    "CHAINERPAY_MODE",
    "CHAINERPAY_PUBLIC_KEY",
    "CHAINERPAY_SECRET_KEY",
    "ORDER_STORE_NAMESPACE",
  ];
  const previous = names.map((n) => process.env[n]);
  try {
    Object.assign(process.env, {
      CHAINERPAY_ENABLED: "true",
      CHAINERPAY_MODE: "test",
      CHAINERPAY_PUBLIC_KEY: "pk_test_fixture",
      CHAINERPAY_SECRET_KEY: "sk_test_fixture",
      ORDER_STORE_NAMESPACE: "sandbox/chainerpay",
    });
    assert.ok(pay.chainerReady());
    for (const [k, v] of [
      ["CHAINERPAY_MODE", "live"],
      ["ORDER_STORE_NAMESPACE", "production"],
      ["CHAINERPAY_SECRET_KEY", ""],
    ]) {
      const old = process.env[k];
      process.env[k] = v;
      assert.equal(pay.chainerReady(), false);
      process.env[k] = old;
    }
  } finally {
    names.forEach((n, i) =>
      previous[i] === undefined
        ? delete process.env[n]
        : (process.env[n] = previous[i]),
    );
  }
});
test("invoice creation uses stored prices, no PII, and concurrent requests replay identical signed bodies", async () => {
  const f = await fixture();
  const requests = [];
  const request = async (path, body, timestamp) => {
    requests.push({ path, body, timestamp });
    const parsed = JSON.parse(body);
    assert.equal(parsed.amount, "15.00");
    assert.equal(parsed.network, "bep20_usdt");
    assert.ok(!body.includes("fixture@example"));
    return invoice(f.order);
  };
  await Promise.all([
    pay.startChainerPayment(f.repository, f.order.id, () => true, request, now),
    pay.startChainerPayment(f.repository, f.order.id, () => true, request, now),
  ]);
  assert.deepEqual(requests[0], requests[1]);
  assert.equal(
    (await f.repository.read()).state.orders[0].chainerPayment.creation,
    "ready",
  );
  const count = requests.length;
  await pay.startChainerPayment(
    f.repository,
    f.order.id,
    () => true,
    request,
    now,
  );
  assert.equal(requests.length, count);
});
test("ambiguous creation stays reserved and stale retries never create another invoice", async () => {
  const f = await fixture();
  let calls = 0;
  const timeout = async () => {
    calls++;
    throw new Error("timeout");
  };
  await assert.rejects(() =>
    pay.startChainerPayment(f.repository, f.order.id, () => true, timeout, now),
  );
  const order = (await f.repository.read()).state.orders[0];
  assert.ok(core.holdsReservation(order, now + 2 * 86400000));
  await assert.rejects(
    () =>
      pay.startChainerPayment(
        f.repository,
        f.order.id,
        () => true,
        timeout,
        now + 241000,
      ),
    /reconciliation/,
  );
  assert.equal(calls, 1);
});
test("verified full test payments confirm and commit stock only once, without a live Telegram alert", async () => {
  const f = await ready();
  const data = paid(f.order);
  await Promise.all([
    pay.reconcileChainerPayment(f.repository, data, "whd_one", () => 2, now),
    pay.reconcileChainerPayment(f.repository, data, "whd_one", () => 2, now),
  ]);
  const before = (await f.repository.read()).state.orders[0];
  await pay.reconcileChainerPayment(
    f.repository,
    data,
    "whd_two",
    () => 2,
    now + 1000,
  );
  const after = (await f.repository.read()).state.orders[0];
  assert.equal(after.paymentStatus, "paid");
  assert.equal(after.stockCommittedAt, before.stockCommittedAt);
  assert.equal(after.paidNotification, undefined);
  assert.equal(core.publicOrder(after).chainerPayment.mode, "test");
  assert.equal(core.publicOrder(after).chainerPayment.requestBody, undefined);
});
test("forged/short/incorrect-network or insufficiently confirmed payments cannot mark Paid", async () => {
  for (const change of [
    { amount: "0.01" },
    { order_id: "CV-" + "0".repeat(24) },
    { livemode: true },
    { mode: "mainnet" },
    { store: { id: 2 } },
    { currency: "EUR" },
    { id: "inv_other" },
    { payment: { ...paid({ id: "fixture" }).payment, amount_received: "15" } },
    { payment: { ...paid({ id: "fixture" }).payment, network: "trc20_usdt" } },
    { payment: { ...paid({ id: "fixture" }).payment, confirmations: 14 } },
    {
      payment: {
        ...paid({ id: "fixture" }).payment,
        address: "0x" + "c".repeat(40),
      },
    },
  ]) {
    const f = await ready();
    await assert.rejects(() =>
      pay.reconcileChainerPayment(
        f.repository,
        { ...paid(f.order), ...change },
        "whd_one",
        () => 2,
        now,
      ),
    );
    assert.equal(
      (await f.repository.read()).state.orders[0].paymentStatus,
      "unpaid",
    );
  }
});
test("pending, underpaid and expired events never confirm; late settlement checks actual stock", async () => {
  const f = await ready();
  for (const status of ["pending", "confirming", "underpaid", "expired"])
    await pay.reconcileChainerPayment(
      f.repository,
      { ...paid(f.order), status },
      "whd_one",
      () => 2,
      now,
    );
  assert.equal(
    (await f.repository.read()).state.orders[0].paymentStatus,
    "failed",
  );
  await assert.rejects(
    () =>
      pay.reconcileChainerPayment(
        f.repository,
        paid(f.order),
        "whd_one",
        () => 0,
        now,
      ),
    /stock/,
  );
});

test("server client uses official signed transport and redacts provider failures", async () => {
  const names = [
    "CHAINERPAY_ENABLED",
    "CHAINERPAY_MODE",
    "CHAINERPAY_PUBLIC_KEY",
    "CHAINERPAY_SECRET_KEY",
    "ORDER_STORE_NAMESPACE",
    "CHAINERPAY_SITE_ORIGIN",
  ];
  const previous = names.map((n) => process.env[n]);
  try {
    Object.assign(process.env, {
      CHAINERPAY_ENABLED: "true",
      CHAINERPAY_MODE: "test",
      CHAINERPAY_PUBLIC_KEY: "pk_test_fixture",
      CHAINERPAY_SECRET_KEY: "sk_test_fixture",
      ORDER_STORE_NAMESPACE: "sandbox/chainerpay",
      CHAINERPAY_SITE_ORIGIN: "https://sandbox.example.com",
    });
    const body = '{"amount":"15.00"}',
      ts = Math.floor(now / 1000);
    await pay.chainerRequest(
      "/api/v1/invoices",
      body,
      ts,
      async (url, options) => {
        assert.equal(url, "https://chainerpay.com/api/v1/invoices");
        assert.equal(options.redirect, "error");
        assert.equal(options.body, body);
        assert.equal(
          options.headers["X-Signature"],
          pay.signRequest(
            "sk_test_fixture",
            "POST",
            "/api/v1/invoices",
            body,
            ts,
          ),
        );
        return Response.json({ data: { id: "inv_fixture" } });
      },
    );
    await assert.rejects(
      () =>
        pay.chainerRequest("/api/v1/invoices", body, ts, async () => {
          throw new Error("provider secret details");
        }),
      (e) => !e.message.includes("secret details"),
    );
    await assert.rejects(
      () =>
        pay.chainerRequest("/api/v1/invoices", body, ts, async () =>
          Response.json(
            { error: { message: "secret details" } },
            { status: 401 },
          ),
        ),
      (e) => !e.message.includes("secret details"),
    );
    process.env.CHAINERPAY_SITE_ORIGIN = "http://unsafe.example";
    assert.equal(pay.chainerReady(), false);
  } finally {
    names.forEach((n, i) =>
      previous[i] === undefined
        ? delete process.env[n]
        : (process.env[n] = previous[i]),
    );
  }
});

test("provider simulation references are accepted only for verified test-mode simulated payments", async () => {
  const f = await ready();
  const data = paid(f.order);
  data.payment.tx_hash = "test_" + "a".repeat(56);
  data.payment.simulated = true;
  const confirmed = await pay.reconcileChainerPayment(
    f.repository,
    data,
    "whd_simulated",
    () => 2,
    now,
  );
  assert.equal(confirmed.paymentStatus, "paid");
  assert.equal(confirmed.chainerPayment.reference, data.payment.tx_hash);
  const g = await ready();
  await assert.rejects(() =>
    pay.reconcileChainerPayment(
      g.repository,
      { ...paid(g.order), payment: { ...data.payment, simulated: false } },
      "whd_false",
      () => 2,
      now,
    ),
  );
});
test("verified unpaid expiry releases stock; expiry with an observed transfer retains it for reconciliation", async () => {
  for (const observed of [false, true]) {
    const f = await ready();
    const result = await pay.reconcileChainerPayment(
      f.repository,
      {
        ...invoice(f.order),
        status: "expired",
        payment: observed ? paid(f.order).payment : null,
      },
      "whd_expired",
      () => 2,
      now,
    );
    assert.equal(result.paymentStatus, "failed");
    assert.equal(!!result.chainerPayment.reservationReleasedAt, !observed);
    assert.equal(core.holdsReservation(result, now + 86400000), observed);
    assert.equal(
      core.publicOrder(result, now + 86400000).status,
      observed ? "pending-payment" : "expired",
    );
  }
});
test("missed callbacks reconcile through throttled server lookup with concurrent workers", async () => {
  const f = await ready();
  let requests = 0;
  const get = async () => {
    requests++;
    return { ...invoice(f.order), status: "confirming" };
  };
  await Promise.all([
    pay.syncChainerPayment(f.repository, f.order.id, () => 2, get, now),
    pay.syncChainerPayment(f.repository, f.order.id, () => 2, get, now),
  ]);
  assert.equal(requests, 1);
  await pay.syncChainerPayment(
    f.repository,
    f.order.id,
    () => 2,
    get,
    now + 1000,
  );
  assert.equal(requests, 1);
  await pay.syncChainerPayment(
    f.repository,
    f.order.id,
    () => 2,
    async () => paid(f.order),
    now + 16000,
  );
  assert.equal(
    (await f.repository.read()).state.orders[0].paymentStatus,
    "paid",
  );
});
test("operator recovery attaches only an independently fetched matching invoice without another POST", async () => {
  const f = await fixture();
  await assert.rejects(() =>
    pay.startChainerPayment(
      f.repository,
      f.order.id,
      () => true,
      async () => {
        throw Error("lost response");
      },
      now,
    ),
  );
  await assert.rejects(() =>
    pay.attachChainerInvoice(
      f.repository,
      f.order.id,
      { ...invoice(f.order), amount: "1.00" },
      now,
    ),
  );
  await pay.attachChainerInvoice(
    f.repository,
    f.order.id,
    invoice(f.order),
    now,
  );
  await pay.reconcileChainerPayment(
    f.repository,
    paid(f.order),
    "operator-lookup",
    () => 2,
    now,
  );
  assert.equal(
    (await f.repository.read()).state.orders[0].paymentStatus,
    "paid",
  );
});
test("unavailable plan invoices are saved as failed and never expose a payable invoice", async () => {
  const f = await fixture();
  const result = await pay.startChainerPayment(
    f.repository,
    f.order.id,
    () => true,
    async () => ({
      ...invoice(f.order),
      status: "unavailable",
      payment_options: [],
    }),
    now,
  );
  assert.equal(result.paymentStatus, "failed");
  assert.equal(result.chainerPayment.providerStatus, "unavailable");
  assert.equal(core.holdsReservation(result, now), false);
});

test("live configuration requires distinct live keys, activation approval, store identity and production namespace", () => {
  const keys = [
    "CHAINERPAY_ENABLED",
    "CHAINERPAY_MODE",
    "CHAINERPAY_TEST_PUBLIC_KEY",
    "CHAINERPAY_TEST_SECRET_KEY",
    "CHAINERPAY_LIVE_PUBLIC_KEY",
    "CHAINERPAY_LIVE_SECRET_KEY",
    "CHAINERPAY_LIVE_ENABLED",
    "CHAINERPAY_LIVE_APPROVAL_REFERENCE",
    "CHAINERPAY_MERCHANT_STORE_ID",
    "CHAINERPAY_SITE_ORIGIN",
    "ORDER_STORE_NAMESPACE",
  ];
  const old = keys.map((k) => process.env[k]);
  try {
    Object.assign(process.env, {
      CHAINERPAY_ENABLED: "true",
      CHAINERPAY_MODE: "live",
      CHAINERPAY_LIVE_PUBLIC_KEY: "pk_fixture",
      CHAINERPAY_LIVE_SECRET_KEY: "sk_fixture",
      CHAINERPAY_LIVE_ENABLED: "true",
      CHAINERPAY_LIVE_APPROVAL_REFERENCE: "fixture-approval-only",
      CHAINERPAY_MERCHANT_STORE_ID: "1",
      CHAINERPAY_SITE_ORIGIN: "https://cloudvaultly.com",
      ORDER_STORE_NAMESPACE: "production",
    });
    assert.equal(pay.chainerConfig().mode, "live");
    for (const [key, value] of [
      ["CHAINERPAY_LIVE_ENABLED", "false"],
      ["CHAINERPAY_LIVE_APPROVAL_REFERENCE", ""],
      ["CHAINERPAY_LIVE_PUBLIC_KEY", "pk_test_fixture"],
      ["CHAINERPAY_LIVE_SECRET_KEY", "sk_test_fixture"],
      ["CHAINERPAY_MERCHANT_STORE_ID", "0"],
      ["ORDER_STORE_NAMESPACE", "sandbox/chainerpay"],
      ["CHAINERPAY_SITE_ORIGIN", "https://preview.example.com"],
    ]) {
      const saved = process.env[key];
      process.env[key] = value;
      assert.equal(pay.chainerReady(), false);
      process.env[key] = saved;
    }
  } finally {
    keys.forEach((k, i) =>
      old[i] === undefined ? delete process.env[k] : (process.env[k] = old[i]),
    );
  }
});
test("verified mainnet records require real transaction references and enqueue one real notification", async () => {
  const f = await ready();
  let { state, version } = await f.repository.read();
  const order = state.orders[0];
  order.paymentIntent = "chainerpay-live";
  order.chainerPayment.mode = "live";
  await f.repository.write(state, version);
  const live = { ...paid(f.order), mode: "mainnet", livemode: true };
  for (const change of [
    { mode: "test", livemode: false },
    { payment: { ...live.payment, simulated: true } },
    {
      payment: {
        ...live.payment,
        tx_hash: "test_" + "a".repeat(56),
        simulated: true,
      },
    },
  ])
    await assert.rejects(() =>
      pay.reconcileChainerPayment(
        f.repository,
        { ...live, ...change },
        "whd_live_fixture",
        () => 2,
        now,
      ),
    );
  const result = await pay.reconcileChainerPayment(
    f.repository,
    live,
    "whd_live_fixture",
    () => 2,
    now,
  );
  assert.equal(result.paymentStatus, "paid");
  assert.equal(result.paidNotification.amount, "15.0041");
  await pay.reconcileChainerPayment(
    f.repository,
    live,
    "whd_live_fixture",
    () => 2,
    now + 1000,
  );
  const saved = (await f.repository.read()).state.orders[0];
  assert.equal(saved.paidNotification.nextAttemptAt, now);
  assert.equal(saved.stockCommittedAt, result.stockCommittedAt);
});
