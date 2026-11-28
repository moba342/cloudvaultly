"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import contact from "@/data/contact.json";
import type { publicOrder } from "@/lib/orders/core";
import { formatUSD } from "@/lib/pricing";
import { productPath } from "@/lib/routes.mjs";
import styles from "@/components/checkout/checkout.module.css";
export type Receipt = ReturnType<typeof publicOrder>;
export function OrderReceipt({
  order,
  recoveryCode,
  onUpdate,
}: {
  order: Receipt;
  recoveryCode?: string;
  paymentAvailable?: boolean;
  onUpdate?: (order: Receipt) => void;
}) {
  const [current, setCurrent] = useState(order);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => setCurrent(order), [order]);
  useEffect(() => title.current?.focus({ preventScroll: true }), [order.id]);
  const quote = current.manualPayment;
  const historicalSandbox = current.payment?.mode === "sandbox";
  const confirmed =
    current.status === "confirmed" && current.paymentStatus === "paid";
  async function refresh() {
    setBusy(true);
    setFailure("");
    try {
      const response = await fetch(
        `/api/orders/${encodeURIComponent(current.id)}/`,
        { cache: "no-store" },
      );
      const data = await response.json();
      if (!response.ok || data.order?.id !== current.id)
        throw new Error("Order status is temporarily unavailable.");
      setCurrent(data.order);
      onUpdate?.(data.order);
    } catch {
      setFailure("Order status is temporarily unavailable.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      className={`${styles.panel} ${styles.confirmation}`}
      data-order-status={current.status}
      data-payment-status={current.paymentStatus}
      aria-labelledby="saved-order-title"
    >
      <h2 id="saved-order-title" ref={title} tabIndex={-1}>
        {confirmed
          ? historicalSandbox
            ? "Historical sandbox order confirmed"
            : "Order confirmed"
          : current.paymentStatus === "refunded"
            ? "Payment refunded"
            : current.status === "expired"
              ? "Order expired"
              : current.status === "cancelled"
                ? "Order cancelled"
                : "Order received"}
      </h2>
      <p>
        {confirmed
          ? historicalSandbox
            ? "This is a historical sandbox record, not a live payment."
            : "The merchant has recorded payment verification for this order."
          : "Your order was saved. Payment is pending verification."}
      </p>
      <dl className={styles.statusRows}>
        <div>
          <dt>Order reference</dt>
          <dd>{current.id}</dd>
        </div>
        <div>
          <dt>Order status</dt>
          <dd>
            {confirmed
              ? "Confirmed"
              : current.status === "pending-payment"
                ? "Pending payment"
                : current.status === "expired"
                  ? "Expired"
                  : "Cancelled"}
          </dd>
        </div>
        <div>
          <dt>Payment status</dt>
          <dd>
            {current.paymentStatus === "paid"
              ? historicalSandbox
                ? "Historical sandbox payment"
                : "Payment verified by merchant"
              : current.paymentStatus === "failed"
                ? "Failed"
                : current.paymentStatus === "refunded"
                  ? "Refunded"
                  : "Unpaid"}
          </dd>
        </div>
        <div>
          <dt>Catalog subtotal</dt>
          <dd>{formatUSD(current.subtotalCents)} USD</dd>
        </div>
        <div>
          <dt>Payment window ends</dt>
          <dd>{new Date(current.expiresAt).toLocaleString()}</dd>
        </div>
      </dl>
      <ul>
        {current.lines.map((line) => (
          <li key={`${line.slug}:${line.variation}`}>
            <Link href={productPath(line.slug)}>{line.productName}</Link> —{" "}
            {line.variationName} × {line.quantity}:{" "}
            {formatUSD(line.priceCents * line.quantity)}
          </li>
        ))}
      </ul>
      {quote && current.status === "pending-payment" ? (
        <section
          className={styles.draft}
          aria-label="Direct USDT payment instructions"
        >
          <div>
            <h3>
              Pay {quote.amount} {quote.token} · {quote.network}
            </h3>
            <label htmlFor="order-receiving-address">Receiving address</label>
            <input
              id="order-receiving-address"
              className={styles.walletAddress}
              aria-label="Order USDT receiving address"
              readOnly
              value={quote.address}
              autoComplete="off"
              spellCheck={false}
            />
            <p>
              Send exactly {quote.amount} USDT on {quote.network} only. Include
              your order reference when contacting support. This amount follows
              the merchant's approved USD-number-to-USDT pricing rule.
            </p>
            <p>
              Payment is checked manually. A transfer screenshot or transaction
              hash alone does not mark this order paid. Do not pay an expired or
              cancelled order.
            </p>
          </div>
        </section>
      ) : !confirmed ? (
        <p className={styles.note}>
          No active USDT invoice has been issued for this order. Only pay
          against saved, valid order instructions.
        </p>
      ) : null}
      <button
        type="button"
        className="btn secondary"
        onClick={refresh}
        disabled={busy}
      >
        {busy ? "Refreshing order…" : "Refresh order status"}
      </button>
      {failure && (
        <p role="alert" className={styles.error}>
          {failure}
        </p>
      )}
      {recoveryCode && (
        <div className={styles.draft}>
          <div>
            <h3>Save your private order access code</h3>
            <p>
              Use this code to recover tracking on another device. Keep it
              private.
            </p>
            <code style={{ overflowWrap: "anywhere" }}>{recoveryCode}</code>
          </div>
        </div>
      )}
      <p>
        <Link
          href={`/orders/?order=${encodeURIComponent(current.id)}`}
          className={styles.continue}
        >
          Track this order
        </Link>
      </p>
      <p>
        <a
          href={contact.telegram.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Telegram {contact.telegram.label}
        </a>{" "}
        ·{" "}
        <a
          href={contact.whatsapp.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp {contact.whatsapp.label}
        </a>
      </p>
    </section>
  );
}
