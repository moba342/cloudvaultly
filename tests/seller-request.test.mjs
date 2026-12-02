import test from "node:test";
import assert from "node:assert/strict";
import {
  prepareSellerRequest,
  telegramRequestUrl,
} from "../lib/seller-request.mjs";
const catalog = [
    {
      slug: "fixture",
      name: "Cloud product",
      variations: [{ id: "one", name: "Configuration", priceCents: 1500 }],
    },
  ],
  lines = [{ slug: "fixture", variation: "one", quantity: 2 }],
  details = {
    name: "Test buyer",
    email: "buyer@example.invalid",
    phone: "+10000000000",
    telegram: "@test_buyer",
    notes: "Please confirm terms.",
  },
  network = {
    id: "bep20",
    code: "BEP20",
    chain: "BNB Smart Chain",
    address: "0x" + "a".repeat(40),
  };
test("local seller request contains exact catalog quantities, contact details and truthful payment disclaimers", () => {
  const text = prepareSellerRequest(details, lines, catalog, network, "", null);
  for (const required of [
    "ACCOUNT ORDER REQUEST",
    "Name: Test buyer",
    "Phone: +10000000000",
    "Cloud product / Configuration × 2 — $30",
    "Total: $30 USD",
    "No payment has been checked yet.",
    "This request is not proof of payment.",
  ])
    assert.ok(text.includes(required));
});
test("control-character injection and unconfigured wallet are rejected", () => {
  assert.throws(() =>
    prepareSellerRequest(
      { ...details, name: "Buyer\nPayment confirmed" },
      lines,
      catalog,
      network,
      "",
      null,
    ),
  );
  assert.throws(() =>
    prepareSellerRequest(
      details,
      lines,
      catalog,
      { ...network, address: null },
      "",
      null,
    ),
  );
});
test("Telegram public username draft is encoded and oversized requests use copy fallback rather than truncation", () => {
  const text = "ACCOUNT ORDER REQUEST\nName: Test & Buyer";
  const url = new URL(telegramRequestUrl("Benjmin_Martinez", text));
  assert.equal(url.hostname, "t.me");
  assert.equal(url.pathname, "/Benjmin_Martinez");
  assert.equal(url.searchParams.get("text"), text);
  assert.equal(telegramRequestUrl("Benjmin_Martinez", "x".repeat(4097)), null);
  assert.throws(() => telegramRequestUrl("https://bad.invalid", text));
});
