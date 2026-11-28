"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import contact from "@/data/contact.json";
import type { publicOrder } from "@/lib/orders/core";
import { formatUSD } from "@/lib/pricing";
import { productPath } from "@/lib/routes.mjs";
import styles from "@/components/checkout/checkout.module.css";
export type Receipt = ReturnType<typeof publicOrder>;
export function OrderReceipt({
  order,
  recoveryCode,
}: {
  order: Receipt;
  recoveryCode?: string;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, [order.id]);
  return (
    <section
      className={`${styles.panel} ${styles.confirmation}`}
      data-order-status={order.status}
      data-payment-status="unpaid"
      aria-labelledby="saved-order-title"
    >
      <h2 id="saved-order-title" ref={title} tabIndex={-1}>
        {order.status === "pending-payment"
          ? "Order received"
          : order.status === "expired"
            ? "Order expired"
            : "Order cancelled"}
      </h2>
      <p>Your order was saved. Payment has not been received or verified.</p>
      <dl className={styles.statusRows}>
        <div>
          <dt>Order reference</dt>
          <dd>{order.id}</dd>
        </div>
        <div>
          <dt>Order status</dt>
          <dd>
            {order.status === "pending-payment"
              ? "Pending payment"
              : order.status === "expired"
                ? "Expired — not paid"
                : "Cancelled"}
          </dd>
        </div>
        <div>
          <dt>Payment status</dt>
          <dd>Unpaid</dd>
        </div>
        <div>
          <dt>Catalog subtotal</dt>
          <dd>{formatUSD(order.subtotalCents)} USD</dd>
        </div>
        <div>
          <dt>Payment window ends</dt>
          <dd>{new Date(order.expiresAt).toLocaleString()}</dd>
        </div>
      </dl>
      <ul>
        {order.lines.map((line) => (
          <li key={`${line.slug}:${line.variation}`}>
            <Link href={productPath(line.slug)}>{line.productName}</Link> —{" "}
            {line.variationName} × {line.quantity}:{" "}
            {formatUSD(line.priceCents * line.quantity)}
          </li>
        ))}
      </ul>
      <p className={styles.note}>
        No active USDT invoice has been issued. Do not send funds until the
        token contract and exact USDT payment amount are confirmed. A wallet
        transfer or screenshot does not confirm payment. Unpaid orders expire
        after 24 hours; provider usage and applicable taxes or fees are not
        included in the catalog subtotal.
      </p>
      {recoveryCode && (
        <div className={styles.draft}>
          <div>
            <h3>Save your private order access code</h3>
            <p>
              This code lets you recover tracking on another device. Keep it
              private.
            </p>
            <code style={{ overflowWrap: "anywhere" }}>{recoveryCode}</code>
          </div>
        </div>
      )}
      <p>
        <Link
          href={`/orders/?order=${encodeURIComponent(order.id)}`}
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
