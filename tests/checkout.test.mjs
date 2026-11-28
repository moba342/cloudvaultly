import test from "node:test";
import assert from "node:assert/strict";
import {
  createCheckoutDraft,
  checkoutDraftText,
  validateCheckoutDetails,
} from "../lib/checkout.mjs";
const catalog = [
  {
    slug: "compute",
    name: "Compute",
    variations: [
      { id: "small", name: "Small", priceCents: 11000 },
      { id: "large", name: "Large", priceCents: 14500 },
    ],
  },
  {
    slug: "consulting",
    name: "Consulting",
    variations: [{ id: "scoped", name: "Scoped" }],
  },
];
test("checkout reconstructs exact prices and variation identity from the catalog", () => {
  const draft = createCheckoutDraft(
    {},
    [
      { slug: "compute", variation: "small", quantity: 2, priceCents: 1 },
      { slug: "compute", variation: "large", quantity: 1 },
    ],
    catalog,
    "2026-11-28T06:00:00Z",
  );
  assert.equal(draft.subtotalCents, 36500);
  assert.equal(draft.quoteRequired, false);
  assert.equal(draft.lines[0].priceCents, 11000);
  assert.equal(draft.lines[1].variation, "large");
  assert.equal(draft.submissionStatus, "not-submitted");
  assert.equal(draft.paymentStatus, "not-collected");
  assert.equal(draft.orderId, undefined);
  const text = checkoutDraftText(draft);
  assert.match(text, /Unit: \$110 USD \/ Line: \$220 USD/);
  assert.match(text, /Listed configuration subtotal: \$365 USD/);
  assert.match(text, /It has not been sent or accepted/);
});
test("quote-only configurations never become free or payable invoice totals", () => {
  const draft = createCheckoutDraft(
    {},
    [
      { slug: "compute", variation: "small", quantity: 2 },
      { slug: "consulting", variation: "scoped", quantity: 1 },
    ],
    catalog,
  );
  assert.equal(draft.subtotalCents, 22000);
  assert.equal(draft.quoteRequired, true);
  assert.equal(draft.lines[1].priceCents, undefined);
  assert.match(checkoutDraftText(draft), /Quote required/);
  assert.match(checkoutDraftText(draft), /Additional services require a quote/);
});
test("optional details validate fields without requiring contact information", () => {
  assert.deepEqual(validateCheckoutDetails({}).errors, {});
  const invalid = validateCheckoutDetails({
    name: "A",
    email: "bad",
    company: "x".repeat(201),
    requirements: "x".repeat(4001),
  });
  assert.deepEqual(Object.keys(invalid.errors), [
    "name",
    "email",
    "company",
    "requirements",
  ]);
  assert.equal(
    validateCheckoutDetails({ email: "  buyer@example.com  " }).values.email,
    "buyer@example.com",
  );
});
test("empty, unknown or invalid selections cannot generate a checkout document", () => {
  for (const lines of [
    [],
    [{ slug: "bad", variation: "small", quantity: 1 }],
    [{ slug: "compute", variation: "small", quantity: 100 }],
    [{ slug: "compute", variation: "small", quantity: -1 }],
  ])
    assert.throws(
      () => createCheckoutDraft({}, lines, catalog),
      /Add a configuration/,
    );
  assert.throws(
    () =>
      createCheckoutDraft(
        { email: "bad" },
        [{ slug: "compute", variation: "small", quantity: 1 }],
        catalog,
      ),
    /contact details/,
  );
});
