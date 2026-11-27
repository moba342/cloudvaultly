"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  productCategories,
  productCategoryId,
  productCategoryLabel,
  resolveProductCategory,
  matchesProductSearch,
} from "@/lib/product-categories";
import {
  ArrowRight,
  ArrowUpRight,
  Cloud,
  Cpu,
  Sparkles,
  Server,
  ShieldCheck,
  Search,
  SlidersHorizontal,
  GitCompareArrows,
  Check,
  X,
} from "lucide-react";
import { products, providers, providerFor, type Product } from "@/lib/catalog";
import { ProviderIcon } from "./shell";
import { useStore } from "./store";
import { startingPrice } from "@/lib/pricing";
import { HomeProductCard } from "./home-product-card";
export const serviceIcons = {
  cloud: Cloud,
  cpu: Cpu,
  sparkles: Sparkles,
  server: Server,
  shield: ShieldCheck,
};
export function ProductCard({ product: p }: { product: Product }) {
  const { compare, toggleCompare } = useStore();
  const Icon = serviceIcons[p.icon];
  return (
    <article className={`product-card card product-${p.icon}`}>
      <div className="product-card-top">
        <ProviderIcon id={p.provider} />
        <span className="availability">
          <span />
          On request
        </span>
      </div>
      <div className="card-art" data-visual aria-hidden="true">
        {p.image ? (
          <img
            className="product-illustration"
            src={p.image}
            alt=""
            width={768}
            height={512}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <>
            <span className="art-orbit orbit-one" />
            <span className="art-orbit orbit-two" />
            <span className="art-orbit orbit-three" />
            <div className="art-core">
              <Icon size={35} strokeWidth={1.3} />
            </div>
            <span className="art-node node-one" />
            <span className="art-node node-two" />
          </>
        )}
      </div>
      <div className="product-info">
        <span className="eyebrow">{productCategoryLabel(p)}</span>
        <h3>
          <Link prefetch={false} href={`/products/${p.slug}/`}>
            {p.name}
          </Link>
        </h3>
        <p>{p.description}</p>
        <div className="product-tags">
          {p.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="product-card-bottom">
          <div>
            <small>Service pricing</small>
            <strong>{startingPrice(p)}</strong>
          </div>
          <Link
            prefetch={false}
            href={`/products/${p.slug}/`}
            className="card-arrow"
            aria-label={`Configure ${p.name}`}
          >
            <SlidersHorizontal size={18} />
          </Link>
        </div>
        <button
          className={`compare-toggle ${compare.includes(p.slug) ? "selected" : ""}`}
          onClick={() => toggleCompare(p.slug)}
          aria-pressed={compare.includes(p.slug)}
        >
          {compare.includes(p.slug) ? (
            <Check size={14} />
          ) : (
            <GitCompareArrows size={14} />
          )}{" "}
          {compare.includes(p.slug) ? "Added to compare" : "Compare service"}
        </button>
      </div>
    </article>
  );
}
function CategoryLocation({ onChange }: { onChange: (value: string) => void }) {
  const params = useSearchParams();
  useEffect(() => {
    const sync = () =>
      onChange(
        resolveProductCategory(
          new URLSearchParams(location.search).get("category"),
        )?.id || "all",
      );
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [params, onChange]);
  return null;
}
export function Catalog({
  compact = false,
  provider,
  homepage = false,
}: {
  compact?: boolean;
  provider?: string;
  homepage?: boolean;
}) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [selectedProvider, setSelectedProvider] = useState(provider || "all");
  const { compare } = useStore();
  const reduceMotion = useReducedMotion();
  const categoryName =
    productCategories.find((c) => c.id === category)?.label || "All Products";
  function selectCategory(id: string) {
    setCategory(id);
    const url = new URL(location.href);
    if (id === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", id);
    const target = url.pathname + url.search + url.hash;
    if (target !== location.pathname + location.search + location.hash)
      history.pushState(null, "", target);
  }
  const filtered = products
    .filter(
      (p) =>
        (category === "all" || productCategoryId(p) === category) &&
        (selectedProvider === "all" || p.provider === selectedProvider) &&
        matchesProductSearch(p, query),
    )
    .sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (homepage)
        return (
          Number(a.variations.every((v) => v.priceCents === undefined)) -
          Number(b.variations.every((v) => v.priceCents === undefined))
        );
      return 0;
    });
  return (
    <>
      <Suspense fallback={null}>
        <CategoryLocation onChange={setCategory} />
      </Suspense>
      <div
        className="catalog-tabs"
        role="group"
        aria-label="Product categories"
      >
        {[
          { id: "all", label: "All Products", icon: null },
          ...productCategories,
        ].map((c) => (
          <button
            key={c.id}
            className={category === c.id ? "active" : ""}
            onClick={(event) => {
              selectCategory(c.id);
              event.currentTarget.scrollIntoView({
                block: "nearest",
                inline: "nearest",
                behavior: reduceMotion ? "instant" : "smooth",
              });
            }}
            aria-pressed={category === c.id}
          >
            {c.icon ? (
              <ProviderIcon id={c.icon} />
            ) : c.id === "all" ? (
              <SlidersHorizontal size={14} />
            ) : (
              <Cloud size={14} />
            )}
            {c.label}
          </button>
        ))}
      </div>
      {!compact && (
        <div className="catalog-controls">
          <div className="inline-search">
            <Search size={17} />
            <label className="sr-only" htmlFor="catalog-search">
              Search products
            </label>
            <input
              id="catalog-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products or providers"
            />
          </div>
          {!provider && (
            <label className="select-label">
              <span className="sr-only">Provider</span>
              <select
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value)}
              >
                <option value="all">All providers</option>
                {providers.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="select-label">
            <span className="sr-only">Sort services</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="featured">Featured first</option>
              <option value="name">Name: A–Z</option>
            </select>
          </label>
        </div>
      )}
      <div className="catalog-status">
        <span>
          {filtered.length} {filtered.length === 1 ? "product" : "products"}{" "}
          {category !== "all" && `in ${categoryName}`}
        </span>
        <span>Scope first. Pricing before payment.</span>
      </div>
      <motion.div
        className="product-grid"
        key={category}
        initial={false}
        animate={reduceMotion ? {} : { opacity: [0.8, 1] }}
        transition={{ duration: 0.18 }}
      >
        {filtered.map((p) =>
          homepage ? (
            <HomeProductCard key={p.slug} product={p} />
          ) : (
            <ProductCard key={p.slug} product={p} />
          ),
        )}
      </motion.div>
      {filtered.length === 0 && (
        <div className="empty-state">
          <Search size={32} />
          <h3>No products found</h3>
          <p>
            No published products match these filters. Try another category or
            clear your search.
          </p>
          <button
            className="btn secondary"
            onClick={() => {
              setQuery("");
              selectCategory("all");
              setSelectedProvider(provider || "all");
            }}
          >
            Reset filters <X size={15} />
          </button>
        </div>
      )}
      {compact && (
        <div className="catalog-more">
          <Link
            prefetch={false}
            className="text-link"
            href={
              category === "all"
                ? "/catalog/"
                : `/catalog/?category=${category}`
            }
          >
            View the complete marketplace{" "}
          </Link>
          <span>Browse cloud products by platform</span>
        </div>
      )}
      {compare.length > 0 && !compact && (
        <div className="compare-bar">
          <GitCompareArrows size={18} />
          <span>{compare.length} of 3 services selected</span>
          <Link prefetch={false} href="/compare/" className="btn primary">
            Compare services{" "}
          </Link>
        </div>
      )}
    </>
  );
}
