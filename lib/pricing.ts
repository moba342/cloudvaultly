import { products, type Product } from "./catalog";
import type { RequestLine } from "./request.mjs";

export function formatUSD(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function startingPrice(product: Product): string {
  const prices = product.variations.map((v) => v.priceCents);
  if (prices.some((price) => price === undefined)) return "Request a quote";
  return `From ${formatUSD(Math.min(...prices.filter((price): price is number => price !== undefined)))}`;
}

export function linePrice(line: RequestLine): number | undefined {
  return products
    .find((p) => p.slug === line.slug)
    ?.variations.find((v) => v.id === line.variation)?.priceCents;
}

export function requestPricing(lines: RequestLine[]) {
  let subtotalCents = 0;
  let quoteRequired = false;
  for (const line of lines) {
    const price = linePrice(line);
    if (price === undefined) quoteRequired = true;
    else subtotalCents += price * line.quantity;
  }
  return { subtotalCents, quoteRequired };
}
