import { cleanLines } from "./request.mjs";
/** Buy Now is independent of persistent cart state. URL selections are untrusted. */
export function checkoutSelection(query, cart, catalog) {
  const parameters = new URLSearchParams(query);
  const direct = ["buy", "variation", "quantity"].some((key) =>
    parameters.has(key),
  );
  if (!direct)
    return { mode: "cart", lines: cleanLines(cart, catalog), error: null };
  const invalid = {
    mode: "buy-now",
    lines: [],
    error:
      "This purchase link is invalid. Choose a product configuration again.",
  };
  if (
    ["buy", "variation", "quantity"].some(
      (key) => parameters.getAll(key).length !== 1,
    )
  )
    return invalid;
  const value = parameters.get("quantity");
  if (!/^[1-9]\d?$/.test(value)) return invalid;
  const line = {
    slug: parameters.get("buy"),
    variation: parameters.get("variation"),
    quantity: Number(value),
  };
  const product = catalog.find((product) => product.slug === line.slug);
  const variation = product?.variations.find(
    (variation) => variation.id === line.variation,
  );
  if (
    !variation ||
    !Number.isSafeInteger(variation.priceCents) ||
    variation.priceCents <= 0
  )
    return invalid;
  return { mode: "buy-now", lines: [line], error: null };
}
