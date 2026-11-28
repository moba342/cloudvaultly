"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { MagnifyingGlass, ShoppingBag } from "@phosphor-icons/react";
import { Breadcrumb } from "@/components/commerce";
import { OrderReceipt, type Receipt } from "./order-receipt";
export function OrderTracking() {
  const params = useSearchParams();
  const initial = params.get("order") || "";
  const [order, setOrder] = useState<Receipt | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function lookup(id: string) {
    setOrder(null);
    const response = await fetch(`/api/orders/${encodeURIComponent(id)}/`, {
      cache: "no-store",
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error || "Order not found or access denied.");
    setOrder(data.order);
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
      {order && <OrderReceipt order={order} />}
    </div>
  );
}
