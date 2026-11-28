import test from "node:test";
import assert from "node:assert/strict";
import method from "../data/payment-method.json" with { type: "json" };

test("manual USDT wallet retains the exact owner-supplied receiving identity without claiming activation", () => {
  assert.equal(
    method.recipientAddress,
    "0x3bdb1efb243d1afcdf9780a84b5326e65dacf6c6",
  );
  assert.match(method.recipientAddress, /^0x[0-9a-fA-F]{40}$/);
  assert.equal(method.token, "USDT");
  assert.equal(method.network, "BNB Smart Chain (BEP-20)");
  assert.equal(method.invoiceCurrency, "USD");
  assert.equal(
    method.activationStatus,
    "pending-invoice-and-transaction-verification",
  );
  assert.equal(method.tokenContractAddress, null);
  assert.equal(method.kind, "manual-wallet");
});
