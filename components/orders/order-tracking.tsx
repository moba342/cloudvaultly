"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { MagnifyingGlass, ShoppingBag } from "@phosphor-icons/react";
import { Breadcrumb } from "@/components/commerce";
import styles from "./orders.module.css";
import { OrderReceipt, type Receipt } from "./order-receipt";
export function OrderTracking() {
  const params = useSearchParams();
  const initial = params.get("order") || "";
  const [recent, setRecent] = useState<Receipt[]>([]);
  const [recentError, setRecentError] = useState("");
  const [paymentAvailable, setPaymentAvailable] = useState(false);
  const [order, setOrder] = useState<Receipt | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/orders/", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok)
          throw new Error("Your saved orders could not be loaded.");
        const data = await response.json();
        if (!Array.isArray(data.orders))
          throw new Error("Your saved orders could not be loaded.");
        setRecent(data.orders);
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setRecentError(
            error instanceof Error
              ? error.message
              : "Order service is unavailable.",
          );
      });
    return () => controller.abort();
  }, []);
  async function lookup(id: string) {
    setOrder(null);
    const response = await fetch(`/api/orders/${encodeURIComponent(id)}/`, {
      cache: "no-store",
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error || "Order not found or access denied.");
    setOrder(data.order);
    setPaymentAvailable(data.paymentAvailable === true);
  }
  useEffect(() => {
    if (/^CV-[A-F0-9]{24}$/.test(initial))
      lookup(initial).catch(() =>
        setMessage("Use your private access code to open this order."),
      );
  }, [initial]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setOrder(null);
    const data = new FormData(event.currentTarget);
    const id = String(data.get("reference") || "")
      .trim()
      .toUpperCase();
    const code = String(data.get("code") || "").trim();
    try {
      if (code) {
        const response = await fetch("/api/orders/access/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, code }),
        });
        if (!response.ok) throw new Error("Order not found or access denied.");
      }
      await lookup(id);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Tracking is temporarily unavailable.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="wrap page-body">
      <Breadcrumb items={[{ label: "Order tracking" }]} />
      <div className="page-heading">
        <p className="eyebrow">YOUR SERVICE JOURNEY</p>
        <h1>Track your order.</h1>
        <p>
          Use your order reference and private access code to view its current
          status.
        </p>
      </div>
      <div className="tracking-panel form-panel">
        <span className="tracking-icon">
          <ShoppingBag size={30} />
        </span>
        <h2>Find your order</h2>
        <p>
          Guest checkout requires no account. This browser remembers secure
          access to your recent orders.
        </p>
        <form onSubmit={submit}>
          <label>
            Order reference
            <input
              name="reference"
              required
              pattern="CV-[A-Fa-f0-9]{24}"
              defaultValue={initial}
              autoComplete="off"
            />
          </label>
          <label>
            Private order access code
            <input
              name="code"
              type="password"
              autoComplete="off"
              maxLength={43}
            />
          </label>
          <button className="btn primary full" type="submit" disabled={busy}>
            <MagnifyingGlass size={16} />
            {busy ? "Checking order…" : "Check order status"}
          </button>
        </form>
        {message && (
          <p role="alert" className="notice-panel">
            {message}
          </p>
        )}
        <Link prefetch={false} className="text-link" href="/contact/">
          Get help with an order
        </Link>
      </div>
      <section
        className="tracking-panel form-panel"
        aria-labelledby="private-orders-title"
      >
        <h2 id="private-orders-title">Your private orders</h2>
        <p>
          Recent orders accessible from this browser. Use your private access
          code above to recover an order on another device.
        </p>
        {recentError ? (
          <p role="status">{recentError}</p>
        ) : recent.length ? (
          <ul className={styles.recentOrders}>
            {recent.map((item) => (
              <li key={item.id}>
                <Link href={`/orders/?order=${encodeURIComponent(item.id)}`}>
                  {item.id}
                </Link>{" "}
                —{" "}
                {item.status === "pending-payment"
                  ? "Pending payment"
                  : item.status === "confirmed"
                    ? item.paymentIntent === "chainerpay-test"
                      ? "Test order confirmed"
                      : "Order confirmed"
                    : item.status === "expired"
                      ? "Expired"
                      : "Cancelled"}{" "}
                ·{" "}
                {item.paymentStatus === "paid"
                  ? item.paymentIntent === "chainerpay-test"
                    ? "ChainerPay test payment verified"
                    : item.payment?.mode === "sandbox"
                      ? "Historical sandbox payment"
                      : item.paymentIntent === "chainerpay-live"
                        ? "Payment verified by ChainerPay"
                        : "Payment verified by merchant"
                  : item.paymentStatus === "failed"
                    ? "Payment failed"
                    : item.paymentStatus === "refunded"
                      ? "Refunded"
                      : "Unpaid"}
              </li>
            ))}
          </ul>
        ) : (
          <p>No saved orders are accessible in this browser.</p>
        )}
      </section>
      {order && (
        <OrderReceipt
          order={order}
          paymentAvailable={paymentAvailable}
          onUpdate={(updated) => {
            setOrder(updated);
            setRecent((previous) =>
              previous.map((item) => (item.id === updated.id ? updated : item)),
            );
          }}
        />
      )}
    </div>
  );
}
