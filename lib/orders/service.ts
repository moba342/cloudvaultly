import processorApproval from "../../data/internal/chainerpay-approvals.json";
import { createHmac, randomBytes } from "node:crypto";
import { products } from "../catalog";
import { getAvailability, canOrderQuantity } from "../availability";
import authorization from "../../data/internal/order-authorization.json";
import {
  isAuthorized,
  type Authorization,
  type Line,
  OrderError,
  safeEqual,
  digest,
  remainingQuantity,
  type Journal,
} from "./core";
import { encryptionKey } from "./repository";

export function eligibility(line: Line, now = Date.now()) {
  const records: Record<string, Authorization> = authorization.variations;
  const evidence = records[`${line.slug}:${line.variation}`];
  const availability = getAvailability(
    line.slug,
    line.variation,
    undefined,
    now,
  );
  const variation = products
    .find((p) => p.slug === line.slug)
    ?.variations.find((v) => v.id === line.variation);
  return {
    allowed:
      isAuthorized(evidence, now) &&
      (process.env.CHAINERPAY_ENABLED !== "true" ||
        process.env.CHAINERPAY_MODE !== "live" ||
        processorApproved(line, now)) &&
      canOrderQuantity(availability, line.quantity) &&
      Number.isSafeInteger(variation?.priceCents) &&
      variation!.priceCents! > 0,
    quantity: availability.quantity,
  };
}
export const accessCode = (key: string) =>
  createHmac("sha256", encryptionKey())
    .update(`guest-order:${key}`)
    .digest("base64url");
const cookieName = "cv_order_access";
type Capability = { id: string; code: string };
export function guestAccess(request: Request): Capability[] {
  try {
    const cookie = request.headers
      .get("cookie")
      ?.split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith(cookieName + "="))
      ?.slice(cookieName.length + 1);
    if (!cookie) return [];
    const [payload, signature] = cookie.split(".");
    const expected = createHmac("sha256", encryptionKey())
      .update(payload)
      .digest("base64url");
    if (!signature || !safeEqual(signature, expected)) return [];
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString());
    return Array.isArray(parsed)
      ? parsed
          .filter(
            (c) =>
              /^CV-[A-F0-9]{24}$/.test(c.id) &&
              /^[A-Za-z0-9_-]{43}$/.test(c.code),
          )
          .slice(-10)
      : [];
  } catch {
    return [];
  }
}
export function accessCookie(request: Request, id: string, code: string) {
  const capabilities = [
    ...guestAccess(request).filter((c) => c.id !== id),
    { id, code },
  ].slice(-10);
  const payload = Buffer.from(JSON.stringify(capabilities)).toString(
    "base64url",
  );
  const signature = createHmac("sha256", encryptionKey())
    .update(payload)
    .digest("base64url");
  return `${cookieName}=${payload}.${signature}; HttpOnly; SameSite=Strict; Path=/api/orders; Max-Age=2592000${process.env.VERCEL || new URL(request.url).protocol === "https:" ? "; Secure" : ""}`;
}
export function ownsOrder(request: Request, id: string, hash: string) {
  const capability = guestAccess(request).find((c) => c.id === id);
  return Boolean(capability && safeEqual(digest(capability.code), hash));
}
export const responseHeaders = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
};
export async function readBody(request: Request) {
  const origin = request.headers.get("origin");
  const allowed = new Set([
    "https://cloudvaultly.com",
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
  ]);
  if (!process.env.VERCEL) {
    const url = new URL(request.url);
    const host = request.headers.get("host");
    // NextURL normalizes 127.0.0.1 / ::1 to localhost. Recover the actual
    // loopback origin from Host, preserving port/protocol and CSRF checks.
    if (url.hostname === "localhost" && host) {
      try {
        const actual = new URL(`${url.protocol}//${host}`);
        if (
          /^(?:127(?:\.\d{1,3}){3}|\[::1\]|localhost)$/.test(actual.hostname) &&
          actual.port === url.port &&
          actual.host === host
        )
          allowed.add(actual.origin);
      } catch {
        /* Malformed Host cannot add an allowed origin. */
      }
    } else allowed.add(url.origin);
  }
  if (
    !origin ||
    !allowed.has(origin) ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    throw new OrderError(403, "Submit this form from CloudVaultly.");
  return readJsonBody(request);
}
export async function readJsonBody(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    throw new OrderError(415, "Use JSON.");
  const reader = request.body?.getReader();
  if (!reader) throw new OrderError(400, "Missing order details.");
  let size = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const result = await reader.read();
    if (result.done) break;
    size += result.value.byteLength;
    if (size > 32768) {
      await reader.cancel();
      throw new OrderError(413, "Order details are too large.");
    }
    chunks.push(result.value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } catch {
    throw new OrderError(400, "Invalid JSON.");
  }
}
export function errorResponse(error: unknown) {
  const known = error instanceof OrderError;
  // Never log request bodies, customer data, keys or storage errors.
  return Response.json(
    {
      error: known
        ? error.message
        : "Order service is temporarily unavailable. Your cart is unchanged.",
    },
    { status: known ? error.status : 503, headers: responseHeaders },
  );
}
export function rateKey(request: Request) {
  // Vercel overwrites x-vercel-forwarded-for. Do not trust client x-forwarded-for.
  const ip = process.env.VERCEL
    ? request.headers.get("x-vercel-forwarded-for") || "unknown"
    : "local";
  return createHmac("sha256", encryptionKey()).update(ip).digest("hex");
}
export function adminAuthorized(request: Request) {
  const token = process.env.ORDER_ADMIN_TOKEN;
  return Boolean(
    token &&
    token.length >= 43 &&
    safeEqual(
      request.headers.get("authorization") || randomBytes(32).toString("hex"),
      `Bearer ${token}`,
    ),
  );
}

export function inventoryFor(
  line: Line,
  state: Journal | null,
  now = Date.now(),
) {
  const availability = getAvailability(
    line.slug,
    line.variation,
    undefined,
    now,
  );
  if (!state)
    return availability.quantity === null
      ? availability
      : {
          ...availability,
          status: null,
          label: null,
          schemaAvailability: undefined,
          known: false,
          orderable: false,
          quantity: null,
        };
  const quantity = remainingQuantity(
    state.orders,
    line,
    availability.quantity,
    now,
  );
  if (quantity === null || !availability.orderable) return availability;
  return quantity === 0
    ? {
        ...availability,
        quantity: 0,
        status: "out-of-stock" as const,
        label: "Out of Stock",
        orderable: false,
        schemaAvailability: "https://schema.org/OutOfStock",
      }
    : { ...availability, quantity };
}

export function processorApproved(line: Line, now = Date.now()) {
  const records: Record<
    string,
    { evidenceReference: string; expiresAt?: string }
  > = processorApproval.variations;
  const record = records[`${line.slug}:${line.variation}`];
  return Boolean(
    processorApproval.approvalReference &&
    processorApproval.approvalReference ===
      process.env.CHAINERPAY_LIVE_APPROVAL_REFERENCE &&
    record?.evidenceReference?.trim() &&
    (!record.expiresAt || Date.parse(record.expiresAt) > now),
  );
}
