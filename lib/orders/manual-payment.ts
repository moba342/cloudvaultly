import {
  OrderError,
  remainingQuantity,
  type Repository,
  type Line,
} from "./core";
export type ReceiptEvidence = {
  networkId: string;
  transactionId: string;
  recipient: string;
  amount: string;
  attestedReceived: boolean;
};
function micros(value: string) {
  if (!/^\d+(?:\.\d{1,6})?$/.test(value) || value.length > 50)
    throw new OrderError(400, "Invalid USDT amount.");
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole) * 1000000n + BigInt(fraction.padEnd(6, "0"));
}
/** Merchant-only storage operation. Records human review; never claims API/on-chain verification. */
export async function recordManualPayment(
  repository: Repository,
  id: string,
  evidence: ReceiptEvidence,
  inventory: (line: Line) => number | null,
  now = Date.now(),
) {
  if (!evidence.attestedReceived)
    throw new OrderError(
      400,
      "Independently verify the actual wallet receipt before recording payment.",
    );
  if (
    !/^CV-[A-F0-9]{24}$/.test(id) ||
    !(
      (evidence.networkId === "bep20" &&
        /^0x[0-9a-fA-F]{64}$/.test(evidence.transactionId)) ||
      (evidence.networkId === "trc20" &&
        /^[0-9a-fA-F]{64}$/.test(evidence.transactionId))
    )
  )
    throw new OrderError(400, "Invalid network or transaction reference.");
  const transactionId = evidence.transactionId.toLowerCase();
  for (let attempt = 0; attempt < 8; attempt++) {
    const { state, version } = await repository.read();
    const order = state.orders.find((order) => order.id === id);
    if (!order?.manualPayment)
      throw new OrderError(404, "Direct-payment order not found.");
    const quote = order.manualPayment;
    const recipientMatches =
      evidence.networkId === "bep20"
        ? evidence.recipient.toLowerCase() === quote.address.toLowerCase()
        : evidence.recipient === quote.address;
    if (
      quote.token !== "USDT" ||
      evidence.networkId !== quote.networkId ||
      !recipientMatches ||
      micros(evidence.amount) < micros(quote.amount)
    )
      throw new OrderError(
        409,
        "The reviewed payment does not match the saved invoice.",
      );
    if (
      state.orders.some(
        (other) =>
          other.id !== id &&
          other.manualVerification?.networkId === evidence.networkId &&
          other.manualVerification.transactionId === transactionId,
      )
    )
      throw new OrderError(
        409,
        "This transaction is already assigned to another order.",
      );
    if (order.paymentStatus === "paid") {
      if (
        order.manualVerification?.transactionId === transactionId &&
        order.manualVerification.networkId === evidence.networkId
      )
        return order;
      throw new OrderError(
        409,
        "This order already has a different verified payment.",
      );
    }
    if (order.status === "cancelled" || order.paymentStatus === "refunded")
      throw new OrderError(
        409,
        "Cancelled or refunded orders require separate reconciliation.",
      );
    for (const line of order.lines) {
      const available = remainingQuantity(
        state.orders.filter((other) => other.id !== id),
        line,
        inventory(line),
        now,
      );
      if (available !== null && available < line.quantity)
        throw new OrderError(
          409,
          "Stock is no longer available; reconcile the received funds separately.",
        );
    }
    order.manualVerification = {
      networkId: evidence.networkId,
      transactionId,
      recipient: evidence.recipient,
      amount: evidence.amount,
      source: "merchant-manual-review",
      verifiedAt: new Date(now).toISOString(),
    };
    // Persist the event with Paid and stock in the same ETag transaction.
    order.paidNotification = {
      amount: evidence.amount,
      currency: "USDT",
      reference: transactionId,
      attempts: 0,
      nextAttemptAt: now,
    };
    order.paymentStatus = "paid";
    order.status = "confirmed";
    order.stockCommittedAt ||= new Date(now).toISOString();
    if (await repository.write(state, version)) return order;
  }
  throw new OrderError(
    503,
    "Order storage is busy. Retry the same verification.",
  );
}
