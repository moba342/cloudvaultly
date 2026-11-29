import { createHmac, timingSafeEqual } from "node:crypto";
import {
  OrderError,
  remainingQuantity,
  type Order,
  type Repository,
  type Line,
} from "../orders/core";

export const chainerRequested = () => process.env.CHAINERPAY_ENABLED === "true";
export function chainerConfig() {
  const key = process.env.CHAINERPAY_PUBLIC_KEY || "";
  const secret = process.env.CHAINERPAY_SECRET_KEY || "";
  if (
    !chainerRequested() ||
    process.env.CHAINERPAY_MODE !== "test" ||
    !/^pk_test_[a-zA-Z0-9]+$/.test(key) ||
    !/^sk_test_[a-zA-Z0-9]+$/.test(secret) ||
    process.env.ORDER_STORE_NAMESPACE !== "sandbox/chainerpay"
  )
    throw new OrderError(503, "ChainerPay test checkout is not configured.");
  const origin =
    process.env.CHAINERPAY_SITE_ORIGIN || "https://cloudvaultly.com";
  let validOrigin = false;
  try {
    const url = new URL(origin);
    validOrigin =
      url.protocol === "https:" &&
      url.origin === origin &&
      !url.username &&
      !url.password;
  } catch {
    /* Fail closed. */
  }
  if (!validOrigin)
    throw new OrderError(503, "Invalid ChainerPay callback origin.");
  return { key, secret, origin };
}
export function chainerReady() {
  try {
    chainerConfig();
    return true;
  } catch {
    return false;
  }
}
export function signRequest(
  secret: string,
  method: string,
  path: string,
  body: string,
  timestamp: number,
) {
  return createHmac("sha256", secret)
    .update(`${timestamp}\n${method.toUpperCase()}\n${path}\n${body}`)
    .digest("hex");
}
export function verifyWebhook(
  secret: string,
  body: string,
  timestamp: string,
  signature: string,
  now = Date.now(),
) {
  if (
    !/^\d{10}$/.test(timestamp) ||
    Math.abs(now / 1000 - Number(timestamp)) > 300 ||
    !/^v1=[a-f0-9]{64}$/.test(signature)
  )
    return false;
  const expected = `v1=${createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex")}`;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}
export type Invoice = {
  id: string;
  order_id: string;
  amount: string;
  currency: string;
  mode: string;
  livemode: boolean;
  status: string;
  checkout_url: string;
  store: { id: number };
  settlement: string;
  payment_options: {
    network: string;
    address: string | null;
    amount: string;
  }[];
  payment: null | {
    network: string;
    token?: string;
    coin?: string;
    address: string;
    expected_amount: string;
    amount_received: string;
    tx_hash: string;
    confirmations: number;
  };
};
/** Only official host; no redirects or raw provider errors (which may contain secrets). */
export async function chainerRequest(
  path: string,
  body = "",
  timestamp = Math.floor(Date.now() / 1000),
  transport: typeof fetch = fetch,
): Promise<Invoice> {
  const { key, secret } = chainerConfig();
  if (!/^\/api\/v1\/invoices(?:\/inv_[a-zA-Z0-9]+)?$/.test(path))
    throw new OrderError(400, "Invalid payment request.");
  try {
    const method = body ? "POST" : "GET";
    const response = await transport(`https://chainerpay.com${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": key,
        "X-Timestamp": String(timestamp),
        "X-Signature": signRequest(secret, method, path, body, timestamp),
      },
      ...(body ? { body } : {}),
      signal: AbortSignal.timeout(10000),
      redirect: "error",
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok || !result.data || result.error)
      throw new Error("unavailable");
    return result.data;
  } catch {
    throw new OrderError(
      503,
      "Payment service is temporarily unavailable. Retry this order, not a new order.",
    );
  }
}
function decimal(value: string) {
  if (typeof value !== "string" || !/^\d{1,20}(?:\.\d{1,18})?$/.test(value))
    throw new OrderError(409, "Invalid provider payment amount.");
  const [a, b = ""] = value.split(".");
  return BigInt(a) * 10n ** 18n + BigInt(b.padEnd(18, "0"));
}
function invoiceMatches(order: Order, invoice: Invoice) {
  const payment = order.chainerPayment;
  if (
    !payment ||
    invoice.mode !== "test" ||
    invoice.livemode !== false ||
    invoice.settlement !== "direct" ||
    invoice.order_id !== order.id ||
    invoice.currency !== "USD" ||
    decimal(invoice.amount) !== BigInt(order.subtotalCents) * 10n ** 16n ||
    !/^inv_[a-zA-Z0-9]+$/.test(invoice.id) ||
    !Number.isSafeInteger(invoice.store?.id) ||
    invoice.store.id <= 0 ||
    (payment.invoiceId && payment.invoiceId !== invoice.id) ||
    (payment.storeId && payment.storeId !== invoice.store.id)
  )
    throw new OrderError(
      409,
      "Provider invoice does not match this test order.",
    );
}
export async function startChainerPayment(
  repo: Repository,
  id: string,
  eligible: (line: Line) => boolean,
  requestInvoice = chainerRequest,
  now = Date.now(),
  origin = "https://cloudvaultly.com",
) {
  let claimed: Order | undefined;
  for (let attempt = 0; attempt < 8; attempt++) {
    const { state, version } = await repo.read();
    const order = state.orders.find((o) => o.id === id);
    if (
      !order ||
      order.paymentIntent !== "chainerpay-test" ||
      order.manualPayment ||
      order.payment ||
      order.status !== "pending-payment" ||
      order.paymentStatus !== "unpaid"
    )
      throw new OrderError(409, "This order cannot start test checkout.");
    if (order.chainerPayment?.creation === "ready") return order;
    if (!order.chainerPayment) {
      if (Date.parse(order.expiresAt) <= now || !order.lines.every(eligible))
        throw new OrderError(
          409,
          "This order is no longer eligible for payment.",
        );
      const requestBody = JSON.stringify({
        amount: `${Math.floor(order.subtotalCents / 100)}.${String(order.subtotalCents % 100).padStart(2, "0")}`,
        currency: "USD",
        order_id: order.id,
        network: "bep20_usdt",
        expires_in: 30,
        redirect_url: `${origin}/orders/?order=${order.id}`,
        cancel_url: `${origin}/orders/?order=${order.id}`,
        notify_url: `${origin}/api/payments/chainerpay/webhook/`,
      });
      order.chainerPayment = {
        mode: "test",
        network: "bep20_usdt",
        recipient: "",
        creationTimestamp: Math.floor(now / 1000),
        requestBody,
        creation: "creating",
      };
      if (!(await repo.write(state, version))) continue;
    }
    // Exact signed POST replay is documented idempotent. Never re-sign a stale ambiguous creation.
    if (
      Math.abs(
        Math.floor(now / 1000) - order.chainerPayment.creationTimestamp,
      ) > 240
    )
      throw new OrderError(
        409,
        "Payment creation needs provider reconciliation; do not create another invoice.",
      );
    claimed = order;
    break;
  }
  if (!claimed?.chainerPayment)
    throw new OrderError(503, "Payment storage is busy; retry this order.");
  const invoice = await requestInvoice(
    "/api/v1/invoices",
    claimed.chainerPayment.requestBody,
    claimed.chainerPayment.creationTimestamp,
  );
  invoiceMatches(claimed, invoice);
  const quote = invoice.payment_options?.find(
    (o) => o.network === "bep20_usdt",
  );
  const expectedUrl = `https://chainerpay.com/pay/${invoice.id}`;
  if (
    invoice.checkout_url !== expectedUrl ||
    !quote ||
    decimal(quote.amount) <= 0n ||
    invoice.status === "unavailable"
  )
    throw new OrderError(409, "ChainerPay test invoice is not payable.");
  for (let attempt = 0; attempt < 8; attempt++) {
    const { state, version } = await repo.read();
    const order = state.orders.find((o) => o.id === id);
    if (!order?.chainerPayment)
      throw new OrderError(409, "Payment claim missing.");
    if (
      order.chainerPayment.invoiceId &&
      order.chainerPayment.invoiceId !== invoice.id
    )
      throw new OrderError(409, "Conflicting payment invoice.");
    if (order.chainerPayment.creation === "ready") return order;
    Object.assign(order.chainerPayment, {
      creation: "ready",
      invoiceId: invoice.id,
      storeId: invoice.store.id,
      checkoutUrl: expectedUrl,
      recipient: quote.address || "",
      expectedAmount: quote.amount,
      providerStatus: invoice.status,
    });
    if (await repo.write(state, version)) return order;
  }
  throw new OrderError(503, "Payment storage is busy; retry this order.");
}
/** Input must be independently fetched with the merchant API, never trusted webhook JSON. */
export async function reconcileChainerPayment(
  repo: Repository,
  invoice: Invoice,
  eventId: string,
  inventory: (line: Line) => number | null,
  now = Date.now(),
) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const { state, version } = await repo.read();
    const order = state.orders.find((o) => o.id === invoice.order_id);
    if (!order?.chainerPayment || order.chainerPayment.creation !== "ready")
      throw new OrderError(
        409,
        "Invoice creation is not reconciled yet; retry notification.",
      );
    invoiceMatches(order, invoice);
    const saved = order.chainerPayment,
      payment = invoice.payment;
    if (order.paymentStatus === "paid") {
      if (!payment || saved.reference !== payment.tx_hash)
        throw new OrderError(409, "Conflicting verified transaction.");
      return order;
    }
    if (!["paid", "overpaid"].includes(invoice.status)) return order;
    if (
      !payment ||
      payment.network !== saved.network ||
      (payment.token || payment.coin) !== "USDT" ||
      (payment.address || "").toLowerCase() !== saved.recipient.toLowerCase() ||
      !saved.expectedAmount ||
      decimal(payment.expected_amount) !== decimal(saved.expectedAmount) ||
      decimal(payment.amount_received) < decimal(saved.expectedAmount) ||
      !/^0x[0-9a-fA-F]{64}$/.test(payment.tx_hash) ||
      payment.confirmations < 15
    )
      throw new OrderError(409, "Full test payment has not been verified.");
    if (
      state.orders.some(
        (o) =>
          o.id !== order.id &&
          o.chainerPayment?.reference?.toLowerCase() ===
            payment.tx_hash.toLowerCase(),
      )
    )
      throw new OrderError(409, "Transaction already assigned.");
    if (order.status === "cancelled" || order.paymentStatus === "refunded")
      throw new OrderError(409, "Payment requires separate reconciliation.");
    for (const line of order.lines) {
      const remaining = remainingQuantity(
        state.orders.filter((o) => o.id !== order.id),
        line,
        inventory(line),
        now,
      );
      if (remaining !== null && remaining < line.quantity)
        throw new OrderError(409, "Payment requires stock reconciliation.");
    }
    order.paymentStatus = "paid";
    order.status = "confirmed";
    order.stockCommittedAt ||= new Date(now).toISOString();
    Object.assign(saved, {
      providerStatus: invoice.status,
      verifiedAt: new Date(now).toISOString(),
      reference: payment.tx_hash.toLowerCase(),
      receivedAmount: payment.amount_received,
      eventId,
    });
    // Test invoices never send real Payment Confirmed Telegram alerts or authorize fulfillment.
    if (await repo.write(state, version)) return order;
  }
  throw new OrderError(503, "Payment storage is busy; retry notification.");
}
