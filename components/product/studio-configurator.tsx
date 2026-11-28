"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  Check,
  ShoppingBag,
  ShieldCheck,
  GitCompareArrows,
  ArrowUpRight,
  LockKeyhole,
} from "lucide-react";
import type { Product } from "@/lib/catalog";
import {
  configurationFacts,
  purchaseEligibility,
} from "@/lib/product-configuration.mjs";
import { formatUSD } from "@/lib/pricing";
import { useStore } from "@/components/store";
import styles from "./studio.module.css";

export function StudioConfigurator({
  product,
  children,
}: {
  product: Product;
  children: ReactNode;
}) {
  const [variationId, setVariationId] = useState(product.variations[0].id);
  const { add, compare, toggleCompare } = useStore();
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
  // No verification evidence or validated checkout has been supplied for this catalog.
  const eligibility = purchaseEligibility({
    priceCents: selected.priceCents,
    checkoutReady: false,
  });
  return (
    <div ref={root} className={styles.configurator}>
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
                  <span className={styles.availability}>
                    <span aria-hidden="true" />
                    Availability requires confirmation
                  </span>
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
          <p>Availability and authorization require confirmation.</p>
        </div>
        <div
          className={`${styles.livePrice} detail-price`}
          aria-live="polite"
          aria-atomic="true"
        >
          <strong>{price}</strong>
          <span>
            {selected.priceCents === undefined
              ? "Quote required"
              : "USD / configuration"}
          </span>
        </div>
        <div className={styles.summaryActions}>
          <button
            type="button"
            className={`btn primary ${styles.requestButton}`}
            onClick={() => add(product.slug, selected.id)}
          >
            <ShoppingBag size={16} />
            Add to request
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
          <button type="button" disabled title={eligibility.reason}>
            <LockKeyhole size={13} />
            Purchasing unavailable
          </button>
          <span>{eligibility.reason}</span>
          <Link href="/contact/" prefetch={false}>
            Ask about this service <ArrowUpRight size={12} />
          </Link>
        </div>
      </div>
      {children}
      {hasInteracted && inView && !summaryVisible && !footerVisible && (
        <aside
          className={styles.stickyBar}
          aria-label="Selected configuration summary"
        >
          <div className={styles.stickyName}>
            <span>YOUR CONFIGURATION</span>
            <p>{selected.name}</p>
          </div>
          <div className={styles.stickyPrice}>
            <span>{price}</span>
            <small>
              {selected.priceCents === undefined
                ? "Scope review"
                : "USD · before fees"}
            </small>
          </div>
          <button
            type="button"
            className={`btn primary ${styles.stickyButton}`}
            onClick={() => add(product.slug, selected.id)}
          >
            <ShoppingBag size={15} />
            <span>Add selection to request</span>
          </button>
        </aside>
      )}
    </div>
  );
}
