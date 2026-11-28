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
