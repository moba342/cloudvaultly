"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  GitDiff as GitCompare,
  ShoppingCart,
} from "@phosphor-icons/react";
import { type Product, providerFor } from "@/lib/catalog";
import { formatUSD, startingPrice } from "@/lib/pricing";
import { configurationFacts } from "@/lib/product-configuration.mjs";
import { ProviderIcon } from "./shell";
import { useStore } from "./store";
import styles from "./home-marketplace.module.css";

export function HomeProductCard({ product: p }: { product: Product }) {
  const defaultVariation = p.variations.reduce((best, v) =>
    (v.priceCents ?? Infinity) < (best.priceCents ?? Infinity) ? v : best,
  );
  const [variationId, setVariationId] = useState(defaultVariation.id);
  const [added, setAdded] = useState(false);
  const { add, compare, toggleCompare } = useStore();
  const variation = p.variations.find((v) => v.id === variationId)!;
  const selected = compare.includes(p.slug);
  const facts = configurationFacts(variation)
    .slice(0, 2)
    .map(([, value]) => value);
  return (
    <article className={`product-card card ${styles.product}`}>
      <div className={styles.productTop}>
        <span className={styles.provider}>
          <ProviderIcon id={p.provider} />
          {providerFor(p.provider).short}
        </span>
        <span className={styles.status}>
          <span />
          Availability unverified
        </span>
      </div>
      <Link
        prefetch={false}
        href={`/products/${p.slug}/`}
        className={styles.art}
        aria-label={`View ${p.name} illustration and details`}
      >
        <img
          src={p.image}
          srcSet={
            p.image
              ? `${p.image.replace("/products/", "/products/studio/").replace(".webp", "-320.webp")} 320w, ${p.image.replace("/products/", "/products/studio/").replace(".webp", "-480.webp")} 480w, ${p.image} 768w`
              : undefined
          }
          sizes="(max-width: 600px) calc(100vw - 64px), (max-width: 900px) 42vw, 380px"
          alt=""
          width={768}
          height={512}
          loading="lazy"
          decoding="async"
        />
      </Link>
      <div className={`product-info ${styles.productBody}`}>
        <div className={styles.productTitle}>
          <h3>
            <Link prefetch={false} href={`/products/${p.slug}/`}>
              {p.name}
            </Link>
          </h3>
          <p>{p.description}</p>
        </div>
        <div className={styles.tags}>
          {(facts.length ? facts : p.tags).map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <label className={styles.configuration}>
          <span>Configuration</span>
          <select
            aria-label={`Configuration for ${p.name}`}
            value={variationId}
            onChange={(e) => {
              setVariationId(e.target.value);
              setAdded(false);
            }}
          >
            {p.variations.map((v) => (
              <option value={v.id} key={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </label>
        <div className={styles.priceRow}>
          <div>
            <small>
              {variation.priceCents === undefined
                ? "Quote-based service"
                : "Selected configuration · USD"}
            </small>
            <strong>
              {variation.priceCents === undefined
                ? "Request a quote"
                : formatUSD(variation.priceCents)}
            </strong>
          </div>
          <span>{variation.priceCents !== undefined && startingPrice(p)}</span>
        </div>
        <div className={styles.actions}>
          <button
            className="btn primary"
            onClick={() => {
              add(p.slug, variation.id);
              setAdded(true);
            }}
            aria-label={`Add ${p.name} to cart`}
          >
            <ShoppingCart size={17} />
            {added ? "Added to Cart" : "Add to Cart"}
          </button>
          <Link
            prefetch={false}
            href={`/products/${p.slug}/`}
            className="btn secondary"
          >
            View Details
            <ArrowUpRight size={16} />
          </Link>
        </div>
        <button
          className={styles.compare}
          onClick={() => toggleCompare(p.slug)}
          aria-pressed={selected}
          aria-label={`Compare ${p.name}`}
        >
          {selected ? <Check size={15} /> : <GitCompare size={15} />}{" "}
          {selected ? "Added to compare" : "Compare product"}
        </button>
      </div>
    </article>
  );
}
