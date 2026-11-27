import test from "node:test";
import assert from "node:assert/strict";
import {
  configurationFacts,
  purchaseEligibility,
} from "../lib/product-configuration.mjs";

test("configuration facts preserve explicit label values without inventing capabilities", () => {
  assert.deepEqual(
    configurationFacts({
      name: "512vCPUs 10K RPM and High TPM Bedrock Enabled Accounts",
    }),
    [
      ["Compute", "512vCPUs"],
      ["Request rate", "10K RPM"],
      ["Token rate", "High TPM"],
    ],
  );
  assert.deepEqual(configurationFacts({ name: "General purpose" }), []);
  assert.deepEqual(
    configurationFacts({ name: "GCP 2K Credits With Paid accounts" }),
    [
      ["Credits", "2K Credits"],
      ["Billing", "Paid"],
    ],
  );
  assert.deepEqual(
    configurationFacts({ name: "Port 25 open with 50 IP account" }),
    [
      ["IP addresses", "50 IP"],
      ["Network", "Port 25 open"],
    ],
  );
});
const now = Date.parse("2026-11-28T00:00:00Z");
const verification = {
  evidenceReference: "test-only-evidence",
  expiresAt: "2026-11-29T00:00:00Z",
  authorized: true,
  eligible: true,
  availability: "available",
  quantityAvailable: 2,
};
test("unknown, expired, or undocumented offerings never enable purchasing", () => {
  for (const record of [
    undefined,
    { ...verification, evidenceReference: "" },
    { ...verification, expiresAt: "invalid" },
    { ...verification, expiresAt: "2026-11-27T00:00:00Z" },
  ])
    assert.equal(
      purchaseEligibility({
        priceCents: 2500,
        verification: record,
        checkoutReady: true,
        now,
      }).allowed,
      false,
    );
});
test("authorization, eligibility, stock, quantity and checkout must all be confirmed", () => {
  for (const record of [
    { ...verification, authorized: false },
    { ...verification, eligible: false },
    { ...verification, availability: "unknown" },
    { ...verification, availability: "out-of-stock" },
    { ...verification, quantityAvailable: 0 },
  ])
    assert.equal(
      purchaseEligibility({
        priceCents: 2500,
        verification: record,
        checkoutReady: true,
        now,
      }).allowed,
      false,
    );
  for (const quantity of [0, 3, 1.5])
    assert.equal(
      purchaseEligibility({
        priceCents: 2500,
        verification,
        checkoutReady: true,
        quantity,
        now,
      }).allowed,
      false,
    );
  assert.equal(
    purchaseEligibility({
      priceCents: 2500,
      verification,
      checkoutReady: false,
      now,
    }).allowed,
    false,
  );
  assert.equal(
    purchaseEligibility({
      priceCents: undefined,
      verification,
      checkoutReady: true,
      now,
    }).allowed,
    false,
  );
  assert.equal(
    purchaseEligibility({
      priceCents: NaN,
      verification,
      checkoutReady: true,
      now,
    }).allowed,
    false,
  );
  assert.equal(
    purchaseEligibility({
      priceCents: 2500,
      verification,
      checkoutReady: true,
      quantity: 2,
      now,
    }).allowed,
    true,
  );
});
