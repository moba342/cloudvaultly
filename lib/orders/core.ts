import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export class OrderError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export type Line = { slug: string; variation: string; quantity: number };
export type CatalogProduct = {
  slug: string;
  name: string;
  variations: { id: string; name: string; priceCents?: number }[];
};
export type Authorization = {
  authorized: boolean;
  evidenceReference: string;
  expiresAt: string;
  allowOrders: boolean;
};
export type Eligibility = { allowed: boolean; quantity: number | null };
export type Order = {
  id: string;
  createdAt: string;
  expiresAt: string;
  status: "pending-payment" | "cancelled";
  paymentStatus: "unpaid";
  currency: "USD";
  subtotalCents: number;
  customer: {
    name: string;
    email: string;
    company: string;
    requirements: string;
  };
  lines: (Line & {
    productName: string;
    variationName: string;
    priceCents: number;
  })[];
  accessHash: string;
  requestHash: string;
  idempotencyHash: string;
};
export type Journal = {
  version: 1;
  orders: Order[];
  limits: Record<string, { count: number; until: number }>;
};
export type Repository = {
  read: () => Promise<{ state: Journal; version: string }>;
  write: (state: Journal, version: string) => Promise<boolean>;
};
export const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export function safeEqual(a: string, b: string) {
  const left = Buffer.from(a),
    right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
export function isAuthorized(
  record: Authorization | undefined,
  now = Date.now(),
) {
  return Boolean(
    record?.authorized &&
    record.allowOrders &&
    record.evidenceReference?.trim() &&
    Date.parse(record.expiresAt) > now,
  );
}
export function validateOrder(input: unknown, catalog: CatalogProduct[]) {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new OrderError(400, "Invalid order.");
  const data = input as Record<string, unknown>;
  const details = data.customer;
  if (!details || typeof details !== "object" || Array.isArray(details))
    throw new OrderError(400, "Enter your name and email address.");
  const source = details as Record<string, unknown>;
  const field = (name: string, max: number, required = false) => {
    const value = source[name] === undefined ? "" : source[name];
    if (
      typeof value !== "string" ||
      value.trim().length > max ||
      (required && value.trim().length < 2) ||
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)
    )
      throw new OrderError(400, `Check your ${name}.`);
    return value.trim();
  };
  const customer = {
    name: field("name", 100, true),
    email: field("email", 254, true).toLowerCase(),
    company: field("company", 200),
    requirements: field("requirements", 4000),
  };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email))
    throw new OrderError(400, "Enter a valid email address.");
  if (
    !Array.isArray(data.lines) ||
    !data.lines.length ||
    data.lines.length > 100
  )
    throw new OrderError(400, "Select between 1 and 100 configurations.");
  const seen = new Set<string>();
  const lines = data.lines.map((item: unknown) => {
    if (!item || typeof item !== "object")
      throw new OrderError(400, "Invalid configuration.");
    const line = item as Record<string, unknown>;
    const product = catalog.find((p) => p.slug === line.slug);
    const variation = product?.variations.find((v) => v.id === line.variation);
    if (
      !product ||
      !variation ||
      !Number.isSafeInteger(line.quantity) ||
      typeof line.quantity !== "number" ||
      line.quantity < 1 ||
      line.quantity > 99
    )
      throw new OrderError(400, "Invalid configuration or quantity.");
    if (
      !Number.isSafeInteger(variation.priceCents) ||
      variation.priceCents === undefined ||
      variation.priceCents <= 0
    )
      throw new OrderError(409, "This configuration requires a quote.");
    const key = `${product.slug}:${variation.id}`;
    if (seen.has(key)) throw new OrderError(400, "Duplicate configuration.");
    seen.add(key);
    return {
      slug: product.slug,
      variation: variation.id,
      quantity: line.quantity,
      productName: product.name,
      variationName: variation.name,
      priceCents: variation.priceCents,
    };
  });
  lines.sort((a, b) =>
    `${a.slug}:${a.variation}`.localeCompare(`${b.slug}:${b.variation}`),
  );
  const subtotalCents = lines.reduce(
    (sum, line) => sum + line.priceCents * line.quantity,
    0,
  );
  if (!Number.isSafeInteger(subtotalCents))
    throw new OrderError(400, "Invalid total.");
  return { customer, lines, subtotalCents };
}
/** Atomic order + reservation + idempotency transaction. Never confirms payment. */
export async function placeOrder(options: {
  repository: Repository;
  input: unknown;
  catalog: CatalogProduct[];
  key: string;
  accessCode: string;
  eligibility: (line: Line, now: number) => Eligibility;
  rateKey: string;
  now?: number;
}) {
  const now = options.now ?? Date.now();
  if (!/^[0-9a-f-]{36}$/i.test(options.key))
    throw new OrderError(400, "Invalid submission key.");
  const validated = validateOrder(options.input, options.catalog);
  const requestHash = digest(JSON.stringify(validated));
  const idempotencyHash = digest(options.key);
  const accessHash = digest(options.accessCode);
  for (let attempt = 0; attempt < 8; attempt++) {
    const { state, version } = await options.repository.read();
    const existing = state.orders.find(
      (order) => order.idempotencyHash === idempotencyHash,
    );
    if (existing) {
      if (
        existing.requestHash !== requestHash ||
        !safeEqual(existing.accessHash, accessHash)
      )
        throw new OrderError(
          409,
          "This submission key was already used. Start a new order.",
        );
      return existing;
    }
    if (state.orders.length >= 1000)
      throw new OrderError(
        503,
        "Ordering is temporarily unavailable. Your cart is unchanged.",
      );
    for (const line of validated.lines) {
      const eligibility = options.eligibility(line, now);
      if (!eligibility.allowed)
        throw new OrderError(
          409,
          "A selected configuration is not currently eligible for ordering.",
        );
      const reserved = state.orders
        .filter(
          (order) =>
            order.status === "pending-payment" &&
            Date.parse(order.expiresAt) > now,
        )
        .reduce(
          (sum, order) =>
            sum +
            order.lines
              .filter(
                (l) => l.slug === line.slug && l.variation === line.variation,
              )
              .reduce((n, l) => n + l.quantity, 0),
          0,
        );
      if (
        eligibility.quantity !== null &&
        reserved + line.quantity > eligibility.quantity
      )
        throw new OrderError(
          409,
          "The requested quantity is no longer available.",
        );
    }
    for (const [key, limit] of Object.entries(state.limits))
      if (limit.until <= now) delete state.limits[key];
    const rateKeys = [
      options.rateKey,
      `email:${digest(validated.customer.email)}`,
      "global",
    ];
    for (const key of rateKeys) {
      const bucket = state.limits[key] ?? { count: 0, until: now + 3600000 };
      if (bucket.count >= (key === "global" ? 100 : 5))
        throw new OrderError(429, "Too many orders. Please try again later.");
      state.limits[key] = { ...bucket, count: bucket.count + 1 };
    }
    const order: Order = {
      ...validated,
      id: `CV-${randomBytes(12).toString("hex").toUpperCase()}`,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + 86400000).toISOString(),
      status: "pending-payment",
      paymentStatus: "unpaid",
      currency: "USD",
      requestHash,
      idempotencyHash,
      accessHash,
    };
    state.orders.push(order);
    if (await options.repository.write(state, version)) return order;
  }
  throw new OrderError(
    503,
    "Ordering is busy. Retry with the same submission key.",
  );
}
export function publicOrder(order: Order, now = Date.now()) {
  return {
    id: order.id,
    createdAt: order.createdAt,
    expiresAt: order.expiresAt,
    status:
      order.status === "cancelled"
        ? "cancelled"
        : Date.parse(order.expiresAt) <= now
          ? "expired"
          : "pending-payment",
    paymentStatus: order.paymentStatus,
    currency: order.currency,
    subtotalCents: order.subtotalCents,
    lines: order.lines,
  };
}
