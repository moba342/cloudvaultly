"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { configuredWallets } from "@/lib/direct-payments.mjs";
import { checkoutSelection } from "@/lib/checkout-selection.mjs";
import contact from "@/data/contact.json";
import {
  OrderReceipt,
  type Receipt as OrderReceiptData,
} from "@/components/orders/order-receipt";
import { useOrdering } from "@/components/orders/use-ordering";
import { TelegramLogo } from "@phosphor-icons/react";
import { useRef, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  DownloadSimple,
  LockKey,
  Minus,
  Plus,
  ShoppingBag,
  Receipt,
  User,
  Wallet,
} from "@phosphor-icons/react";
import { products, providerFor } from "@/lib/catalog";
import { formatUSD, linePrice, requestPricing } from "@/lib/pricing";
import { productPath } from "@/lib/routes.mjs";
import {
  createCheckoutDraft,
  checkoutDraftText,
  validateCheckoutDetails,
  type CheckoutDraft,
  type CheckoutErrors,
} from "@/lib/checkout.mjs";
import { useStore } from "@/components/store";
import { ProviderIcon } from "@/components/shell";
import { Breadcrumb } from "@/components/commerce";
import { PaymentMethod } from "@/components/payment-method";
import { SellerCheckout } from "./seller-checkout";
import styles from "./checkout.module.css";

export function Checkout() {
  const ordering = useOrdering();
  if (!ordering.loaded)
    return (
      <div className="wrap page-body">
        <h1>Checkout</h1>
        <p role="status">Loading checkout…</p>
        <noscript>
          Enable JavaScript to review your cart and prepare a local request.
        </noscript>
      </div>
    );
  return ordering.paymentMode.startsWith("chainerpay-") ? (
    <GatewayCheckout />
  ) : (
    <SellerCheckout />
  );
}
function GatewayCheckout() {
  const {
    lines: cartLines,
    ready,
    quantity: cartQuantity,
    consume,
  } = useStore();
  const query = useSearchParams();
  const router = useRouter();
  const selection = checkoutSelection(query.toString(), cartLines, products);
  const lines = selection.lines;
  const quantity = (slug: string, variation: string, value: number) => {
    if (selection.mode === "cart") return cartQuantity(slug, variation, value);
    const next = new URLSearchParams(query.toString());
    next.set("quantity", String(Math.max(1, Math.min(99, value))));
    router.replace(`/checkout/?${next}`, { scroll: false });
  };
  const ordering = useOrdering(
    lines.map((line) => `${line.slug}:${line.variation}`).join(","),
  );
  const gatewayMode = ordering.paymentMode.startsWith("chainerpay-");
  const gatewayTest = ordering.paymentMode === "chainerpay-test";
  const [paymentNetwork, setPaymentNetwork] = useState(
    configuredWallets()[0]?.id || "",
  );
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{
    order: OrderReceiptData;
    recoveryCode: string;
    paymentAvailable?: boolean;
  } | null>(null);
  const submissionKey = useRef<string | null>(null);
  const submissionFingerprint = useRef("");
  const eligibleSelection =
    ordering.ready &&
    lines.length > 0 &&
    lines.every((line) =>
      ordering.eligible.includes(`${line.slug}:${line.variation}`),
    );
  const canSubmit =
    eligibleSelection &&
    lines.every(
      (line) =>
        line.quantity <=
        (ordering.inventory[`${line.slug}:${line.variation}`]?.quantity ?? 99),
    );
  const reduced = useReducedMotion();
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [draft, setDraft] = useState<CheckoutDraft | null>(null);
  const [failure, setFailure] = useState("");
  const confirmation = useRef<HTMLElement>(null);
  const pricing = requestPricing(lines);
  const total = pricing.quoteRequired
    ? pricing.subtotalCents
      ? `${formatUSD(pricing.subtotalCents)} + quote`
      : "Quote required"
    : formatUSD(pricing.subtotalCents);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFailure("");
    if (eligibleSelection && !canSubmit) {
      setFailure("Reduce the quantity to match available stock.");
      return;
    }
    const form = event.currentTarget;
    const data = new FormData(form);
    const input = Object.fromEntries(
      ["name", "email", "company", "requirements"].map((key) => [
        key,
        String(data.get(key) || ""),
      ]),
    );
    const result = validateCheckoutDetails(input);
    if (canSubmit) {
      if (!input.name.trim())
        result.errors.name = "Full name: enter your name.";
      if (!input.email.trim())
        result.errors.email = "Email address: enter your email.";
    }
    setErrors(result.errors);
    const first = Object.keys(result.errors)[0];
    if (first) {
      form
        .querySelector<HTMLInputElement | HTMLTextAreaElement>(
          `[name="${first}"]`,
        )
        ?.focus();
      return;
    }
    if (canSubmit) {
      setSubmitting(true);
      const fingerprint = JSON.stringify({
        customer: input,
        lines,
        paymentNetwork,
      });
      if (submissionFingerprint.current !== fingerprint) {
        submissionKey.current = crypto.randomUUID();
        submissionFingerprint.current = fingerprint;
      }
      try {
        const response = await fetch("/api/orders/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Idempotency-Key": submissionKey.current!,
          },
          body: fingerprint,
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(
            data.error || "Your order could not be saved. Please retry.",
          );
        if (
          !/^CV-[A-F0-9]{24}$/.test(data.order?.id || "") ||
          !["unpaid", "paid", "failed", "refunded"].includes(
            data.order.paymentStatus,
          )
        )
          throw new Error(
            "An order receipt could not be verified. Please retry with the same details.",
          );
        setReceipt(data);
        if (selection.mode === "cart") consume(lines);
        window.scrollTo({ top: 0, behavior: "instant" });
      } catch (error) {
        ordering.refresh();
        setFailure(
          error instanceof Error
            ? error.message
            : "Your order could not be saved. Your cart is unchanged.",
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }
    try {
      const document = createCheckoutDraft(input, lines, products);
      const url = URL.createObjectURL(
        new Blob([checkoutDraftText(document)], {
          type: "text/plain;charset=utf-8",
        }),
      );
      const anchor = window.document.createElement("a");
      anchor.href = url;
      anchor.download = "cloudvaultly-quote-request.txt";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDraft(document);
      requestAnimationFrame(() =>
        confirmation.current?.focus({ preventScroll: true }),
      );
    } catch {
      setFailure("Your request file could not be prepared. Please try again.");
    }
  }
  return (
    <div className={`wrap page-body ${styles.page}`}>
      <Breadcrumb
        items={[{ label: "Cart", href: "/cart/" }, { label: "Checkout" }]}
      />
      <motion.header
        className={styles.heading}
        initial={false}
        animate={reduced ? {} : { opacity: [0.8, 1], y: [6, 0] }}
        transition={{ duration: 0.25 }}
      >
        <div>
          <p className="eyebrow">YOUR SELECTED CONFIGURATIONS</p>
          <h1>Checkout</h1>
          <p>
            Review your products, quantities and listed pricing before payment.
          </p>
        </div>
        <Link href="/cart/" prefetch={false} className={styles.back}>
          <ArrowLeft size={16} aria-hidden="true" /> Edit your cart
        </Link>
      </motion.header>
      <ol className={styles.steps} aria-label="Checkout progress">
        <li aria-current="step">
          <span>01</span>Order details
        </li>
        <li>
          <span>02</span>Payment
        </li>
        <li>
          <span>03</span>Confirmation
        </li>
      </ol>
      {receipt ? (
        <OrderReceipt
          order={receipt.order}
          recoveryCode={receipt.recoveryCode}
          paymentAvailable={receipt.paymentAvailable}
        />
      ) : !ready ? (
        <p role="status" className={styles.loading}>
          Loading your selected configurations…
        </p>
      ) : !lines.length ? (
        <section className={styles.empty}>
          <ShoppingBag size={36} aria-hidden="true" />
          <h2>Your checkout starts with a product</h2>
          <p>
            {selection.error ||
              "Select a configuration to see its pricing and checkout details here."}
          </p>
          <Link
            href="/cloud-service-pricing/"
            prefetch={false}
            className="btn primary"
          >
            Browse products <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>
      ) : (
        <div className={styles.layout}>
          <aside
            data-sticky={lines.length <= 2}
            className={styles.summary}
            aria-labelledby="checkout-summary-title"
          >
            <div className={styles.summaryHeader}>
              <div>
                <p className="eyebrow">YOUR CONFIGURATION</p>
                <h2 id="checkout-summary-title">Order summary</h2>
              </div>
              <span>
                {lines.reduce((sum, line) => sum + line.quantity, 0)} items
              </span>
            </div>
            <div className={styles.lines}>
              {lines.map((line) => {
                const product = products.find((p) => p.slug === line.slug)!;
                const variation = product.variations.find(
                  (v) => v.id === line.variation,
                )!;
                const price = linePrice(line);
                return (
                  <article
                    className={styles.line}
                    key={`${line.slug}:${line.variation}`}
                    data-checkout-line={`${line.slug}:${line.variation}`}
                  >
                    <div className={styles.productRow}>
                      {product.image && (
                        <img
                          src={product.image
                            .replace("/products/", "/products/studio/")
                            .replace(".webp", "-320.webp")}
                          width={96}
                          height={64}
                          alt=""
                          decoding="async"
                        />
                      )}
                      <div>
                        <span className={styles.provider}>
                          <ProviderIcon id={product.provider} />
                          {providerFor(product.provider).name}
                        </span>
                        <h3>
                          <Link
                            href={productPath(product.slug)}
                            prefetch={false}
                          >
                            {product.name}
                          </Link>
                        </h3>
                      </div>
                    </div>
                    <p className={styles.variation}>{variation.name}</p>
                    <div className={styles.lineBottom}>
                      <div
                        className={styles.quantity}
                        role="group"
                        aria-label={`${product.name} — ${variation.name} quantity`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            quantity(
                              line.slug,
                              line.variation,
                              line.quantity - 1,
                            )
                          }
                          disabled={submitting || line.quantity <= 1}
                          aria-label={`Decrease ${product.name} checkout quantity`}
                        >
                          <Minus size={14} aria-hidden="true" />
                        </button>
                        <span aria-label={`Quantity ${line.quantity}`}>
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            quantity(
                              line.slug,
                              line.variation,
                              line.quantity + 1,
                            )
                          }
                          disabled={submitting || line.quantity >= 99}
                          aria-label={`Increase ${product.name} checkout quantity`}
                        >
                          <Plus size={14} aria-hidden="true" />
                        </button>
                      </div>
                      <div className={styles.linePrice}>
                        <strong>
                          {price === undefined
                            ? "Quote required"
                            : formatUSD(price * line.quantity)}
                        </strong>
                        <small>
                          {price === undefined
                            ? "Scope-based"
                            : `${formatUSD(price)} × ${line.quantity}`}
                        </small>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <dl className={styles.totals}>
              <div>
                <dt>Configurations</dt>
                <dd>{lines.length}</dd>
              </div>
              <div>
                <dt>Tax &amp; service fees</dt>
                <dd>Not calculated</dd>
              </div>
              <div>
                <dt>Provider usage</dt>
                <dd>Billed separately</dd>
              </div>
            </dl>
            <div
              className={`summary-price ${styles.total}`}
              aria-live="polite"
              aria-atomic="true"
            >
              <span>
                Listed subtotal <small>USD</small>
              </span>
              <strong data-testid="checkout-subtotal">{total}</strong>
            </div>
            <p className={styles.note}>
              This is the catalog subtotal, not an invoice. No USD-to-USDT quote
              has been issued.
            </p>
            <button
              type="submit"
              form="checkout-form"
              className={`btn secondary ${styles.placeOrder}`}
              disabled={!canSubmit || submitting}
              aria-describedby="place-order-note"
            >
              <LockKey size={17} aria-hidden="true" />
              Place order
            </button>
            <p className={styles.note} id="place-order-note">
              {eligibleSelection && !canSubmit
                ? "Reduce the quantity to match available stock."
                : canSubmit
                  ? "Submit your order as pending payment. No account or online payment is required to submit."
                  : "Direct ordering is not available for these selections. You can save a local draft; no order will be submitted."}
            </p>
            <Link
              href="/cloud-service-pricing/"
              prefetch={false}
              className={styles.continue}
            >
              Continue shopping <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </aside>
          <form
            id="checkout-form"
            className={styles.form}
            onSubmit={submit}
            noValidate
            aria-busy={submitting}
          >
            <section
              className={styles.panel}
              aria-labelledby="customer-details-title"
            >
              <div className={styles.sectionTitle}>
                <User size={22} aria-hidden="true" />
                <div>
                  <h2 id="customer-details-title">Your details</h2>
                  <p>
                    {eligibleSelection
                      ? "Guest checkout — your name and email are required. No registration needed."
                      : "Optional for a local request draft."}
                  </p>
                </div>
                <span>01</span>
              </div>
              <div className={styles.fields}>
                {(
                  [
                    {
                      name: "name",
                      label: "Full name",
                      autoComplete: "name",
                      type: "text",
                      max: 100,
                    },
                    {
                      name: "email",
                      label: "Email address",
                      autoComplete: "email",
                      type: "email",
                      max: 254,
                    },
                    {
                      name: "company",
                      label: "Company",
                      autoComplete: "organization",
                      type: "text",
                      max: 200,
                    },
                  ] as const
                ).map((field) => (
                  <div
                    key={field.name}
                    className={
                      field.name === "company" ? styles.wide : undefined
                    }
                  >
                    <label htmlFor={`checkout-${field.name}`}>
                      {field.label}{" "}
                      <span>
                        {eligibleSelection && field.name !== "company"
                          ? "(required)"
                          : "(optional)"}
                      </span>
                    </label>
                    <input
                      id={`checkout-${field.name}`}
                      name={field.name}
                      type={field.type}
                      required={eligibleSelection && field.name !== "company"}
                      autoComplete={field.autoComplete}
                      maxLength={field.max}
                      aria-invalid={Boolean(errors[field.name])}
                      aria-describedby={
                        errors[field.name] ? `error-${field.name}` : undefined
                      }
                    />
                    {errors[field.name] && (
                      <p className={styles.error} id={`error-${field.name}`}>
                        {errors[field.name]}
                      </p>
                    )}
                  </div>
                ))}
                <div className={styles.wide}>
                  <label htmlFor="checkout-requirements">
                    Project requirements <span>(optional)</span>
                  </label>
                  <textarea
                    id="checkout-requirements"
                    name="requirements"
                    rows={3}
                    maxLength={4000}
                    placeholder="Workload, region, capacity or delivery requirements"
                    aria-invalid={Boolean(errors.requirements)}
                    aria-describedby="requirements-note"
                  />
                  <p id="requirements-note" className={styles.note}>
                    Keep passwords, API keys and identity documents out of your
                    order.{" "}
                    {canSubmit
                      ? "Your details are stored securely with your order."
                      : "Draft details stay on this page and in your downloaded file."}
                  </p>
                </div>
              </div>
            </section>
            <section
              className={styles.panel}
              aria-labelledby="checkout-payment-title"
            >
              <div className={styles.sectionTitle}>
                <Wallet size={22} aria-hidden="true" />
                <div>
                  <h2 id="checkout-payment-title">Payment method</h2>
                  <p>
                    {gatewayMode
                      ? gatewayTest
                        ? "ChainerPay test checkout — no real funds."
                        : "Secure ChainerPay hosted checkout."
                      : "Direct USDT wallet transfer."}
                  </p>
                </div>
                <span>02</span>
              </div>
              {gatewayMode ? (
                <div>
                  <label className="checkout-payment-option">
                    <input
                      type="radio"
                      name="gateway-method"
                      value="chainerpay-bep20"
                      checked
                      readOnly
                    />{" "}
                    ChainerPay · USDT BEP-20 {gatewayTest ? "(Test mode)" : ""}
                  </label>
                  <p>
                    USDT · BNB Smart Chain (BEP-20). After saving your test
                    order, continue to ChainerPay. Test confirmation does not
                    authorize delivery.
                  </p>
                </div>
              ) : (
                <PaymentMethod
                  compact
                  selected={paymentNetwork}
                  onSelect={setPaymentNetwork}
                />
              )}
            </section>
            <p className={styles.note}>
              Review the displayed prices and confirm availability, payment
              instructions, delivery and refund terms before payment.
            </p>
            {Object.keys(errors).length > 0 && (
              <p role="alert" className={styles.error}>
                Check the highlighted contact details.
              </p>
            )}
            {failure && (
              <p role="alert" className={styles.error}>
                {failure}
              </p>
            )}
            <div className={styles.actions}>
              <button
                className="btn primary"
                type="submit"
                disabled={submitting || (eligibleSelection && !canSubmit)}
              >
                <DownloadSimple size={18} aria-hidden="true" />
                {eligibleSelection
                  ? submitting
                    ? "Submitting order…"
                    : "Place order — pending payment"
                  : "Download quote request"}
              </button>
              <span>
                <LockKey size={15} aria-hidden="true" />
                No payment collected
              </span>
            </div>
            <section
              ref={confirmation}
              tabIndex={-1}
              className={`${styles.panel} ${styles.confirmation}`}
              aria-labelledby="order-confirmation-title"
              data-order-status="not-placed"
              data-payment-status="not-collected"
            >
              <div className={styles.sectionTitle}>
                <Receipt size={22} aria-hidden="true" />
                <div>
                  <h2 id="order-confirmation-title">Order confirmation</h2>
                  <p>
                    Your saved order receipt will appear after submission.
                    Payment confirmation is separate.
                  </p>
                </div>
                <span>03</span>
              </div>
              <dl className={styles.statusRows}>
                <div>
                  <dt>Order status</dt>
                  <dd>No order placed</dd>
                </div>
                <div>
                  <dt>Order reference</dt>
                  <dd>Not issued</dd>
                </div>
                <div>
                  <dt>Payment status</dt>
                  <dd>No payment collected</dd>
                </div>
              </dl>
              {draft ? (
                <div className={styles.draft} role="status">
                  <Check size={20} aria-hidden="true" />
                  <div>
                    <h3>Your request draft is ready</h3>
                    <p>
                      Your request file is ready. It has not been submitted and
                      no payment was collected.
                    </p>
                    <small>
                      Prepared subtotal:{" "}
                      {draft.quoteRequired
                        ? draft.subtotalCents
                          ? `${formatUSD(draft.subtotalCents)} + quote`
                          : "Quote required"
                        : formatUSD(draft.subtotalCents)}{" "}
                      · USD
                    </small>
                  </div>
                </div>
              ) : (
                <p className={styles.note}>
                  <Clock size={15} aria-hidden="true" />
                  {canSubmit
                    ? "Submit your order to receive a private order reference. Payment remains pending."
                    : "No order has been submitted for these selections."}
                </p>
              )}
              <a
                href={contact.telegram.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.continue}
                aria-label={`Telegram support ${contact.telegram.label}`}
              >
                <TelegramLogo size={17} aria-hidden="true" /> Contact{" "}
                {contact.telegram.label} on Telegram
              </a>
              <a
                href={contact.whatsapp.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.continue}
              >
                WhatsApp support {contact.whatsapp.label}
              </a>
            </section>
          </form>
        </div>
      )}
      <noscript>
        <p>
          Enable JavaScript to review the configurations saved in your browser,
          or <a href="/cloud-service-pricing/">browse products</a>.
        </p>
      </noscript>
    </div>
  );
}
