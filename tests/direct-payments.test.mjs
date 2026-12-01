import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { randomUUID } from "node:crypto";
import { configuredWallets, directQuote } from "../lib/direct-payments.mjs";
const source = await readFile(
  new URL("../lib/orders/core.ts", import.meta.url),
  "utf8",
);
const url = (code) =>
  `data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(code, { mode: "transform" })).toString("base64")}`;
const coreUrl = url(source);
const core = await import(coreUrl);
const { recordManualPayment } = await import(
  url(
    (
      await readFile(
        new URL("../lib/orders/manual-payment.ts", import.meta.url),
        "utf8",
      )
    ).replace('"./core"', JSON.stringify(coreUrl)),
  )
);
const catalog = [
  {
    slug: "fixture",
    name: "Fixture",
    variations: [{ id: "one", name: "One", priceCents: 1500 }],
  },
];
const configuration = {
  token: "USDT",
  liveEnabled: true,
  priceRule: "same-numeric-usd-amount",
  networks: [
    {
      id: "bep20",
      name: "BNB Smart Chain (BEP-20)",
      address: "0x3bdb1efb243d1afcdf9780a84b5326e65dacf6c6",
      enabled: true,
    },
    { id: "trc20", name: "TRON (TRC20)", address: null, enabled: false },
  ],
};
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
  const options = {
    repository,
    catalog,
    input: {
      customer: { name: "Test Buyer", email: "buyer@example.invalid" },
      lines: [{ slug: "fixture", variation: "one", quantity: 2 }],
      priceCents: 1,
      paymentStatus: "paid",
    },
    key: randomUUID(),
    accessCode: "x".repeat(43),
    rateKey: "test",
    eligibility: () => ({ allowed: true, quantity: 2 }),
    paymentQuote: (total) => directQuote(total, "bep20", configuration),
  };
  const order = await core.placeOrder(options);
  return { repository, order, options };
}
const proof = {
  networkId: "bep20",
  transactionId: "0x" + "a".repeat(64),
  recipient: configuration.networks[0].address,
  amount: "30",
  attestedReceived: true,
};
test("direct wallets publish only actual configured chain addresses", () => {
  assert.equal(configuredWallets(configuration).length, 1);
  assert.equal(configuredWallets(configuration)[0].id, "bep20");
  assert.equal(directQuote(1500, "trc20", configuration), null);
  assert.equal(
    configuredWallets({ ...configuration, liveEnabled: false }).length,
    0,
  );
  assert.equal(
    configuredWallets({
      ...configuration,
      networks: [
        { ...configuration.networks[0], address: "T" + "A".repeat(33) },
      ],
    }).length,
    0,
  );
});
test("merchant-approved USD-number pricing is exact and never accepts invalid or quote-only totals", () => {
  assert.equal(directQuote(1500, "bep20", configuration).amount, "15.00");
  assert.equal(directQuote(1599, "bep20", configuration).amount, "15.99");
  for (const amount of [0, -1, 1.5, NaN])
    assert.equal(directQuote(amount, "bep20", configuration), null);
  assert.equal(
    directQuote(1500, "bep20", { ...configuration, priceRule: "unapproved" }),
    null,
  );
});
test("order stores a server-priced immutable manual invoice without accepting a client paid flag", async () => {
  const f = await fixture();
  assert.equal(f.order.manualPayment.amount, "30.00");
  assert.equal(f.order.paymentStatus, "unpaid");
  assert.equal(f.order.status, "pending-payment");
  assert.equal(
    core.publicOrder(f.order).manualPayment.address,
    proof.recipient,
  );
  const again = await core.placeOrder(f.options);
  assert.equal(again.id, f.order.id);
});
test("manual review requires actual receipt attestation and matching network, recipient and full amount", async () => {
  const f = await fixture();
  for (const evidence of [
    { ...proof, attestedReceived: false },
    { ...proof, amount: "29.99" },
    { ...proof, recipient: "0x" + "b".repeat(40) },
    { ...proof, networkId: "trc20" },
  ])
    await assert.rejects(() =>
      recordManualPayment(f.repository, f.order.id, evidence, () => 2),
    );
  assert.equal(
    (await f.repository.read()).state.orders[0].paymentStatus,
    "unpaid",
  );
});
test("repeated merchant review commits payment and stock once without an external payment API", async () => {
  const f = await fixture();
  const paid = await recordManualPayment(
    f.repository,
    f.order.id,
    { ...proof, recipient: "0x" + proof.recipient.slice(2).toUpperCase() },
    () => 2,
  );
  await recordManualPayment(f.repository, f.order.id, proof, () => 2);
  const saved = (await f.repository.read()).state.orders[0];
  assert.equal(saved.status, "confirmed");
  assert.equal(saved.paymentStatus, "paid");
  assert.equal(saved.stockCommittedAt, paid.stockCommittedAt);
  assert.equal(saved.manualVerification.source, "merchant-manual-review");
  assert.equal(
    core.remainingQuantity(
      [saved],
      saved.lines[0],
      2,
      Date.parse(saved.expiresAt) + 1,
    ),
    0,
  );
});
test("one reviewed transaction cannot pay for a second order and late payment cannot oversell stock", async () => {
  const f = await fixture();
  await recordManualPayment(f.repository, f.order.id, proof, () => 2);
  const other = await core.placeOrder({
    ...f.options,
    key: randomUUID(),
    eligibility: () => ({ allowed: true, quantity: null }),
  });
  await assert.rejects(
    () => recordManualPayment(f.repository, other.id, proof, () => null),
    /already assigned/,
  );
  const g = await fixture();
  await assert.rejects(
    () => recordManualPayment(g.repository, g.order.id, proof, () => 0),
    /no longer available/,
  );
});

const { deliverPaidNotifications } = await import(
  url(
    await readFile(
      new URL("../lib/orders/telegram.ts", import.meta.url),
      "utf8",
    ),
  )
);
const telegram = { token: "123456:fixture_token", chatId: "123456789" };
const accepted = () =>
  Response.json({
    ok: true,
    result: { message_id: 42, chat: { id: 123456789, type: "private" } },
  });
test("first Paid transition queues one private event atomically; repeated verification and workers send once", async () => {
  const f = await fixture();
  assert.equal(
    (await f.repository.read()).state.orders[0].paidNotification,
    undefined,
  );
  await Promise.all([
    recordManualPayment(f.repository, f.order.id, proof, () => 2),
    recordManualPayment(f.repository, f.order.id, proof, () => 2),
  ]);
  let calls = 0;
  const send = async (_url, request) => {
    calls++;
    const payload = JSON.parse(request.body);
    assert.equal(payload.chat_id, telegram.chatId);
    assert.equal(
      payload.text,
      `Payment Confirmed\nOrder ID: ${f.order.id}\nVerified amount: 30\nCurrency: USDT\nPayment reference: ${proof.transactionId}`,
    );
    assert.ok(!payload.text.includes("buyer@"));
    assert.ok(!payload.text.includes(proof.recipient));
    return accepted();
  };
  await Promise.all([
    deliverPaidNotifications(f.repository, telegram, send),
    deliverPaidNotifications(f.repository, telegram, send),
  ]);
  await recordManualPayment(f.repository, f.order.id, proof, () => 2);
  await deliverPaidNotifications(f.repository, telegram, send);
  assert.equal(calls, 1);
  const saved = (await f.repository.read()).state.orders[0];
  assert.ok(saved.paidNotification.deliveredAt);
  assert.equal(core.publicOrder(saved).paidNotification, undefined);
});
test("failed Telegram delivery retries durably without changing Paid or stock; respects retry_after", async () => {
  const f = await fixture();
  await recordManualPayment(
    f.repository,
    f.order.id,
    { ...proof, amount: "31.25" },
    () => 2,
  );
  const before = (await f.repository.read()).state.orders[0];
  let now = Date.now() + 1,
    calls = 0;
  const send = async () => {
    calls++;
    return calls === 1
      ? Response.json(
          { ok: false, parameters: { retry_after: 120 } },
          { status: 429 },
        )
      : accepted();
  };
  await deliverPaidNotifications(f.repository, telegram, send, () => now);
  await deliverPaidNotifications(f.repository, telegram, send, () => now);
  assert.equal(calls, 1);
  const failed = (await f.repository.read()).state.orders[0];
  assert.equal(failed.paymentStatus, "paid");
  assert.equal(failed.stockCommittedAt, before.stockCommittedAt);
  assert.equal(failed.paidNotification.amount, "31.25");
  now += 120001;
  await deliverPaidNotifications(f.repository, telegram, send, () => now);
  assert.equal(calls, 2);
  assert.ok(
    (await f.repository.read()).state.orders[0].paidNotification.deliveredAt,
  );
});
test("missing credentials, malformed destinations and unpaid orders never send; expired claims recover", async () => {
  const f = await fixture();
  let calls = 0;
  const send = async () => {
    calls++;
    return accepted();
  };
  await deliverPaidNotifications(f.repository, telegram, send);
  await recordManualPayment(f.repository, f.order.id, proof, () => 2);
  await deliverPaidNotifications(f.repository, {}, send);
  await deliverPaidNotifications(
    f.repository,
    { ...telegram, chatId: "invalid-chat" },
    send,
  );
  assert.equal(calls, 0);
  const { state, version } = await f.repository.read();
  let now = Date.now();
  state.orders[0].paidNotification.lease = {
    token: "crashed-worker",
    until: now + 120000,
  };
  await f.repository.write(state, version);
  await deliverPaidNotifications(f.repository, telegram, send, () => now);
  assert.equal(calls, 0);
  now += 120001;
  await deliverPaidNotifications(f.repository, telegram, send, () => now);
  assert.equal(calls, 1);
});
test("network exceptions are retried without leaking errors or downgrading Paid", async () => {
  const f = await fixture();
  await recordManualPayment(f.repository, f.order.id, proof, () => 2);
  let now = Date.now() + 1;
  const result = await deliverPaidNotifications(
    f.repository,
    telegram,
    async () => {
      throw new Error("secret URL");
    },
    () => now,
  );
  assert.equal(result.deferred, 1);
  assert.equal(
    (await f.repository.read()).state.orders[0].paymentStatus,
    "paid",
  );
  now += 30001;
  assert.equal(
    (
      await deliverPaidNotifications(
        f.repository,
        telegram,
        async () => accepted(),
        () => now,
      )
    ).delivered,
    1,
  );
});

test("owner-selected public channel receives one alert without customer data", async () => {
  const f = await fixture();
  await recordManualPayment(f.repository, f.order.id, proof, () => 2);
  let calls = 0;
  const send = async (_url, request) => {
    calls++;
    const payload = JSON.parse(request.body);
    assert.equal(payload.chat_id, "@cloudvaultly");
    assert.ok(!payload.text.includes("buyer@example"));
    return Response.json({
      ok: true,
      result: {
        message_id: 55,
        chat: { id: -100123, type: "channel", username: "cloudvaultly" },
      },
    });
  };
  const settings = { ...telegram, chatId: "@cloudvaultly" };
  assert.equal(
    (await deliverPaidNotifications(f.repository, settings, send)).delivered,
    1,
  );
  await deliverPaidNotifications(f.repository, settings, send);
  assert.equal(calls, 1);
});
test("numeric groups are supported; wrong destination acknowledgments remain queued without changing Paid", async () => {
  for (const chatId of ["-100123", "@cloudvaultly"]) {
    const f = await fixture();
    await recordManualPayment(f.repository, f.order.id, proof, () => 2);
    const settings = { ...telegram, chatId };
    let now = Date.now() + 1;
    const wrong = async () =>
      Response.json({
        ok: true,
        result: {
          message_id: 1,
          chat: { id: -100999, type: "channel", username: "wrongchannel" },
        },
      });
    assert.equal(
      (await deliverPaidNotifications(f.repository, settings, wrong, () => now))
        .deferred,
      1,
    );
    assert.equal(
      (await f.repository.read()).state.orders[0].paymentStatus,
      "paid",
    );
    now += 30001;
    const correct = async () =>
      Response.json({
        ok: true,
        result: {
          message_id: 2,
          chat: {
            id: -100123,
            type: chatId.startsWith("@") ? "channel" : "supergroup",
            username: "cloudvaultly",
          },
        },
      });
    assert.equal(
      (
        await deliverPaidNotifications(
          f.repository,
          settings,
          correct,
          () => now,
        )
      ).delivered,
      1,
    );
  }
});
