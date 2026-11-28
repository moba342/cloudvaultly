import { createHmac, randomUUID } from "node:crypto";
import {
  OrderError,
  safeEqual,
  type Order,
  type Repository,
  type SandboxPayment,
  type Line,
  remainingQuantity,
} from "../orders/core";
export const PAY_CURRENCY = "usdttrc20";
export type Gateway = {
  create(order: Order): Promise<unknown>;
  read(id: string): Promise<unknown>;
};
function sorted(value: unknown, depth = 0): unknown {
  if (depth > 32) throw new OrderError(400, "Invalid payment notification.");
  if (Array.isArray(value)) return value.map((item) => sorted(item, depth + 1));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [
          key,
          sorted((value as Record<string, unknown>)[key], depth + 1),
        ]),
    );
  return value;
}
export function verifyIpn(body: unknown, signature: string, secret: string) {
  if (!secret || !/^[a-f0-9]{128}$/i.test(signature)) return false;
  const expected = createHmac("sha512", secret)
    .update(JSON.stringify(sorted(body)))
    .digest("hex");
  return safeEqual(signature.toLowerCase(), expected);
}
export function units(value: unknown, decimals = 18) {
  if (typeof value !== "string" && typeof value !== "number")
    throw new OrderError(409, "Invalid provider amount.");
  const text = String(value);
  if (!/^\d+(?:\.\d+)?$/.test(text) || text.length > 60)
    throw new OrderError(409, "Invalid provider amount.");
  const [whole, fraction = ""] = text.split(".");
  if (fraction.length > decimals && /[1-9]/.test(fraction.slice(decimals)))
    throw new OrderError(409, "Invalid provider precision.");
  return (
    BigInt(whole) * 10n ** BigInt(decimals) +
    BigInt(fraction.slice(0, decimals).padEnd(decimals, "0"))
  );
}
export function providerData(data: unknown) {
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new OrderError(502, "Invalid NOWPayments response.");
  const body = data as Record<string, unknown>;
  const id = String(body.payment_id ?? "");
  if (
    !/^\d{1,30}$/.test(id) ||
    (typeof body.payment_id === "number" &&
      !Number.isSafeInteger(body.payment_id))
  )
    throw new OrderError(502, "Invalid payment reference.");
  if (
    typeof body.order_id !== "string" ||
    !/^CV-[A-F0-9]{24}$/.test(body.order_id) ||
    body.price_currency !== "usd" ||
    body.pay_currency !== PAY_CURRENCY ||
    typeof body.payment_status !== "string" ||
    ![
      "waiting",
      "confirming",
      "confirmed",
      "sending",
      "partially_paid",
      "finished",
      "failed",
      "expired",
      "refunded",
    ].includes(body.payment_status)
  )
    throw new OrderError(409, "Payment identity or currency mismatch.");
  const amount = String(body.pay_amount ?? "");
  if (
    units(amount) <= 0n ||
    typeof body.pay_address !== "string" ||
    !/^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(body.pay_address)
  )
    throw new OrderError(409, "Invalid TRC20 payment quote.");
  return {
    id,
    orderId: body.order_id,
    status: body.payment_status,
    price: units(body.price_amount, 2),
    amount,
    address: body.pay_address,
    actuallyPaid: units(body.actually_paid ?? 0),
  };
}
function match(order: Order, payment: ReturnType<typeof providerData>) {
  if (
    payment.orderId !== order.id ||
    payment.price !== BigInt(order.subtotalCents)
  )
    throw new OrderError(409, "Payment does not match the order total.");
  if (
    !order.payment ||
    order.payment.mode !== "sandbox" ||
    order.payment.provider !== "nowpayments"
  )
    throw new OrderError(409, "Payment request was not issued by this store.");
  if (order.payment.paymentId && order.payment.paymentId !== payment.id)
    throw new OrderError(409, "Payment reference mismatch.");
  if (
    order.payment.payAmount &&
    units(order.payment.payAmount) !== units(payment.amount)
  )
    throw new OrderError(409, "Payment quote mismatch.");
  if (order.payment.address && order.payment.address !== payment.address)
    throw new OrderError(409, "Payment address mismatch.");
}
async function update(
  repository: Repository,
  id: string,
  change: (order: Order, orders: Order[]) => void,
) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const { state, version } = await repository.read();
    const order = state.orders.find((order) => order.id === id);
    if (!order) throw new OrderError(404, "Order not found.");
    change(order, state.orders);
    if (await repository.write(state, version)) return order;
  }
  throw new OrderError(503, "Payment storage is busy. Retry the same request.");
}
/** Durable claim before a single provider POST. Ambiguous failures never create a second invoice. */
export async function createPayment(
  repository: Repository,
  gateway: Gateway,
  id: string,
  now = Date.now(),
  options: { retry?: boolean; inventory?: (line: Line) => number | null } = {},
) {
  let claimed: Order | undefined;
  const attemptId = randomUUID();
  for (let attempt = 0; attempt < 8; attempt++) {
    const { state, version } = await repository.read();
    const order = state.orders.find((order) => order.id === id);
    if (!order) throw new OrderError(404, "Order not found.");
    const canRetry =
      options.retry &&
      order.paymentStatus === "failed" &&
      order.payment?.verifiedAt &&
      ["failed", "expired"].includes(order.payment.providerStatus || "");
    if ((order.payment && !canRetry) || order.paymentStatus === "paid")
      return order;
    if (
      order.status !== "pending-payment" ||
      (!canRetry && Date.parse(order.expiresAt) <= now)
    )
      throw new OrderError(409, "This order is no longer payable.");
    if (canRetry) {
      if ((order.paymentHistory?.length || 0) >= 10)
        throw new OrderError(429, "Too many payment attempts for this order.");
      for (const line of order.lines) {
        const remaining = remainingQuantity(
          state.orders.filter((other) => other.id !== id),
          line,
          options.inventory?.(line) ?? null,
          now,
        );
        if (remaining !== null && remaining < line.quantity)
          throw new OrderError(
            409,
            "The requested quantity is no longer available.",
          );
      }
      order.paymentHistory = [...(order.paymentHistory || []), order.payment!];
      order.paymentStatus = "unpaid";
      order.expiresAt = new Date(now + 86400000).toISOString();
    }
    order.payment = {
      provider: "nowpayments",
      mode: "sandbox",
      creation: "creating",
      attempt: attemptId,
      payCurrency: PAY_CURRENCY,
    };
    if (await repository.write(state, version)) {
      claimed = order;
      break;
    }
  }
  if (!claimed)
    throw new OrderError(
      503,
      "Payment creation is busy. Retry the same order.",
    );
  try {
    const response = providerData(await gateway.create(claimed));
    match(claimed, response);
    return await update(repository, id, (order, orders) => {
      match(order, response);
      if (
        order.paymentHistory?.some(
          (payment) => payment.paymentId === response.id,
        )
      )
        throw new OrderError(409, "Payment reference already used.");
      if (
        orders.some(
          (other) =>
            other.id !== order.id &&
            (other.payment?.paymentId === response.id ||
              other.paymentHistory?.some(
                (payment) => payment.paymentId === response.id,
              )),
        )
      )
        throw new OrderError(409, "Payment reference already used.");
      // IPN can arrive before the create response. Do not overwrite verified state.
      if (!order.payment!.verifiedAt)
        order.payment = {
          ...order.payment!,
          creation: "ready",
          paymentId: response.id,
          payAmount: response.amount,
          address: response.address,
          providerStatus: response.status,
        };
    });
  } catch {
    await update(repository, id, (order) => {
      if (order.payment?.attempt === attemptId && !order.payment.paymentId)
        order.payment.creation = "uncertain";
    });
    throw new OrderError(
      503,
      "Payment creation requires provider reconciliation. The order is saved; no duplicate payment will be created.",
    );
  }
}
/** Fetch provider truth, then atomically apply it. Callback body alone never marks an order paid. */
export async function reconcilePayment(
  repository: Repository,
  gateway: Gateway,
  id: string,
  paymentId: string,
  notification?: unknown,
  now = Date.now(),
  inventory: (line: Line) => number | null = () => null,
) {
  const verified = providerData(await gateway.read(paymentId));
  if (verified.id !== paymentId || verified.orderId !== id)
    throw new OrderError(409, "Payment reference mismatch.");
  if (notification) {
    const event = providerData(notification);
    if (
      event.id !== verified.id ||
      event.orderId !== id ||
      event.price !== verified.price ||
      units(event.amount) !== units(verified.amount) ||
      event.address !== verified.address
    )
      throw new OrderError(
        409,
        "Notification does not match provider records.",
      );
  }
  return update(repository, id, (order, orders) => {
    const previous = order.paymentHistory?.find(
      (payment) => payment.paymentId === paymentId,
    );
    if (previous) {
      match({ ...order, payment: previous }, verified);
      if (!["failed", "expired"].includes(verified.status))
        throw new OrderError(
          409,
          "An earlier payment attempt requires reconciliation.",
        );
      return;
    }
    match(order, verified);
    if (
      orders.some(
        (other) =>
          other.id !== id &&
          (other.payment?.paymentId === paymentId ||
            other.paymentHistory?.some(
              (payment) => payment.paymentId === paymentId,
            )),
      )
    )
      throw new OrderError(409, "Payment reference already used.");
    if (
      order.status === "cancelled" &&
      order.paymentStatus !== "paid" &&
      !order.stockCommittedAt
    )
      throw new OrderError(
        409,
        "Order is cancelled; payment requires reconciliation.",
      );
    const payment: SandboxPayment = {
      ...order.payment!,
      creation: "ready",
      paymentId: verified.id,
      payAmount: verified.amount,
      address: verified.address,
      providerStatus: verified.status,
      verifiedAt: new Date(now).toISOString(),
      ...(notification ? { ipnVerifiedAt: new Date(now).toISOString() } : {}),
    };
    // Finished is the only success status. Partial/short payments never confirm.
    if (verified.status === "finished") {
      if (verified.actuallyPaid < units(verified.amount))
        throw new OrderError(409, "Payment is not fully paid.");
      if (order.paymentStatus === "refunded") return;
      if (!order.stockCommittedAt)
        for (const line of order.lines) {
          const remaining = remainingQuantity(
            orders.filter((other) => other.id !== order.id),
            line,
            inventory(line),
            now,
          );
          if (remaining !== null && remaining < line.quantity)
            throw new OrderError(
              409,
              "Late payment requires reconciliation; the reserved stock is no longer available.",
            );
        }
      order.payment = payment;
      order.paymentStatus = "paid";
      order.status = "confirmed";
      order.stockCommittedAt ||= new Date(now).toISOString();
    } else if (verified.status === "refunded") {
      order.payment = payment;
      order.paymentStatus = "refunded";
      order.status = "cancelled";
      // Previously committed stock is not automatically restocked after a refund.
    } else if (
      order.paymentStatus !== "paid" &&
      order.paymentStatus !== "refunded"
    ) {
      order.payment = payment;
      order.paymentStatus = ["failed", "expired"].includes(verified.status)
        ? "failed"
        : "unpaid";
    }
  });
}
