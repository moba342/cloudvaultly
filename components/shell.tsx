"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Search,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  GitCompareArrows,
  Layers,
  Command,
  Cloud,
  Headphones,
} from "lucide-react";
import { products, providers } from "@/lib/catalog";
import { useStore } from "./store";
export function Logo() {
  return (
    <Link prefetch={false} href="/" className="logo" aria-label="Saphry home">
      <span className="brand-mark">
        <Layers size={22} strokeWidth={2} />
      </span>
      saphry<span className="logo-dot">.</span>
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
  const [providerOpen, setProviderOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    setMobile(false);
    setProviderOpen(false);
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
              setProviderOpen(false);
            }
          }}
        >
          <Logo />
          <nav
            className={mobile ? "main-nav open" : "main-nav"}
            aria-label="Main navigation"
          >
            <Link
              prefetch={false}
              href="/catalog/"
              aria-current={pathname === "/catalog/" ? "page" : undefined}
            >
              Marketplace
            </Link>
            <div className="provider-menu">
              <button
                aria-expanded={providerOpen}
                onClick={() => setProviderOpen((v) => !v)}
              >
                Providers <ChevronDown size={13} />
              </button>
              {providerOpen && (
                <div className="provider-popover">
                  {providers.map((p) => (
                    <Link
                      prefetch={false}
                      key={p.slug}
                      href={`/providers/${p.slug}/`}
                    >
                      <ProviderIcon id={p.icon} />
                      <span>{p.name}</span>
                    </Link>
                  ))}
                  <Link prefetch={false} href="/providers/">
                    See all providers{" "}
                  </Link>
                </div>
              )}
            </div>
            <Link prefetch={false} href="/catalog/?category=AI+%26+APIs">
              AI & APIs
            </Link>
            <Link prefetch={false} href="/contact/">
              Support
            </Link>
          </nav>
          <div className="nav-actions">
            <button
              className="search-trigger"
              onClick={() => setSearch(true)}
              aria-label="Search services"
            >
              <Search size={16} />
              <span>Search</span>
              <kbd>⌘ K</kbd>
            </button>
            <Link
              prefetch={false}
              className="icon-button compare-nav"
              href="/compare/"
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
              placeholder="Search cloud services, providers, and APIs…"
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
              .filter((p) =>
                `${p.name} ${p.category} ${p.description} ${p.provider}`
                  .toLowerCase()
                  .includes(query.toLowerCase()),
              )
              .map((p) => (
                <Link
                  prefetch={false}
                  key={p.slug}
                  href={`/products/${p.slug}/`}
                  onClick={() => setSearch(false)}
                >
                  <ProviderIcon id={p.provider} />
                  <span>
                    {p.name}
                    <small>{p.category}</small>
                  </span>
                </Link>
              ))}
            {!products.some((p) =>
              `${p.name} ${p.category} ${p.description} ${p.provider}`
                .toLowerCase()
                .includes(query.toLowerCase()),
            ) && (
              <p className="empty">
                No matching services. Try “hosting” or “AI”.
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
            <Logo />
            <p>
              Cloud infrastructure.
              <br />
              Considered from every angle.
            </p>
            <Link prefetch={false} href="/contact/" className="footer-support">
              <Headphones size={16} /> Talk to support{" "}
            </Link>
          </div>
          <div>
            <h3>Marketplace</h3>
            <Link prefetch={false} href="/catalog/">
              All services
            </Link>
            <Link prefetch={false} href="/catalog/?category=GPU+infrastructure">
              GPU infrastructure
            </Link>
            <Link prefetch={false} href="/catalog/?category=AI+%26+APIs">
              AI & APIs
            </Link>
            <Link prefetch={false} href="/compare/">
              Compare services
            </Link>
          </div>
          <div>
            <h3>Cloud providers</h3>
            {providers.slice(0, 4).map((p) => (
              <Link
                prefetch={false}
                key={p.slug}
                href={`/providers/${p.slug}/`}
              >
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
          <span>© 2026 Saphry</span>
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
