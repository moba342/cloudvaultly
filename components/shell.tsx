"use client";
import contact from "@/data/contact.json";
import { TelegramLogo as FooterTelegramLogo } from "@phosphor-icons/react";
import { providerPath } from "@/lib/routes.mjs";

import { productPath } from "@/lib/routes.mjs";

import Link from "next/link";
import brandStyles from "./branding.module.css";
import providerLogoManifest from "@/public/assets/logos/manifest.json";
import providerLogoStyles from "./provider-logo.module.css";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Search,
  ShoppingBag,
  Menu,
  X,
  GitCompareArrows,
  Command,
  Cloud,
  Headphones,
} from "lucide-react";
import { products, providers } from "@/lib/catalog";
import { useStore } from "./store";
import {
  matchesProductSearch,
  productCategoryLabel,
} from "@/lib/product-categories";
export function Logo({
  variant = "header",
}: {
  variant?: "header" | "footer";
}) {
  return (
    <Link
      prefetch={false}
      href="/"
      className={`logo ${brandStyles.logo}`}
      aria-label="CloudVaultly home"
    >
      <img
        className={brandStyles.image}
        src={`/assets/branding/cloudvaultly-${variant}.svg`}
        alt=""
        width={323}
        height={64}
        loading={variant === "footer" ? "lazy" : "eager"}
        decoding="async"
        fetchPriority={variant === "header" ? "high" : undefined}
      />
    </Link>
  );
}
export function Header() {
  useEffect(() => {
    import("@/lib/animations/vendor/motion.mjs")
      .then((module) => module.refresh())
      .catch((error: unknown) => {
        console.error("Could not initialize the motion layer", error);
      });
  }, []);
  const pathname = usePathname();
  const { lines, compare } = useStore();
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    setMobile(false);
    setSearch(false);
  }, [pathname]);
  useEffect(() => {
    if (search) {
      dialog.current?.showModal();
      input.current?.focus();
    } else dialog.current?.close();
  }, [search]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearch((s) => !s);
      }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="site-header nav">
        <div
          className="wrap nav-bar"
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a")) {
              setMobile(false);
            }
          }}
        >
          <Logo />
          <nav
            className={mobile ? "main-nav open" : "main-nav"}
            id="main-navigation"
            aria-label="Main navigation"
          >
            {[
              ["Home", "/"],
              ["All Products", "/cloud-service-pricing/"],
              ["Product Categories", "/shop-cloud-services-by-category/"],
              ["Compare", "/compare-cloud-service-prices/"],
              ["Guides", "/cloud-service-buying-guide/"],
              ["FAQ", "/faq/"],
              ["Contact Us", "/contact/"],
            ].map(([label, href]) => (
              <Link
                key={href}
                prefetch={false}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="nav-actions">
            <button
              className="search-trigger"
              onClick={() => setSearch(true)}
              aria-label="Search products"
            >
              <Search size={16} />
              <span>Search</span>
              <kbd>⌘ K</kbd>
            </button>
            <Link
              prefetch={false}
              className="icon-button compare-nav"
              href="/compare-cloud-service-prices/"
              aria-label={`Compare ${compare.length} services`}
            >
              <GitCompareArrows size={19} />
              {compare.length > 0 && (
                <span className="count">{compare.length}</span>
              )}
            </Link>
            <Link
              prefetch={false}
              href="/cart/"
              className="cart-button"
              aria-label={`Cart, ${lines.reduce((s, l) => s + l.quantity, 0)} configurations`}
            >
              <ShoppingBag size={17} />
              <span className="cart-label">Cart</span>
              <span className="cart-count">
                {lines.reduce((s, l) => s + l.quantity, 0)}
              </span>
            </Link>
            <button
              className="icon-button mobile-toggle"
              onClick={() => setMobile((v) => !v)}
              aria-expanded={mobile}
              aria-controls="main-navigation"
              aria-label={mobile ? "Close menu" : "Open menu"}
            >
              {mobile ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <dialog
        ref={dialog}
        className="search-dialog"
        aria-label="Search the marketplace"
        onCancel={() => setSearch(false)}
        onClick={(e) => {
          if (e.target === dialog.current) setSearch(false);
        }}
      >
        <div className="search-panel">
          <div className="search-input">
            <Search size={20} />
            <label className="sr-only" htmlFor="global-search">
              Search the marketplace
            </label>
            <input
              ref={input}
              id="global-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cloud products, providers, and configurations…"
            />
            <button
              className="icon-button"
              onClick={() => setSearch(false)}
              aria-label="Close search"
            >
              <X size={18} />
            </button>
          </div>
          <p className="search-note">
            {query ? "Matching services" : "Find your next service"}
          </p>
          <div className="search-results">
            {products
              .filter((p) => matchesProductSearch(p, query))
              .map((p) => (
                <Link
                  prefetch={false}
                  key={p.slug}
                  href={productPath(p.slug)}
                  onClick={() => setSearch(false)}
                >
                  <ProviderIcon id={p.provider} />
                  <span>
                    {p.name}
                    <small>{productCategoryLabel(p)}</small>
                  </span>
                </Link>
              ))}
            {!products.some((p) => matchesProductSearch(p, query)) && (
              <p className="empty">
                No matching products. Try “AWS” or “Azure”.
              </p>
            )}
          </div>
          <div className="search-foot">
            <Command size={12} /> K to open <span>Esc to close</span>
          </div>
        </div>
      </dialog>
    </>
  );
}
export function ProviderIcon({
  id,
  className = "",
}: {
  id: string;
  className?: string;
}) {
  const provider = providers.find((p) => p.slug === id);
  const asset = providerLogoManifest.providers.find((p) => p.id === id)?.asset;
  if (asset) {
    const downloaded =
      providerLogoManifest.providers.find((p) => p.id === id)?.status ===
      "authentic-provider-asset-downloaded";
    return (
      <span
        className={`provider-icon ${id} ${downloaded ? providerLogoStyles.downloaded : ""} ${className}`}
        aria-hidden="true"
        data-provider-logo={id}
      >
        <img
          src={asset}
          loading="lazy"
          decoding="async"
          alt=""
          width="32"
          height="32"
        />
      </span>
    );
  }
  if (provider && "monogram" in provider) {
    return (
      <span
        className={`provider-icon provider-monogram ${className}`}
        aria-hidden="true"
      >
        {provider.monogram}
      </span>
    );
  }
  return (
    <span className={`provider-icon ${id} ${className}`}>
      <img
        src={`/icons/${id}.svg`}
        loading="lazy"
        decoding="async"
        alt=""
        width="32"
        height="32"
      />
    </span>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-main">
          <div className="footer-brand">
            <Logo variant="footer" />
            <p>
              Cloud infrastructure.
              <br />
              Considered from every angle.
            </p>
            <a
              href={contact.telegram.url}
              className="footer-support"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Telegram support ${contact.telegram.label}`}
            >
              <FooterTelegramLogo size={16} aria-hidden="true" /> Telegram
              support
            </a>
          </div>
          <div>
            <h3>Marketplace</h3>
            <Link prefetch={false} href="/cloud-service-pricing/">
              All Products
            </Link>
            <Link prefetch={false} href="/cloud-service-pricing/?category=aws">
              AWS
            </Link>
            <Link
              prefetch={false}
              href="/cloud-service-pricing/?category=azure"
            >
              Microsoft Azure
            </Link>
            <Link prefetch={false} href="/compare-cloud-service-prices/">
              Compare services
            </Link>
          </div>
          <div>
            <h3>Cloud providers</h3>
            {providers.slice(0, 4).map((p) => (
              <Link prefetch={false} key={p.slug} href={providerPath(p.slug)}>
                {p.name}
              </Link>
            ))}
          </div>
          <div>
            <h3>Resources</h3>
            <Link prefetch={false} href="/faq/">
              Help & FAQ
            </Link>
            <Link prefetch={false} href="/orders/">
              Track an order
            </Link>
            <Link prefetch={false} href="/contact/">
              Contact us
            </Link>
            <Link prefetch={false} href="/policies/refunds/">
              Refund policy
            </Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 CloudVaultly</span>
          <div>
            <Link prefetch={false} href="/policies/privacy/">
              Privacy
            </Link>
            <Link prefetch={false} href="/policies/terms/">
              Terms of service
            </Link>
          </div>
          <span className="independent">
            Independent cloud services marketplace
          </span>
        </div>
        <p className="trademark">
          Product names and logos are trademarks of their owners. No provider
          affiliation or endorsement is implied.
        </p>
      </div>
    </footer>
  );
}
