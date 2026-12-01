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
  const mode = process.env.CHAINERPAY_MODE;
  const live = mode === "live";
  const key = live
    ? process.env.CHAINERPAY_LIVE_PUBLIC_KEY || ""
    : process.env.CHAINERPAY_TEST_PUBLIC_KEY ||
      process.env.CHAINERPAY_PUBLIC_KEY ||
      "";
  const secret = live
    ? process.env.CHAINERPAY_LIVE_SECRET_KEY || ""
    : process.env.CHAINERPAY_TEST_SECRET_KEY ||
      process.env.CHAINERPAY_SECRET_KEY ||
      "";
  const merchantStoreId = Number(process.env.CHAINERPAY_MERCHANT_STORE_ID);
  const liveApproved =
    process.env.CHAINERPAY_LIVE_ENABLED === "true" &&
    !!process.env.CHAINERPAY_LIVE_APPROVAL_REFERENCE?.trim() &&
    Number.isSafeInteger(merchantStoreId) &&
    merchantStoreId > 0;
  if (
    !chainerRequested() ||
    (live
      ? !liveApproved ||
        !/^pk_(?!test_)[A-Za-z0-9]+$/.test(key) ||
        !/^sk_(?!test_)[A-Za-z0-9]+$/.test(secret) ||
        (process.env.ORDER_STORE_NAMESPACE || "production") !== "production"
      : mode !== "test" ||
        !/^pk_test_[A-Za-z0-9]+$/.test(key) ||
        !/^sk_test_[A-Za-z0-9]+$/.test(secret) ||
        process.env.ORDER_STORE_NAMESPACE !== "sandbox/chainerpay")
  )
    throw new OrderError(
      503,
      "ChainerPay checkout is not configured or approved for this environment.",
    );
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
  if (!validOrigin || (live && origin !== "https://cloudvaultly.com"))
    throw new OrderError(503, "Invalid ChainerPay callback origin.");
  return {
    key,
    secret,
    origin,
    mode: live ? ("live" as const) : ("test" as const),
    merchantStoreId: live ? merchantStoreId : undefined,
  };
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
  expires_at?: string;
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
    simulated?: boolean;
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
    if (
      !response.ok ||
      !result.data ||
      (result.error && result.error.code !== "merchant_plan_inactive")
    )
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
    order.paymentIntent !== `chainerpay-${payment.mode}` ||
    payment.network !== "bep20_usdt" ||
    invoice.mode !== (payment.mode === "live" ? "mainnet" : "test") ||
    invoice.livemode !== (payment.mode === "live") ||
    (payment.mode === "live" && invoice.payment?.simulated === true) ||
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
  mode: "test" | "live" = "test",
  merchantStoreId?: number,
) {
  let claimed: Order | undefined;
  for (let attempt = 0; attempt < 8; attempt++) {
    const { state, version } = await repo.read();
    const order = state.orders.find((o) => o.id === id);
    if (
      !order ||
      order.paymentIntent !== `chainerpay-${mode}` ||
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
        mode,
        storeId: merchantStoreId,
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
  return attachChainerInvoice(repo, id, invoice, now);
}

/** Recover a known invoice after an ambiguous creation; never creates another payment. */
export async function attachChainerInvoice(
  repo: Repository,
  id: string,
  invoice: Invoice,
  now = Date.now(),
) {
  const { state: initial } = await repo.read();
  const claimed = initial.orders.find((order) => order.id === id);
  if (!claimed?.chainerPayment)
    throw new OrderError(409, "Payment claim missing.");
  invoiceMatches(claimed, invoice);
  const quote = invoice.payment_options?.find(
    (o) => o.network === "bep20_usdt",
  );
  const expectedUrl = `https://chainerpay.com/pay/${invoice.id}`;
  if (
    invoice.checkout_url !== expectedUrl ||
    (invoice.status !== "unavailable" &&
      (!quote ||
        decimal(quote.amount) <= 0n ||
        (claimed.chainerPayment.mode === "live" &&
          !/^0x[0-9a-fA-F]{40}$/.test(quote.address || ""))))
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
      recipient: quote?.address || "",
      expectedAmount: quote?.amount,
      providerStatus: invoice.status,
    });
    if (invoice.expires_at && Number.isFinite(Date.parse(invoice.expires_at)))
      order.expiresAt = invoice.expires_at;
    if (invoice.status === "unavailable") {
      order.chainerPayment.reservationReleasedAt = new Date(now).toISOString();
      order.paymentStatus = "failed";
      order.expiresAt = new Date(now).toISOString();
    }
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
      if (!payment || saved.reference !== payment.tx_hash?.toLowerCase())
        throw new OrderError(409, "Conflicting verified transaction.");
      return order;
    }
    saved.checkedAt = now;
    saved.syncLeaseUntil = 0;
    if (!["paid", "overpaid"].includes(invoice.status)) {
      if (
        ![
          "pending",
          "confirming",
          "underpaid",
          "expired",
          "unavailable",
        ].includes(invoice.status)
      )
        throw new OrderError(409, "Unknown provider invoice status.");
      saved.providerStatus = invoice.status;
      saved.verifiedAt = new Date(now).toISOString();
      saved.eventId = eventId;
      if (["expired", "unavailable"].includes(invoice.status)) {
        order.paymentStatus = "failed";
        // A provider-expired invoice with any observed payment still needs reconciliation.
        if (!payment) {
          saved.reservationReleasedAt = new Date(now).toISOString();
          order.expiresAt = new Date(
            Math.min(Date.parse(order.expiresAt), now),
          ).toISOString();
        }
      }
      if (await repo.write(state, version)) return order;
      continue;
    }
    const simulatedReference =
      invoice.mode === "test" &&
      invoice.livemode === false &&
      payment?.simulated === true &&
      /^test_[a-f0-9]{32,128}$/.test(payment.tx_hash);

    if (
      !payment ||
      payment.network !== saved.network ||
      (payment.token || payment.coin) !== "USDT" ||
      (payment.address || "").toLowerCase() !== saved.recipient.toLowerCase() ||
      (saved.mode === "live" &&
        !/^0x[0-9a-fA-F]{40}$/.test(payment.address || "")) ||
      !saved.expectedAmount ||
      decimal(payment.expected_amount) !== decimal(saved.expectedAmount) ||
      decimal(payment.amount_received) < decimal(saved.expectedAmount) ||
      (!/^0x[0-9a-fA-F]{64}$/.test(payment.tx_hash) && !simulatedReference) ||
      !Number.isSafeInteger(payment.confirmations) ||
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
    delete saved.reservationReleasedAt;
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
    if (saved.mode === "live") {
      order.paidNotification = {
        amount: payment.amount_received,
        currency: "USDT",
        reference: payment.tx_hash.toLowerCase(),
        attempts: 0,
        nextAttemptAt: now,
      };
    }
    // Test invoices never send real Payment Confirmed Telegram alerts or authorize fulfillment.
    if (await repo.write(state, version)) return order;
  }
  throw new OrderError(503, "Payment storage is busy; retry notification.");
}

/** Throttled independent lookup, used by private tracking and the reconciliation worker. */
export async function syncChainerPayment(
  repo: Repository,
  id: string,
  inventory: (line: Line) => number | null,
  requestInvoice = chainerRequest,
  now = Date.now(),
) {
  let claimed: Order | undefined;
  for (let attempt = 0; attempt < 8; attempt++) {
    const { state, version } = await repo.read();
    const order = state.orders.find((o) => o.id === id);
    const payment = order?.chainerPayment;
    if (
      !order ||
      !payment?.invoiceId ||
      payment.creation !== "ready" ||
      order.paymentStatus === "paid" ||
      payment.reservationReleasedAt ||
      now - (payment.checkedAt || 0) < 15000 ||
      (payment.syncLeaseUntil || 0) > now
    )
      return order;
    payment.syncLeaseUntil = now + 30000;
    if (await repo.write(state, version)) {
      claimed = order;
      break;
    }
  }
  if (!claimed?.chainerPayment?.invoiceId)
    throw new OrderError(503, "Payment reconciliation is busy.");
  const invoice = await requestInvoice(
    `/api/v1/invoices/${claimed.chainerPayment.invoiceId}`,
  );
  if (
    invoice.id !== claimed.chainerPayment.invoiceId ||
    invoice.order_id !== claimed.id
  )
    throw new OrderError(409, "Retrieved invoice does not match this order.");
  return reconcileChainerPayment(
    repo,
    invoice,
    "server-lookup",
    inventory,
    now,
  );
}
