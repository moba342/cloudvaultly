"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  Check,
  ShoppingBag,
  ShieldCheck,
  GitCompareArrows,
  ArrowUpRight,
  LockKeyhole,
  Minus,
  Plus,
  ShoppingCart,
  Zap,
  ArrowDown,
} from "lucide-react";
import type { Product } from "@/lib/catalog";
import { configurationFacts } from "@/lib/product-configuration.mjs";
import { formatUSD } from "@/lib/pricing";
import { useOrdering } from "@/components/orders/use-ordering";
import { useStore } from "@/components/store";
import styles from "./studio.module.css";
import { AvailabilityBadge } from "@/components/availability-badge";
import { getAvailability, canOrderQuantity } from "@/lib/availability";

type SelectionState = {
  product: Product;
  selected: Product["variations"][number];
  quantity: number;
  setQuantity: (value: number) => void;
  addSelection: () => void;
  buyNow: () => void;
  allowed: boolean;
  cartAllowed: boolean;
  reason: string;
  heroRef: React.RefObject<HTMLDivElement | null>;
};
const SelectionContext = createContext<SelectionState | null>(null);

export function HeroPurchase() {
  const reduced = useReducedMotion();
  const selection = useContext(SelectionContext);
  if (!selection)
    throw new Error("HeroPurchase requires the product configurator");
  const {
    product,
    selected,
    quantity,
    setQuantity,
    addSelection,
    buyNow,
    allowed,
    cartAllowed,
    reason,
    heroRef,
  } = selection;
  const price =
    selected.priceCents === undefined
      ? "Request a quote"
      : formatUSD(selected.priceCents);
  return (
    <div ref={heroRef} className={styles.heroPurchase}>
      <div
        className={`${styles.heroPrice} detail-price`}
        aria-live="polite"
        aria-atomic="true"
      >
        <span>Configuration price</span>
        <div>
          <motion.strong
            key={selected.id}
            initial={false}
            animate={reduced ? {} : { opacity: [0.75, 1], y: [2, 0] }}
            transition={{ duration: 0.18 }}
          >
            {price}
          </motion.strong>
          {selected.priceCents !== undefined && (
            <small>USD / configuration</small>
          )}
        </div>
      </div>
      <div className={styles.currentConfiguration}>
        <span>Selected configuration</span>
        <p>{selected.name}</p>
        <a href="#configurations">
          Explore {product.variations.length} configurations{" "}
          <ArrowDown size={14} aria-hidden="true" />
        </a>
      </div>
      <div className={styles.heroActions}>
        <div
          className={styles.quantity}
          role="group"
          aria-label="Product quantity"
        >
          <button
            type="button"
            onClick={() => setQuantity(quantity - 1)}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
          >
            <Minus size={16} />
          </button>
          <label className="sr-only" htmlFor="product-quantity">
            Quantity
          </label>
          <input
            id="product-quantity"
            type="number"
            inputMode="numeric"
            min={1}
            max={99}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          />
          <button
            type="button"
            onClick={() => setQuantity(quantity + 1)}
            disabled={quantity >= 99}
            aria-label="Increase quantity"
          >
            <Plus size={16} />
          </button>
        </div>
        <button
          type="button"
          className={styles.amberButton}
          aria-label="Add selected configuration to cart"
          onClick={addSelection}
          disabled={!cartAllowed}
        >
          <ShoppingCart size={18} />
          Add to Cart
        </button>
        <button
          type="button"
          className={styles.outlineButton}
          disabled={!allowed}
          title={reason}
          onClick={buyNow}
        >
          <Zap size={17} />
          Buy Now
        </button>
      </div>
      <div className={styles.heroTotal}>
        <span>
          {quantity} × {price}
        </span>
        <span>
          Total{" "}
          <strong data-testid="hero-total">
            {selected.priceCents === undefined
              ? "Quote required"
              : formatUSD(selected.priceCents * quantity)}
          </strong>
        </span>
      </div>
      <p className={styles.heroDisclosure}>
        Cart additions prepare a local service request. Payments are not
        connected; no payment is collected when adding items to your cart.
      </p>
    </div>
  );
}

export function StudioConfigurator({
  product,
  children,
  hero,
  navigation,
  overview,
}: {
  product: Product;
  children: ReactNode;
  hero: ReactNode;
  navigation: ReactNode;
  overview: ReactNode;
}) {
  const [variationId, setVariationId] = useState(product.variations[0].id);
  const { add, compare, toggleCompare } = useStore();
  const router = useRouter();
  const [quantity, setQuantityValue] = useState(1);
  const heroRef = useRef<HTMLDivElement>(null);
  const heroVisible = useInView(heroRef, { amount: 0.1 });
  const reduceMotion = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const inView = useInView(root);
  const summaryVisible = useInView(summary, { amount: 0.15 });
  const [footerVisible, setFooterVisible] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  useEffect(() => {
    const footer = document.querySelector("footer.site-footer");
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => {
      setFooterVisible(entry.isIntersecting);
    });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  const selected =
    product.variations.find((v) => v.id === variationId) ||
    product.variations[0];
  const price =
    selected.priceCents === undefined
      ? "Request a quote"
      : formatUSD(selected.priceCents);
  const ordering = useOrdering(`${product.slug}:${selected.id}`);
  const availability =
    ordering.inventory[`${product.slug}:${selected.id}`] ??
    getAvailability(product.slug, selected.id);
  const cartAllowed =
    !availability.known || canOrderQuantity(availability, quantity);
  const eligibility = {
    allowed:
      cartAllowed &&
      ordering.ready &&
      ordering.eligible.includes(`${product.slug}:${selected.id}`),
  };
  const setQuantity = (value: number) => {
    setQuantityValue(
      Math.min(99, Math.max(1, Number.isFinite(value) ? Math.trunc(value) : 1)),
    );
    setHasInteracted(true);
  };
  const reason = !cartAllowed
    ? "This configuration or quantity is unavailable."
    : "This configuration is not currently eligible for direct ordering.";
  const addSelection = () => {
    if (!cartAllowed) return;
    add(product.slug, selected.id, quantity);
  };
  const buyNow = () => {
    if (!eligibility.allowed) return;
    const selection = new URLSearchParams({
      buy: product.slug,
      variation: selected.id,
      quantity: String(quantity),
    });
    router.push(`/checkout/?${selection}`);
  };
  const total =
    selected.priceCents === undefined
      ? "Quote required"
      : formatUSD(selected.priceCents * quantity);
  return (
    <SelectionContext.Provider
      value={{
        product,
        selected,
        quantity,
        setQuantity,
        addSelection,
        buyNow,
        allowed: eligibility.allowed,
        cartAllowed,
        reason,
        heroRef,
      }}
    >
      <div ref={root} className={styles.configurator}>
        {hero}
        {navigation}
        {overview}
        <section
          id="configurations"
          className={styles.gallerySection}
          aria-labelledby="configurations-title"
        >
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>YOUR WORKLOAD. YOUR CHOICE.</p>
              <h2 id="configurations-title">Choose your configuration.</h2>
            </div>
            <p>
              {product.variations.length} options. One clear next step.
              <br />
              Listed specifications require confirmation.
            </p>
          </div>
          <fieldset className={styles.fieldset}>
            <legend className="sr-only">Select your configuration</legend>
            <div
              className={styles.configurationGrid}
              data-testid="configuration-grid"
            >
              {product.variations.map((v, i) => {
                const chosen = selected.id === v.id;
                const facts = configurationFacts(v);
                return (
                  <motion.label
                    key={v.id}
                    id={`configuration-${v.id}`}
                    className={`${styles.configurationCard} ${chosen ? styles.selected : ""}`}
                    data-variation-id={v.id}
                    whileHover={reduceMotion ? undefined : { y: -2 }}
                    transition={{ duration: 0.18 }}
                  >
                    <input
                      type="radio"
                      name="variation"
                      value={v.id}
                      aria-label={v.name}
                      checked={chosen}
                      onClick={() => setHasInteracted(true)}
                      onChange={() => {
                        setVariationId(v.id);
                        setHasInteracted(true);
                      }}
                    />
                    <span className={styles.cardTop}>
                      <span className={styles.cardIndex}>
                        CONFIGURATION {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className={styles.selectionText}>
                        {chosen ? "Selected" : "Select"}
                        <motion.span
                          initial={false}
                          animate={{ scale: chosen ? 1 : 0.85 }}
                          transition={{ duration: reduceMotion ? 0 : 0.15 }}
                          className={styles.radioMark}
                        >
                          {chosen && <Check size={12} />}
                        </motion.span>
                      </span>
                    </span>
                    <span className={styles.configurationName}>{v.name}</span>
                    <span className={styles.cardPrice}>
                      {v.priceCents === undefined
                        ? "Quote required"
                        : formatUSD(v.priceCents)}
                      <span>
                        {v.priceCents === undefined
                          ? "Scope-based pricing"
                          : "USD / configuration"}
                      </span>
                    </span>
                    <span className={styles.cardDivider} />
                    <span className={styles.facts}>
                      {facts.length ? (
                        facts.map(([key, value]) => (
                          <span key={key}>
                            <span>{key}</span>
                            <span>{value}</span>
                          </span>
                        ))
                      ) : (
                        <>
                          <span className={styles.scopeDescription}>
                            {v.description}
                          </span>
                          <span>
                            <span>Capacity</span>
                            <span>Not specified</span>
                          </span>
                        </>
                      )}
                    </span>
                    <AvailabilityBadge
                      product={product.slug}
                      variation={v.id}
                      inventory={ordering.inventory[`${product.slug}:${v.id}`]}
                    />
                  </motion.label>
                );
              })}
            </div>
          </fieldset>
        </section>
        <div
          ref={summary}
          className={styles.summary}
          aria-labelledby="selection-title"
        >
          <div className={styles.summaryIdentity}>
            <p className={styles.eyebrow}>YOUR SELECTED CONFIGURATION</p>
            <h2 id="selection-title">{selected.name}</h2>
            <AvailabilityBadge
              product={product.slug}
              variation={selected.id}
              inventory={ordering.inventory[`${product.slug}:${selected.id}`]}
            />
          </div>
          <div
            className={styles.livePrice}
            aria-live="polite"
            aria-atomic="true"
          >
            <strong data-testid="summary-total">{total}</strong>
            <span>
              {selected.priceCents === undefined
                ? "Quote required"
                : `${quantity} × ${price} · USD`}
            </span>
          </div>
          <div className={styles.summaryActions}>
            <button
              type="button"
              className={`${styles.amberButton} ${styles.requestButton}`}
              aria-label="Add to request"
              onClick={addSelection}
              disabled={!cartAllowed}
            >
              <ShoppingBag size={16} />
              Add to Cart
            </button>
            <button
              type="button"
              className={styles.outlineButton}
              disabled={!eligibility.allowed}
              title={reason}
              onClick={buyNow}
            >
              <Zap size={15} />
              Buy Now
            </button>
            <button
              type="button"
              className={styles.compareButton}
              onClick={() => toggleCompare(product.slug)}
              aria-pressed={compare.includes(product.slug)}
            >
              <GitCompareArrows size={15} />
              {compare.includes(product.slug)
                ? "Added to compare"
                : "Compare service"}
            </button>
          </div>
          <div className={styles.summaryNote}>
            <ShieldCheck size={16} />
            <p>
              Prepare a local request for review. No order is placed and no
              payment is collected. Cloud usage, tax, fees, delivery, and final
              scope require confirmation.
            </p>
          </div>
          <div className={styles.purchaseState}>
            <button type="button" disabled title={reason}>
              <LockKeyhole size={13} />
              Purchasing unavailable
            </button>
            <span>{reason}</span>
            <Link href="/contact/" prefetch={false}>
              Ask about this service <ArrowUpRight size={12} />
            </Link>
          </div>
        </div>
        {children}
        {hasInteracted &&
          inView &&
          !summaryVisible &&
          !heroVisible &&
          !footerVisible && (
            <aside
              className={styles.stickyBar}
              aria-label="Selected configuration summary"
            >
              <div className={styles.stickyName}>
                <span>YOUR CONFIGURATION · QUANTITY {quantity}</span>
                <p>{selected.name}</p>
              </div>
              <div className={styles.stickyPrice}>
                <span>{total}</span>
                <small>
                  {selected.priceCents === undefined
                    ? "Scope review"
                    : `${quantity} × ${price} · USD`}
                </small>
              </div>
              <button
                type="button"
                className={`${styles.amberButton} ${styles.stickyButton}`}
                aria-label="Add selection to request"
                onClick={addSelection}
                disabled={!cartAllowed}
              >
                <ShoppingBag size={15} />
                <span>Add to Cart</span>
              </button>
              <button
                type="button"
                className={styles.outlineButton}
                disabled={!eligibility.allowed}
                title={reason}
                onClick={buyNow}
              >
                <Zap size={14} />
                Buy Now
              </button>
            </aside>
          )}
      </div>
    </SelectionContext.Provider>
  );
}
