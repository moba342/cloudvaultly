import { cleanLines } from "./request.mjs";
export function validateCheckoutDetails(input) {
  const values = Object.fromEntries(
    ["name", "email", "company", "requirements"].map((key) => [
      key,
      String(input[key] ?? "").trim(),
    ]),
  );
  const errors = {};
  if (values.name && (values.name.length < 2 || values.name.length > 100))
    errors.name = "Full name: enter between 2 and 100 characters.";
  if (
    values.email &&
    (values.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
  )
    errors.email = "Email address: enter a valid email address.";
  if (values.company.length > 200)
    errors.company = "Company: enter 200 characters or fewer.";
  if (values.requirements.length > 4000)
    errors.requirements =
      "Project requirements: enter 4,000 characters or fewer.";
  return { values, errors };
}
/** A local document, never a submitted, accepted or paid order. Prices come from the catalog. */
export function createCheckoutDraft(
  input,
  cart,
  catalog,
  createdAt = new Date().toISOString(),
) {
  const { values, errors } = validateCheckoutDetails(input);
  if (Object.keys(errors).length)
    throw new Error("Check your contact details.");
  const valid = cleanLines(cart, catalog);
  if (!valid.length)
    throw new Error("Add a configuration before preparing a request.");
  const lines = valid.map((line) => {
    const product = catalog.find((p) => p.slug === line.slug);
    const variation = product.variations.find((v) => v.id === line.variation);
    return {
      ...line,
      productName: product.name,
      variationName: variation.name,
      priceCents: variation.priceCents,
    };
  });
  return {
    kind: "local-request-draft",
    submissionStatus: "not-submitted",
    paymentStatus: "not-collected",
    createdAt,
    details: values,
    lines,
    subtotalCents: lines.reduce(
      (total, line) => total + (line.priceCents ?? 0) * line.quantity,
      0,
    ),
    quoteRequired: lines.some((line) => line.priceCents === undefined),
  };
}
export function checkoutDraftText(draft) {
  const usd = (cents) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
    }).format(cents / 100);
  return [
    "CloudVaultly — Checkout request draft",
    `Prepared on this device: ${draft.createdAt}`,
    `Name: ${draft.details.name || "Not provided"}`,
    `Email: ${draft.details.email || "Not provided"}`,
    `Company: ${draft.details.company || "Not provided"}`,
    "",
    ...draft.lines.map(
      (line) =>
        `${line.productName} / ${line.variationName} / Quantity: ${line.quantity} / ${line.priceCents === undefined ? "Quote required" : `Unit: ${usd(line.priceCents)} USD / Line: ${usd(line.priceCents * line.quantity)} USD`}`,
    ),
    "",
    `Requirements: ${draft.details.requirements || "Not provided"}`,
    "",
    `Listed configuration subtotal: ${usd(draft.subtotalCents)} USD. ${draft.quoteRequired ? "Additional services require a quote. " : ""}Usage, tax, availability, and delivery require confirmation. No payment has been collected.`,
    "This is a downloaded local draft. It has not been sent or accepted.",
    "No order reference or payment invoice has been issued.",
  ].join("\n");
}
