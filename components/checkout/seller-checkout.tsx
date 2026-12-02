"use client";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Copy,
  MagnifyingGlass,
  ArrowRight,
  ArrowLeft,
  Minus,
  Plus,
  TelegramLogo,
} from "@phosphor-icons/react";
import { products } from "@/lib/catalog";
import { productPath } from "@/lib/routes.mjs";
import { formatUSD, requestPricing } from "@/lib/pricing";
import { checkoutSelection } from "@/lib/checkout-selection.mjs";
import { checkoutNetworks } from "@/lib/checkout-networks.mjs";
import {
  prepareSellerRequest,
  telegramRequestUrl,
  type RequestDetails,
  type ChainCheck,
} from "@/lib/seller-request.mjs";
import { useStore } from "@/components/store";
import { Breadcrumb } from "@/components/commerce";
import contact from "@/data/contact.json";
import styles from "./checkout.module.css";
const initial: RequestDetails = {
  name: "",
  email: "",
  phone: "",
  telegram: "",
  notes: "",
};
const statuses: Record<string, string> = {
  matched:
    "The finalized USDT transfer matches this cart and receiving wallet. This is not a confirmed paid order or proof that the transaction belongs to this customer.",
  amount_mismatch:
    "The received USDT amount does not match this cart. Contact the seller with your TXID for review.",
  recipient_mismatch:
    "No supported USDT transfer to the displayed receiving wallet was found.",
  token_mismatch:
    "No transfer of the supported USDT token was found in this transaction.",
  pending: "The transfer is not finalized yet. No payment has been verified.",
  not_found:
    "No finalized transaction was found on this network yet. Check the TXID and try again later.",
  failed: "The blockchain transaction failed. No payment has been verified.",
};
export function SellerCheckout() {
  const { lines: cart, ready, quantity: cartQuantity } = useStore();
  const query = useSearchParams(),
    router = useRouter();
  const selection = checkoutSelection(query.toString(), cart, products),
    lines = selection.lines;
  const [details, setDetails] = useState(initial),
    [networkId, setNetworkId] = useState(
      checkoutNetworks.find((n) => n.address)?.id || "bep20",
    ),
    [txid, setTxid] = useState(""),
    [agreed, setAgreed] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [copyStatus, setCopyStatus] = useState(""),
    [prepared, setPrepared] = useState("");
  const [checkError, setCheckError] = useState("");
  const [verification, setVerification] = useState<{
    fingerprint: string;
    result: ChainCheck;
  } | null>(null);
  const controller = useRef<AbortController | null>(null),
    draftRef = useRef<HTMLTextAreaElement>(null);
  const network = checkoutNetworks.find((n) => n.id === networkId)!;
  const pricing = requestPricing(lines);
  const total = pricing.quoteRequired
    ? `${formatUSD(pricing.subtotalCents)} + quote`
    : formatUSD(pricing.subtotalCents);
  const fingerprint = JSON.stringify({
    lines,
    networkId,
    txid: txid.trim().toLowerCase(),
  });
  const latest = useRef(fingerprint);
  latest.current = fingerprint;
  const currentCheck =
    verification?.fingerprint === fingerprint ? verification.result : null;
  useEffect(() => {
    controller.current?.abort();
    setBusy(false);
    setPrepared("");
    setError("");
    setCheckError("");
  }, [fingerprint]);
  useEffect(() => () => controller.current?.abort(), []);
  const change = (key: keyof RequestDetails, value: string) => {
    setDetails((v) => ({ ...v, [key]: value }));
    setPrepared("");
  };
  function quantity(slug: string, variation: string, value: number) {
    if (selection.mode === "cart") return cartQuantity(slug, variation, value);
    const next = new URLSearchParams(query.toString());
    next.set("quantity", String(Math.max(1, Math.min(99, value))));
    router.replace(`/checkout/?${next}`, { scroll: false });
  }
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("Copied to clipboard.");
    } catch {
      setCopyStatus("Select the text and copy it manually.");
      draftRef.current?.focus();
      draftRef.current?.select();
    }
  }
  async function verify() {
    if (!network.address || !txid.trim() || pricing.quoteRequired) return;
    controller.current?.abort();
    const active = new AbortController();
    controller.current = active;
    const sent = fingerprint;
    setBusy(true);
    setError("");
    setCheckError("");
    setVerification(null);
    setPrepared("");
    try {
      const response = await fetch("/api/payments/verify-transfer/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ network: networkId, txid: txid.trim(), lines }),
        signal: active.signal,
      });
      const result = await response.json();
      if (!response.ok)
        throw Error(
          result.error ||
            "Blockchain checking is unavailable. No payment has been verified.",
        );
      if (
        result.network !== networkId ||
        result.txid !== txid.trim().toLowerCase() ||
        result.expectedCents !== pricing.subtotalCents ||
        result.receiver !== network.address ||
        !statuses[result.status] ||
        typeof result.checkedAt !== "string"
      )
        throw Error(
          "The cart or payment configuration changed. Reload checkout before checking again.",
        );
      if (!active.signal.aborted && latest.current === sent)
        setVerification({ fingerprint: sent, result });
    } catch (e) {
      if (!active.signal.aborted && latest.current === sent)
        setCheckError(
          e instanceof Error ? e.message : "No payment has been verified.",
        );
    } finally {
      if (!active.signal.aborted && latest.current === sent) setBusy(false);
    }
  }
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPrepared("");
    if (!agreed) {
      setError("Review the displayed prices and confirm the agreement first.");
      return;
    }
    try {
      setPrepared(
        prepareSellerRequest(
          details,
          lines,
          products,
          network,
          txid,
          currentCheck,
        ),
      );
      requestAnimationFrame(() => draftRef.current?.focus());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check your contact details.");
    }
  }
  const draftUrl = prepared
    ? telegramRequestUrl(contact.telegram.username, prepared)
    : null;
  return (
    <div className={`wrap page-body ${styles.page}`}>
      <Breadcrumb
        items={[{ label: "Cart", href: "/cart/" }, { label: "Checkout" }]}
      />
      <header className={styles.heading}>
        <div>
          <p className="eyebrow">YOUR SELECTED CONFIGURATIONS</p>
          <h1>Checkout</h1>
          <p>
            Review your cart, choose a payment network and prepare a request for
            the seller.
          </p>
        </div>
        <Link href="/cart/" className={styles.back}>
          <ArrowLeft size={16} aria-hidden="true" /> Back to cart
        </Link>
      </header>
      {!ready ? (
        <p role="status">Loading your selected configurations…</p>
      ) : !lines.length ? (
        <section className={styles.empty}>
          <h2>Your checkout starts with a product</h2>
          <p>{selection.error || "Select a product configuration first."}</p>
          <Link href="/cloud-service-pricing/" className="btn primary">
            Browse products
          </Link>
        </section>
      ) : (
        <form
          id="checkout-form"
          className={styles.requestFlow}
          onSubmit={prepare}
        >
          <section
            className={styles.panel}
            aria-labelledby="contact-details-title"
          >
            <div className={styles.sectionTitle}>
              <span className={styles.requestStep}>01</span>
              <div>
                <h2 id="contact-details-title">Contact details</h2>
                <p>
                  Enter your email so the seller can reply about your order.
                </p>
              </div>
            </div>
            <div className={styles.fields}>
              {(
                [
                  {
                    key: "name",
                    label: "Your name",
                    type: "text",
                    auto: "name",
                    max: 100,
                  },
                  {
                    key: "email",
                    label: "Email address",
                    type: "email",
                    auto: "email",
                    max: 254,
                  },
                  {
                    key: "phone",
                    label: "Phone number (optional)",
                    type: "tel",
                    auto: "tel",
                    max: 50,
                  },
                  {
                    key: "telegram",
                    label: "Telegram username (optional)",
                    type: "text",
                    auto: "off",
                    max: 100,
                  },
                ] as const
              ).map((f) => (
                <div key={f.key}>
                  <label htmlFor={`request-${f.key}`}>{f.label}</label>
                  <input
                    id={`request-${f.key}`}
                    name={f.key}
                    type={f.type}
                    autoComplete={f.auto}
                    maxLength={f.max}
                    required={f.key === "name" || f.key === "email"}
                    value={details[f.key]}
                    onChange={(e) => change(f.key, e.target.value)}
                  />
                </div>
              ))}
              <div className={styles.wide}>
                <label htmlFor="request-notes">Order notes (optional)</label>
                <textarea
                  id="request-notes"
                  name="notes"
                  rows={3}
                  maxLength={2000}
                  value={details.notes}
                  onChange={(e) => change("notes", e.target.value)}
                />
              </div>
            </div>
            <p className={styles.note}>
              These details stay in this tab until you copy and send the request
              to the seller. No contact details are included in a blockchain
              check.
            </p>
          </section>
          <section className={styles.panel} aria-labelledby="usdt-method-title">
            <div className={styles.sectionTitle}>
              <span className={styles.requestStep}>02</span>
              <div>
                <h2 id="usdt-method-title">USDT payment method</h2>
                <p>Select the network you plan to use.</p>
              </div>
            </div>
            <fieldset className={styles.networks}>
              <legend>USDT network</legend>
              {checkoutNetworks.map((n) => (
                <label
                  key={n.id}
                  data-selected={networkId === n.id}
                  aria-disabled={!n.address}
                >
                  <input
                    type="radio"
                    name="payment-network"
                    value={n.id}
                    checked={networkId === n.id}
                    disabled={!n.address}
                    onChange={() => {
                      setNetworkId(n.id);
                      setCopyStatus("");
                    }}
                  />
                  <strong>{n.code}</strong>
                  <span>{n.chain}</span>
                  {!n.address && <small>Receiving wallet not configured</small>}
                </label>
              ))}
            </fieldset>
            <div className={styles.receivingWallet}>
              <h3>USDT · {network.code}</h3>
              <p>
                Use USDT on {network.chain} only. The sending network must match
                the receiving network.
              </p>
              <label htmlFor="request-wallet">Receiving wallet</label>
              <textarea
                id="request-wallet"
                className="checkout-wallet-address"
                aria-label={`USDT ${network.code} receiving address`}
                rows={1}
                value={network.address || ""}
                readOnly
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                className={`btn secondary ${styles.copyWallet}`}
                disabled={!network.address}
                onClick={() => copy(network.address!)}
              >
                <Copy size={17} aria-hidden="true" /> Copy wallet address
              </button>
              <p className={styles.note}>
                Confirm this address and the final USDT amount with the seller
                before transferring. After sending USDT, enter the TXID below to
                check the transaction automatically.
              </p>
              <p role="status" className={styles.note}>
                {copyStatus}
              </p>
            </div>
          </section>
          <section
            className={styles.panel}
            aria-labelledby="verify-transfer-title"
          >
            <div className={styles.sectionTitle}>
              <span className={styles.requestStep}>03</span>
              <div>
                <h2 id="verify-transfer-title">Verify your payment</h2>
                <p>
                  Already sent USDT? Enter your transaction hash to check the
                  transfer automatically.
                </p>
              </div>
            </div>
            <div className={styles.checkAmount}>
              <span>Amount checked against this cart</span>
              <strong>
                {pricing.quoteRequired
                  ? "Quote required"
                  : `${(pricing.subtotalCents / 100).toFixed(2)} USDT`}
              </strong>
            </div>
            <p className={styles.note}>
              The check uses the listed cart total. If your agreed quote
              differs, contact the seller with your TXID for review.
            </p>
            <label htmlFor="request-txid">
              Transaction hash (TXID) (optional before payment)
            </label>
            <input
              id="request-txid"
              name="txid"
              value={txid}
              onChange={(e) => setTxid(e.target.value)}
              maxLength={66}
              autoComplete="off"
              spellCheck={false}
              placeholder={
                networkId === "trc20"
                  ? "64-character TRON transaction hash"
                  : "0x-prefixed transaction hash"
              }
            />
            <p className={styles.note}>
              Checking USDT · {network.code} on {network.chain}. Only a
              finalized transfer of the supported token to the displayed wallet
              for this cart amount can match. A match is not proof that it
              belongs to this customer or a new order.
            </p>
            <button
              type="button"
              className="btn secondary"
              onClick={verify}
              disabled={
                busy ||
                !txid.trim() ||
                !network.address ||
                pricing.quoteRequired
              }
            >
              <MagnifyingGlass size={17} aria-hidden="true" />
              {busy ? "Checking blockchain…" : "Verify payment"}
            </button>
            <p
              role="status"
              className={styles.note}
              data-chain-status={currentCheck?.status || "unchecked"}
            >
              {currentCheck
                ? statuses[currentCheck.status]
                : "No payment has been checked yet."}
            </p>
            {checkError && (
              <p role="alert" className={styles.error}>
                {checkError}
              </p>
            )}
            {currentCheck?.received && (
              <p className={styles.note}>
                Received: {currentCheck.received} USDT · Checked{" "}
                {currentCheck.checkedAt}
              </p>
            )}
          </section>
          <section
            className={styles.panel}
            aria-labelledby="review-request-title"
          >
            <div className={styles.sectionTitle}>
              <span className={styles.requestStep}>04</span>
              <div>
                <h2 id="review-request-title">
                  Review &amp; contact the seller
                </h2>
                <p>Your request is ready to review before you send it.</p>
              </div>
            </div>
            {lines.map((line) => {
              const product = products.find((p) => p.slug === line.slug)!,
                variation = product.variations.find(
                  (v) => v.id === line.variation,
                )!;
              return (
                <article
                  className={styles.requestProduct}
                  data-checkout-line={`${line.slug}:${line.variation}`}
                  key={`${line.slug}:${line.variation}`}
                >
                  <img
                    src={product.image}
                    alt=""
                    width={80}
                    height={54}
                    loading="lazy"
                  />
                  <div>
                    <Link href={productPath(product.slug)}>{product.name}</Link>
                    <p>{variation.name}</p>
                    <div
                      className={styles.quantity}
                      role="group"
                      aria-label={`${product.name} — ${variation.name} quantity`}
                    >
                      <button
                        type="button"
                        aria-label={`Decrease ${product.name} checkout quantity`}
                        disabled={line.quantity <= 1}
                        onClick={() =>
                          quantity(line.slug, line.variation, line.quantity - 1)
                        }
                      >
                        <Minus size={14} />
                      </button>
                      <span>{line.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${product.name} checkout quantity`}
                        disabled={line.quantity >= 99}
                        onClick={() =>
                          quantity(line.slug, line.variation, line.quantity + 1)
                        }
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  <strong>
                    {variation.priceCents === undefined
                      ? "Quote required"
                      : formatUSD(variation.priceCents * line.quantity)}
                  </strong>
                </article>
              );
            })}
            <label className={styles.requestAgreement}>
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => {
                  setAgreed(e.target.checked);
                  setPrepared("");
                }}
                required
              />
              <span>
                I have reviewed the displayed product prices and will confirm
                availability, payment instructions, delivery and refund terms
                with the seller before payment.
              </span>
            </label>
            <button
              type="submit"
              className={`btn primary ${styles.prepareRequest}`}
            >
              Prepare order request <ArrowRight size={17} aria-hidden="true" />
            </button>
            <p className={styles.note}>
              Preparing a request does not place a paid order or send your
              details automatically.
            </p>
            {error && (
              <p role="alert" className={styles.error}>
                {error}
              </p>
            )}
            {prepared && (
              <div className={styles.preparedRequest}>
                <h3>Review your order request</h3>
                <textarea
                  ref={draftRef}
                  aria-label="Prepared order request"
                  value={prepared}
                  rows={12}
                  readOnly
                />
                <div className={styles.requestActions}>
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => copy(prepared)}
                  >
                    <Copy size={17} aria-hidden="true" /> Copy request
                  </button>
                  <a
                    href={draftUrl || contact.telegram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn primary"
                  >
                    <TelegramLogo size={17} aria-hidden="true" />
                    {draftUrl
                      ? "Open request in Telegram"
                      : "Open seller Telegram"}
                  </a>
                </div>
                <p className={styles.note}>
                  {draftUrl
                    ? "Telegram opens a draft for " +
                      contact.telegram.label +
                      ". You must press Send in Telegram yourself."
                    : "This request is too long for a Telegram draft link. Copy the full text and paste it into the seller chat."}
                </p>
                <p role="status" className={styles.note}>
                  {copyStatus}
                </p>
              </div>
            )}
          </section>
          <aside
            data-order-status="not-placed"
            data-payment-status="not-collected"
            className={styles.panel}
            aria-labelledby="request-summary-title"
          >
            <h2 id="request-summary-title">Order summary</h2>
            <div className={styles.checkAmount}>
              <span>Displayed cart total</span>
              <strong data-testid="checkout-subtotal">{total}</strong>
            </div>
            <p className={styles.note}>
              Availability, the final USDT amount and delivery terms must be
              confirmed with the seller. This page prepares a request and does
              not create a paid order. No order placed. No payment collected.
            </p>
            <a
              href={contact.telegram.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Telegram support ${contact.telegram.label}`}
              className="btn secondary"
            >
              <TelegramLogo size={17} aria-hidden="true" />
              Telegram {contact.telegram.label}
            </a>
          </aside>
        </form>
      )}
    </div>
  );
}
