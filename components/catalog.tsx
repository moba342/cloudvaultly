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
  Cloud,
  Cpu,
  Sparkles,
  Server,
  ShieldCheck,
  Search,
  SlidersHorizontal,
  GitCompareArrows,
  X,
} from "lucide-react";
import { products, providers } from "@/lib/catalog";
import { ProviderIcon } from "./shell";
import { useStore } from "./store";
import { HomeProductCard } from "./home-product-card";
import { ProductCard } from "./product-card";
export const serviceIcons = {
  cloud: Cloud,
  cpu: Cpu,
  sparkles: Sparkles,
  server: Server,
  shield: ShieldCheck,
};
export { ProductCard } from "./product-card";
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
                ? "/cloud-service-pricing/"
                : `/cloud-service-pricing/?category=${category}`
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
          <Link
            prefetch={false}
            href="/compare-cloud-service-prices/"
            className="btn primary"
          >
            Compare services{" "}
          </Link>
        </div>
      )}
    </>
  );
}
