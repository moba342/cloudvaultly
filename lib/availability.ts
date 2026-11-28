import { productPath } from "./routes.mjs";
import configuration from "../data/product-availability.json" with { type: "json" };

export type AvailabilityStatus =
  "in-stock" | "available-to-order" | "limited-stock" | "out-of-stock";
export type AvailabilityRecord = {
  status?: string | null;
  quantity?: number | null;
  expiresAt?: string | null;
};
export type AvailabilityConfiguration = {
  version: number;
  products: Record<
    string,
    {
      status: AvailabilityStatus | null;
      limitedStockThreshold?: number;
      variations: Record<string, AvailabilityRecord>;
    }
  >;
};
export type Availability = {
  status: AvailabilityStatus | null;
  label: string | null;
  schemaAvailability?: string;
  known: boolean;
  orderable: boolean;
  quantity: number | null;
};
const metadata: Record<AvailabilityStatus, [string, string, boolean]> = {
  "in-stock": ["In Stock", "https://schema.org/InStock", true],
  "available-to-order": [
    "Available to Order",
    "https://schema.org/BackOrder",
    true,
  ],
  "limited-stock": [
    "Limited Stock",
    "https://schema.org/LimitedAvailability",
    true,
  ],
  "out-of-stock": ["Out of Stock", "https://schema.org/OutOfStock", false],
};
function isStatus(status: string): status is AvailabilityStatus {
  return Object.hasOwn(metadata, status);
}
const unknown = (): Availability => ({
  status: null,
  label: null,
  known: false,
  orderable: false,
  quantity: null,
});
function result(
  status: AvailabilityStatus,
  quantity: number | null,
): Availability {
  const [label, schemaAvailability, orderable] = metadata[status];
  return {
    status,
    label,
    schemaAvailability,
    orderable,
    quantity,
    known: true,
  };
}
/** Unknown is an internal absence of stock data, never a customer-facing status. */
export function getAvailability(
  slug: string,
  variationId?: string,
  database: AvailabilityConfiguration = configuration,
  now = Date.now(),
): Availability {
  const product = database.products[slug];
  if (!product) return unknown();
  if (variationId === undefined) {
    const entries = Object.keys(product.variations).map((id) =>
      getAvailability(slug, id, database, now),
    );
    if (!entries.length) return unknown();
    for (const status of [
      "in-stock",
      "limited-stock",
      "available-to-order",
    ] as const) {
      if (entries.some((entry) => entry.status === status))
        return result(status, null);
    }
    return entries.every((entry) => entry.status === "out-of-stock")
      ? result("out-of-stock", 0)
      : unknown();
  }
  const record = product.variations[variationId];
  if (!record) return unknown();
  if (
    record.expiresAt &&
    (!Number.isFinite(Date.parse(record.expiresAt)) ||
      Date.parse(record.expiresAt) <= now)
  )
    return unknown();
  const quantity = record.quantity ?? null;
  if (quantity !== null && (!Number.isSafeInteger(quantity) || quantity < 0))
    return unknown();
  const status =
    record.status === "inherit" || record.status === undefined
      ? product.status
      : record.status;
  if (status !== null && !isStatus(status)) return unknown();
  if (status === "out-of-stock") return result(status, quantity);
  if (status === "available-to-order") return result(status, quantity);
  if (quantity === 0) return result("out-of-stock", 0);
  if (quantity !== null) {
    const threshold =
      Number.isSafeInteger(product.limitedStockThreshold) &&
      product.limitedStockThreshold! >= 0
        ? product.limitedStockThreshold!
        : 5;
    return result(
      status === "limited-stock" || quantity <= threshold
        ? "limited-stock"
        : "in-stock",
      quantity,
    );
  }
  return status ? result(status, null) : unknown();
}
export function canOrderQuantity(
  availability: Availability,
  quantity: number,
): boolean {
  return (
    availability.known &&
    availability.orderable &&
    Number.isSafeInteger(quantity) &&
    quantity >= 1 &&
    quantity <= 99 &&
    (availability.status === "available-to-order" ||
      availability.quantity === null ||
      availability.quantity >= quantity)
  );
}

type Evidence = {
  evidenceReference: string;
  expiresAt: string;
  authorized: boolean;
  eligible: boolean;
};
type SchemaProduct = {
  slug: string;
  variations: { id: string; name: string; priceCents?: number }[];
};
/** No purchasable Offers are emitted for an offline checkout or missing authorization. */
export function availabilityOffers(
  product: SchemaProduct,
  options: {
    checkoutReady: boolean;
    origin: string;
    verifications?: Record<string, Evidence>;
    configuration?: AvailabilityConfiguration;
    now?: number;
  },
) {
  if (!options.checkoutReady) return [];
  const now = options.now ?? Date.now();
  return product.variations.flatMap((variation) => {
    const evidence = options.verifications?.[variation.id];
    const availability = getAvailability(
      product.slug,
      variation.id,
      options.configuration ?? configuration,
      now,
    );
    if (
      !evidence?.evidenceReference ||
      !evidence.authorized ||
      !evidence.eligible ||
      !Number.isFinite(Date.parse(evidence.expiresAt)) ||
      Date.parse(evidence.expiresAt) <= now ||
      !availability.known ||
      variation.priceCents === undefined ||
      !Number.isSafeInteger(variation.priceCents) ||
      variation.priceCents < 0
    )
      return [];
    return [
      {
        "@type": "Offer",
        sku: `${product.slug}:${variation.id}`,
        name: variation.name,
        priceCurrency: "USD",
        price: (variation.priceCents / 100).toFixed(2),
        availability: availability.schemaAvailability,
        url: new URL(
          productPath(product.slug) + `#configuration-${variation.id}`,
          options.origin,
        ).href,
      },
    ];
  });
}
