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
  const chainerGateway =
    current.paymentIntent === "chainerpay-test" ||
    current.paymentIntent === "chainerpay-live";
  const chainerTest = current.paymentIntent === "chainerpay-test";
  const historicalSandbox = current.payment?.mode === "sandbox" || chainerTest;
  const gatewayStatus = current.chainerPayment?.providerStatus;
  const gatewayPayable = !["expired", "unavailable", "underpaid"].includes(
    gatewayStatus || "",
  );
  const confirmed =
    current.status === "confirmed" && current.paymentStatus === "paid";
  async function payWithChainer() {
    setBusy(true);
    setFailure("");
    try {
      const response = await fetch(
        `/api/orders/${encodeURIComponent(current.id)}/payment/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        },
      );
      const data = await response.json();
      if (!response.ok || data.order?.id !== current.id)
        throw new Error(
          data.error || "Test checkout is temporarily unavailable.",
        );
      setCurrent(data.order);
      const url = data.order.chainerPayment?.checkoutUrl;
      if (
        typeof url !== "string" ||
        !/^https:\/\/chainerpay\.com\/pay\/inv_[a-zA-Z0-9]+$/.test(url)
      )
        throw new Error("Test checkout is not ready. Retry this order.");
      window.location.assign(url);
    } catch (error) {
      setFailure(
        error instanceof Error
          ? error.message
          : "Test checkout is unavailable.",
      );
    } finally {
      setBusy(false);
    }
  }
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
  useEffect(() => {
    if (
      !chainerGateway ||
      current.status !== "pending-payment" ||
      current.paymentStatus === "paid"
    )
      return;
    const update = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const timer = window.setInterval(update, 15000);
    window.addEventListener("focus", update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", update);
    };
    // The order ID is stable for this polling lifecycle; verified state comes from the server.
  }, [current.id, current.status, current.paymentStatus, chainerGateway]);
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
            ? chainerTest
              ? "Test order confirmed"
              : "Historical sandbox order confirmed"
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
            ? chainerTest
              ? "ChainerPay verified this test payment. No real funds were received; do not fulfill this test order."
              : "This is a historical sandbox record, not a live payment."
            : chainerGateway
              ? "ChainerPay has verified full payment for this order."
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
                ? chainerTest
                  ? "ChainerPay test payment verified"
                  : "Historical sandbox payment"
                : chainerGateway
                  ? "Payment verified by ChainerPay"
                  : "Payment verified by merchant"
              : current.paymentStatus === "failed"
                ? "Failed"
                : current.paymentStatus === "refunded"
                  ? "Refunded"
                  : "Unpaid"}
          </dd>
        </div>
        {current.chainerPayment?.providerStatus && (
          <div>
            <dt>Gateway status</dt>
            <dd>{current.chainerPayment.providerStatus}</dd>
          </div>
        )}
        {current.chainerPayment?.reference && (
          <div>
            <dt>Transaction reference</dt>
            <dd>{current.chainerPayment.reference}</dd>
          </div>
        )}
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
      {chainerGateway && current.status === "pending-payment" ? (
        <section
          className={styles.draft}
          aria-label={
            chainerTest ? "ChainerPay test checkout" : "ChainerPay checkout"
          }
        >
          <div>
            <h3>USDT BEP-20 {chainerTest ? "· Test mode" : ""}</h3>
            <p>
              {chainerTest
                ? "No real funds. ChainerPay confirms the test payment server-side; returning here does not confirm payment."
                : "Continue to secure hosted checkout. Returning here does not confirm payment; verification happens on the server."}
            </p>
            <button
              type="button"
              className="btn primary"
              disabled={busy || !gatewayPayable}
              onClick={payWithChainer}
            >
              Proceed to Payment — ChainerPay{" "}
              {chainerTest ? "test checkout" : "checkout"}
            </button>
            {!gatewayPayable && (
              <p role="status">
                {gatewayStatus === "underpaid"
                  ? "Payment is short of the invoice amount. Contact support for reconciliation; no order has been confirmed."
                  : "This payment invoice is unavailable or expired. Do not send funds or reuse its payment instructions."}
              </p>
            )}
          </div>
        </section>
      ) : quote && current.status === "pending-payment" ? (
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
