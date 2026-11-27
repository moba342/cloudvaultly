"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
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
import {
  products,
  categories,
  providers,
  providerFor,
  type Product,
} from "@/lib/catalog";
import { ProviderIcon } from "./shell";
import { useStore } from "./store";
import { startingPrice } from "@/lib/pricing";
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
        <span className="eyebrow">{p.category}</span>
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
export function Catalog({
  compact = false,
  provider,
}: {
  compact?: boolean;
  provider?: string;
}) {
  const [category, setCategory] = useState("All services");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [selectedProvider, setSelectedProvider] = useState(provider || "all");
  const { compare } = useStore();
  useEffect(() => {
    const c = new URLSearchParams(location.search).get("category");
    if (c && categories.includes(c as (typeof categories)[number]))
      setCategory(c);
  }, []);
  const filtered = products
    .filter(
      (p) =>
        (category === "All services" || p.category === category) &&
        (selectedProvider === "all" || p.provider === selectedProvider) &&
        `${p.name} ${p.description} ${p.tags.join(" ")} ${providerFor(p.provider).name}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : 0));
  return (
    <>
      <div className="catalog-tabs" aria-label="Service categories">
        {["All services", ...categories].map((c, i) => (
          <button
            key={c}
            className={category === c ? "active" : ""}
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
          >
            {i === 0 ? (
              <SlidersHorizontal size={14} />
            ) : i === 1 ? (
              <Cloud size={14} />
            ) : i === 2 ? (
              <Sparkles size={14} />
            ) : i === 3 ? (
              <Cpu size={14} />
            ) : i === 4 ? (
              <Server size={14} />
            ) : (
              <ShieldCheck size={14} />
            )}{" "}
            {c}
          </button>
        ))}
      </div>
      {!compact && (
        <div className="catalog-controls">
          <div className="inline-search">
            <Search size={17} />
            <label className="sr-only" htmlFor="catalog-search">
              Search services
            </label>
            <input
              id="catalog-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services or providers"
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
          {filtered.length} services{" "}
          {category !== "All services" && `in ${category}`}
        </span>
        <span>Scope first. Pricing before payment.</span>
      </div>
      <div className="product-grid">
        {(compact ? filtered.slice(0, 3) : filtered).map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="empty-state">
          <Search size={32} />
          <h3>No services found</h3>
          <p>Try a different category, provider, or search term.</p>
          <button
            className="btn secondary"
            onClick={() => {
              setQuery("");
              setCategory("All services");
              setSelectedProvider(provider || "all");
            }}
          >
            Reset filters <X size={15} />
          </button>
        </div>
      )}
      {compact && (
        <div className="catalog-more">
          <Link prefetch={false} className="text-link" href="/catalog/">
            View the complete marketplace{" "}
          </Link>
          <span>Cloud computing · AI · Hosting · Consulting</span>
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
