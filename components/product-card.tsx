"use client";

import { productPath } from "@/lib/routes.mjs";

import Link from "next/link";
import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  ArrowRight,
  ExternalLink,
  Layers,
  Cpu,
  Check,
  GitCompareArrows,
} from "lucide-react";
import { type Product, providerFor } from "@/lib/catalog";
import { formatUSD } from "@/lib/pricing";
import { configurationFacts } from "@/lib/product-configuration.mjs";
import { ProviderIcon } from "./shell";
import { useStore } from "./store";
import styles from "./product-card.module.css";
import { AvailabilityBadge } from "./availability-badge";
import { getAvailability } from "@/lib/availability";

export function ProductCard({ product: p }: { product: Product }) {
  const router = useRouter();
  const hintId = useId();
  const { add, compare, toggleCompare } = useStore();
  const [added, setAdded] = useState(false);
  const availability = getAvailability(p.slug);
  const multiple = p.variations.length > 1;
  const quoteOnly = p.variations.some((v) => v.priceCents === undefined);
  const minimum = Math.min(
    ...p.variations.map((v) => v.priceCents ?? Infinity),
  );
  const facts = [
    ...new Set(
      p.variations.flatMap((v) =>
        configurationFacts(v).map(([, value]) => value),
      ),
    ),
  ];
  const computeCounts = p.variations.flatMap((v) =>
    configurationFacts(v)
      .filter(([key]) => key === "Compute")
      .map(([, value]) => Number(value.match(/\d+/)?.[0])),
  );
  const count = (value: number) => new Intl.NumberFormat("en-US").format(value);
  const technical = computeCounts.length
    ? `${count(Math.min(...computeCounts))}${Math.max(...computeCounts) !== Math.min(...computeCounts) ? `–${count(Math.max(...computeCounts))}` : ""} vCPU options`
    : facts
        .filter((value) => !/^(Free Trial|Paid|Pay as you go)$/i.test(value))
        .slice(0, 2)
        .join(" · ") ||
      facts[0] ||
      p.tags[0];
  const firstSentence = p.description.indexOf(". ");
  const description =
    firstSentence === -1
      ? p.description
      : p.description.slice(0, firstSentence + 1);
  const selected = compare.includes(p.slug);
  const provider =
    p.slug === "amazon-ses-accounts"
      ? "Amazon SES"
      : providerFor(p.provider).name;
  const detailUrl = productPath(p.slug);
  return (
    <article
      className={`product-card premium-product-card ${styles.card}`}
      data-product={p.slug}
    >
      <div className={styles.header}>
        <span className={styles.provider}>
          <span className={styles.logo}>
            {p.slug === "amazon-ses-accounts" ? (
              <span>SES</span>
            ) : (
              <ProviderIcon id={p.provider} />
            )}
          </span>
          {provider}
        </span>
        <AvailabilityBadge product={p.slug} />
      </div>
      <Link
        prefetch={false}
        href={detailUrl}
        className={styles.image}
        aria-label={`View ${p.name} illustration and details`}
      >
        {p.image && (
          <img
            className="product-illustration"
            src={p.image}
            srcSet={`${p.image.replace("/products/", "/products/studio/").replace(".webp", "-320.webp")} 320w, ${p.image.replace("/products/", "/products/studio/").replace(".webp", "-480.webp")} 480w, ${p.image} 768w`}
            sizes="(max-width: 600px) calc(100vw - 40px), (max-width: 1024px) 44vw, 400px"
            alt=""
            width={768}
            height={512}
            loading="lazy"
            decoding="async"
          />
        )}
      </Link>
      <div className={`product-info ${styles.content}`}>
        <h3 className={styles.title}>
          <Link prefetch={false} href={detailUrl}>
            {p.name}
          </Link>
        </h3>
        <p className={styles.description}>{description}</p>
        <div className={styles.features}>
          <span>
            <Layers size={15} aria-hidden="true" />
            {p.variations.length} configurations
          </span>
          {technical && (
            <span>
              <Cpu size={15} aria-hidden="true" />
              {technical}
            </span>
          )}
        </div>
        <div className={styles.pricing}>
          <small>{quoteOnly ? "Scope-based pricing" : "From"}</small>
          <strong className={quoteOnly ? styles.quote : styles.price}>
            {quoteOnly ? "Request a quote" : formatUSD(minimum)}
            {!quoteOnly && <span>USD</span>}
          </strong>
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primary}
            aria-label={`Add ${p.name} to cart`}
            disabled={availability.known && !availability.orderable}
            aria-describedby={multiple ? hintId : undefined}
            onClick={() => {
              if (multiple) {
                router.push(`${detailUrl}#configurations`);
                return;
              }
              const variation = p.variations[0];
              if (variation) {
                add(p.slug, variation.id);
                setAdded(true);
              }
            }}
          >
            <ShoppingCart size={19} aria-hidden="true" />
            {added ? "Added to Cart" : "Add to Cart"}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
          <Link prefetch={false} href={detailUrl} className={styles.secondary}>
            View Details
            <ExternalLink size={16} aria-hidden="true" />
          </Link>
        </div>
        {multiple && (
          <span id={hintId} className="sr-only">
            Choose a configuration on the product page before adding to cart.
          </span>
        )}
        <button
          type="button"
          className={styles.compare}
          aria-label={selected ? "Added to compare" : "Compare service"}
          aria-pressed={selected}
          onClick={() => toggleCompare(p.slug)}
        >
          {selected ? (
            <Check size={14} aria-hidden="true" />
          ) : (
            <GitCompareArrows size={14} aria-hidden="true" />
          )}
          {selected ? "Added to compare" : "Compare product"}
        </button>
      </div>
    </article>
  );
}
