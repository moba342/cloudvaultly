"use client";
import Link from "next/link";
import contact from "@/data/contact.json";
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
import { CheckoutDisclosures } from "@/components/checkout-disclosures";
import styles from "./checkout.module.css";

export function Checkout() {
  const { lines, ready, quantity } = useStore();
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
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFailure("");
    const form = event.currentTarget;
    const data = new FormData(form);
    const input = Object.fromEntries(
      ["name", "email", "company", "requirements"].map((key) => [
        key,
        String(data.get(key) || ""),
      ]),
    );
    const result = validateCheckoutDetails(input);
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
      {!ready ? (
        <p role="status" className={styles.loading}>
          Loading your selected configurations…
        </p>
      ) : !lines.length ? (
        <section className={styles.empty}>
          <ShoppingBag size={36} aria-hidden="true" />
          <h2>Your checkout starts with a product</h2>
          <p>
            Select a configuration to see its pricing and checkout details here.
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
                          disabled={line.quantity <= 1}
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
                          disabled={line.quantity >= 99}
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
              type="button"
              className={`btn secondary ${styles.placeOrder}`}
              disabled
              aria-describedby="place-order-note"
            >
              <LockKey size={17} aria-hidden="true" />
              Place order
            </button>
            <p className={styles.note} id="place-order-note">
              Order submission is not connected. You can download your
              selections without placing an order.
            </p>
            <Link
              href="/cloud-service-pricing/"
              prefetch={false}
              className={styles.continue}
            >
              Continue shopping <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </aside>
          <form className={styles.form} onSubmit={submit} noValidate>
            <section
              className={styles.panel}
              aria-labelledby="customer-details-title"
            >
              <div className={styles.sectionTitle}>
                <User size={22} aria-hidden="true" />
                <div>
                  <h2 id="customer-details-title">Your details</h2>
                  <p>Optional for a local request draft.</p>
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
                      {field.label} <span>(optional)</span>
                    </label>
                    <input
                      id={`checkout-${field.name}`}
                      name={field.name}
                      type={field.type}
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
                    request. These details stay on this page and in your
                    downloaded file.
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
                  <p>USDT on BNB Smart Chain.</p>
                </div>
                <span>02</span>
              </div>
              <PaymentMethod />
            </section>
            <section className={styles.terms}>
              <CheckoutDisclosures />
            </section>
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
              <button className="btn primary" type="submit">
                <DownloadSimple size={18} aria-hidden="true" />
                Download quote request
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
                    Your receipt will appear here after an order is accepted and
                    payment is verified.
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
                  Order submission and payment confirmation are not connected to
                  this checkout.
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
