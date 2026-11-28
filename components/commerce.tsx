"use client";
import { providerPath } from "@/lib/routes.mjs";

import { productPath } from "@/lib/routes.mjs";

import { SITE_ORIGIN } from "@/lib/site-origin";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SEOEditorial } from "./seo-editorial";
import contact from "@/data/contact.json";
import {
  TelegramLogo,
  ChatCircle as ContactChatCircle,
  Headset as ContactHeadset,
  FileText as ContactFileText,
  DownloadSimple as ContactDownload,
} from "@phosphor-icons/react";
import { seoFor } from "@/lib/seo-keywords";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ShieldCheck,
  ShoppingBag,
  GitCompareArrows,
  Trash2,
  Minus,
  Plus,
  FileText,
  Download,
  Mail,
  Headphones,
  MessageCircle,
  Search,
  Clock3,
  Cloud,
  ChevronRight,
} from "lucide-react";
import { products, providerFor, type Product, faqs } from "@/lib/catalog";
import { useStore } from "./store";
import { ProviderIcon } from "./shell";
import { ProductCard, serviceIcons } from "./catalog";
import { CheckoutDisclosures } from "./checkout-disclosures";
import { PaymentMethod } from "./payment-method";
import { productCategoryLabel } from "@/lib/product-categories";
import {
  formatUSD,
  linePrice,
  requestPricing,
  startingPrice,
} from "@/lib/pricing";
export function Breadcrumb({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  const pathname = usePathname();
  const origin = SITE_ORIGIN;
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ label: "Home", href: "/" }, ...items].map(
      (item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.label,
        item: new URL(item.href || pathname, origin).href,
      }),
    ),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data).replace(/</g, "\u003c"),
        }}
      />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link prefetch={false} href="/">
          Home
        </Link>
        {items.map((i, n) => (
          <span key={n}>
            <ChevronRight size={12} />
            {i.href ? (
              <Link prefetch={false} href={i.href}>
                {i.label}
              </Link>
            ) : (
              <span aria-current="page">{i.label}</span>
            )}
          </span>
        ))}
      </nav>
    </>
  );
}
export function ProductDetail({ product: p }: { product: Product }) {
  const [variation, setVariation] = useState(p.variations[0].id);
  const { add, compare, toggleCompare } = useStore();
  const Icon = serviceIcons[p.icon];
  const selected = p.variations.find((v) => v.id === variation)!;
  return (
    <>
      <div className="wrap">
        <Breadcrumb
          items={[
            { label: "Marketplace", href: "/cloud-service-pricing/" },
            { label: p.name },
          ]}
        />
        <div className="product-detail">
          <div className="product-detail-visual">
            <div className="detail-art" aria-hidden="true">
              {p.image ? (
                <img
                  className="product-illustration"
                  src={p.image}
                  alt=""
                  width={768}
                  height={512}
                  fetchPriority="high"
                  decoding="async"
                />
              ) : (
                <>
                  <div className="detail-art-ring" />
                  <div className="detail-art-ring second" />
                  <div className="detail-art-core">
                    <Icon size={100} strokeWidth={0.7} />
                  </div>
                  <span className="detail-art-label">
                    {productCategoryLabel(p)}
                  </span>
                  <ProviderIcon id={p.provider} />
                </>
              )}
            </div>
            <div className="detail-scope">
              <ShieldCheck size={18} />
              <div>
                <strong>Scope confirmed before payment</strong>
                <p>
                  Configuration, pricing, and availability are reviewed for your
                  project.
                </p>
              </div>
            </div>
          </div>
          <div className="product-detail-copy">
            <Link
              prefetch={false}
              href={providerPath(p.provider)}
              className="detail-provider"
            >
              <ProviderIcon id={p.provider} />
              {providerFor(p.provider).name}
            </Link>
            <span className="eyebrow blue">{productCategoryLabel(p)}</span>
            <h1>{p.name}</h1>
            <p className="detail-description">{p.description}</p>
            <div className="detail-price">
              <strong>
                {selected.priceCents === undefined
                  ? "Request a quote"
                  : formatUSD(selected.priceCents)}
              </strong>
              <span>
                {selected.priceCents === undefined
                  ? "Pricing depends on your configuration and scope."
                  : "USD · Listed configuration price. Usage, tax, and delivery confirmed separately."}
              </span>
            </div>
            <fieldset className="variation-fieldset">
              <legend>Select your configuration</legend>
              {p.variations.map((v) => (
                <label
                  key={v.id}
                  className={`variation ${variation === v.id ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="variation"
                    value={v.id}
                    checked={variation === v.id}
                    onChange={() => setVariation(v.id)}
                  />
                  <span>
                    <strong>{v.name}</strong>
                    {v.priceCents !== undefined && (
                      <span className="variation-price">
                        {formatUSD(v.priceCents)}
                      </span>
                    )}
                    <small>{v.description}</small>
                  </span>
                  <span className="radio-indicator">
                    {variation === v.id && <Check size={12} />}
                  </span>
                </label>
              ))}
            </fieldset>
            <div className="detail-actions">
              <button
                className="btn primary"
                onClick={() => add(p.slug, variation)}
              >
                <ShoppingBag size={17} /> Add to request
              </button>
              <button
                className="btn secondary"
                onClick={() => toggleCompare(p.slug)}
                aria-pressed={compare.includes(p.slug)}
              >
                <GitCompareArrows size={17} />
                {compare.includes(p.slug)
                  ? "Added to compare"
                  : "Compare service"}
              </button>
            </div>
            <p className="detail-delivery">
              <Clock3 size={15} /> Availability and delivery confirmed in your
              quote.
            </p>
          </div>
        </div>
        <div className="product-specs">
          <div>
            <p className="eyebrow blue">THE DETAILS</p>
            <h2>Technical specifications</h2>
            <p>A starting point for your service scope.</p>
          </div>
          <dl>
            {p.specs.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
            <div>
              <dt>Selected configuration</dt>
              <dd>{p.variations.find((v) => v.id === variation)?.name}</dd>
            </div>
            <div>
              <dt>Service pricing</dt>
              <dd>
                {selected.priceCents === undefined
                  ? "Quote required"
                  : `${formatUSD(selected.priceCents)} USD`}
              </dd>
            </div>
          </dl>
        </div>
        <div className="related-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow blue">KEEP BUILDING</p>
              <h2>Related services</h2>
            </div>
            <Link
              prefetch={false}
              href="/cloud-service-pricing/"
              className="text-link"
            >
              View all services
            </Link>
          </div>
          <div className="product-grid">
            {products
              .filter((x) => x.slug !== p.slug)
              .sort(
                (a, b) =>
                  Number(b.provider === p.provider) -
                  Number(a.provider === p.provider),
              )
              .slice(0, 3)
              .map((x) => (
                <ProductCard key={x.slug} product={x} />
              ))}
          </div>
        </div>
      </div>
    </>
  );
}
export function Comparison() {
  const seo = seoFor("/compare-cloud-service-prices/");
  const { compare, toggleCompare } = useStore();
  const chosen = products.filter((p) => compare.includes(p.slug));
  return (
    <div className="wrap page-body">
      <Breadcrumb items={[{ label: "Compare services" }]} />
      <PageHeading
        label="MAKE AN INFORMED CHOICE"
        title={seo.h1}
        description={[seo.openingParagraph, seo.editorialContext]
          .filter(Boolean)
          .join(" ")}
      />
      {chosen.length === 0 ? (
        <Empty
          icon="compare"
          title="Start with a few services"
          text="Add services from the marketplace to compare providers and technical scope."
        />
      ) : (
        <>
          <div className="comparison-scroll">
            <table className="comparison-table">
              <caption className="sr-only">
                Selected cloud services comparison
              </caption>
              <thead>
                <tr>
                  <th scope="col">Service details</th>
                  {chosen.map((p) => (
                    <th scope="col" key={p.slug}>
                      <ProviderIcon id={p.provider} />
                      <h2>{p.name}</h2>
                      <button
                        className="text-link"
                        onClick={() => toggleCompare(p.slug)}
                      >
                        Remove service
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  "Provider",
                  "Category",
                  "Pricing",
                  "Availability",
                  "Configuration",
                ].map((row) => (
                  <tr key={row}>
                    <th scope="row">{row}</th>
                    {chosen.map((p) => (
                      <td key={p.slug}>
                        {row === "Provider"
                          ? providerFor(p.provider).name
                          : row === "Category"
                            ? productCategoryLabel(p)
                            : row === "Pricing"
                              ? startingPrice(p)
                              : row === "Availability"
                                ? "Confirmed in quote"
                                : p.variations.map((v) => v.name).join(" / ")}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row">Next step</th>
                  {chosen.map((p) => (
                    <td key={p.slug}>
                      <Link
                        prefetch={false}
                        className="btn primary"
                        href={productPath(p.slug)}
                      >
                        Configure service
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          {chosen.length < 3 && (
            <Link
              prefetch={false}
              className="btn secondary mt-8"
              href="/cloud-service-pricing/"
            >
              Add another service <Plus size={16} />
            </Link>
          )}
        </>
      )}
      <SEOEditorial url="/compare-cloud-service-prices/" />
    </div>
  );
}
export function PageHeading({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-heading">
      <p className="eyebrow blue">{label}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
function Empty({
  icon = "cart",
  title,
  text,
}: {
  icon?: string;
  title: string;
  text: string;
}) {
  return (
    <div className="empty-state">
      {icon === "compare" ? (
        <GitCompareArrows size={38} />
      ) : (
        <ShoppingBag size={38} />
      )}
      <h2>{title}</h2>
      <p>{text}</p>
      <Link
        prefetch={false}
        href="/cloud-service-pricing/"
        className="btn primary"
      >
        Browse services
      </Link>
    </div>
  );
}
function RequestSummary() {
  const { lines } = useStore();
  const pricing = requestPricing(lines);
  return (
    <aside className="request-summary">
      <h2>Request summary</h2>
      <div className="summary-row">
        <span>Configurations</span>
        <strong>{lines.length}</strong>
      </div>
      <div className="summary-row">
        <span>Total quantity</span>
        <strong>{lines.reduce((s, i) => s + i.quantity, 0)}</strong>
      </div>
      <div className="summary-price">
        <span>Service total</span>
        <strong>
          {pricing.quoteRequired
            ? pricing.subtotalCents
              ? `${formatUSD(pricing.subtotalCents)} + quote`
              : "Quote required"
            : formatUSD(pricing.subtotalCents)}
        </strong>
        <p>
          Listed configuration subtotal in USD. Unpriced services, usage, tax,
          and delivery require confirmation.
        </p>
      </div>
      <div className="summary-assurance">
        <ShieldCheck size={19} />
        <span>No charges at this stage.</span>
      </div>
    </aside>
  );
}
export function Cart() {
  const { lines, remove, quantity, ready } = useStore();
  return (
    <div className="wrap page-body">
      <Breadcrumb items={[{ label: "Your cart" }]} />
      <PageHeading
        label="YOUR CLOUD, CONFIGURED"
        title="Your shopping cart."
        description="Review your selected configurations and continue to checkout."
      />
      {!ready ? (
        <p role="status">Loading your request…</p>
      ) : lines.length === 0 ? (
        <Empty
          title="Your next build starts here"
          text="Choose a service and configuration to add it to your request."
        />
      ) : (
        <div className="commerce-layout">
          <div>
            <div className="cart-lines">
              {lines.map((l) => {
                const p = products.find((p) => p.slug === l.slug)!;
                return (
                  <article
                    className="cart-line"
                    key={`${l.slug}:${l.variation}`}
                  >
                    <ProviderIcon id={p.provider} />
                    <div className="cart-line-copy">
                      <Link prefetch={false} href={productPath(p.slug)}>
                        <h2>{p.name}</h2>
                      </Link>
                      <p>
                        {p.variations.find((v) => v.id === l.variation)?.name}
                      </p>
                      <strong>
                        {linePrice(l) === undefined
                          ? "Quote required"
                          : `${formatUSD(linePrice(l)!)} each · ${formatUSD(linePrice(l)! * l.quantity)}`}
                      </strong>
                    </div>
                    <div className="quantity-control">
                      <button
                        aria-label={`Decrease ${p.name} quantity`}
                        disabled={l.quantity <= 1}
                        onClick={() =>
                          quantity(l.slug, l.variation, l.quantity - 1)
                        }
                      >
                        <Minus size={13} />
                      </button>
                      <span aria-label={`Quantity ${l.quantity}`}>
                        {l.quantity}
                      </span>
                      <button
                        aria-label={`Increase ${p.name} quantity`}
                        disabled={l.quantity >= 99}
                        onClick={() =>
                          quantity(l.slug, l.variation, l.quantity + 1)
                        }
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <button
                      className="icon-button remove"
                      aria-label={`Remove ${p.name}`}
                      onClick={() => remove(l.slug, l.variation)}
                    >
                      <Trash2 size={17} />
                    </button>
                  </article>
                );
              })}
            </div>
            <Link
              prefetch={false}
              href="/cloud-service-pricing/"
              className="text-link mt-8"
            >
              Continue browsing services
            </Link>
          </div>
          <div>
            <RequestSummary />
            <Link
              prefetch={false}
              className="btn primary full mt-6"
              href="/checkout/"
            >
              Continue to checkout
            </Link>
            <p className="under-button">
              Review eligibility and payment details at checkout.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
function download(name: string, value: string) {
  const url = URL.createObjectURL(
    new Blob([value], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function Checkout() {
  const { lines, ready } = useStore();
  const [downloaded, setDownloaded] = useState(false);
  const [error, setError] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const requirements = String(data.get("requirements") || "").trim();
    if (name && name.length < 2) {
      setError("Name: enter at least two characters.");
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Email: enter a valid email address.");
      return;
    }
    const body = [
      "Saphry — Quote request draft",
      `Name: ${name || "Not provided"}`,
      `Email: ${email || "Not provided"}`,
      `Company: ${data.get("company") || "Not provided"}`,
      "",
      ...lines.map((l) => {
        const p = products.find((p) => p.slug === l.slug)!;
        const price = linePrice(l);
        return `${p.name} / ${p.variations.find((v) => v.id === l.variation)?.name} / Quantity: ${l.quantity} / ${price === undefined ? "Quote required" : `Unit: ${formatUSD(price)} USD / Line: ${formatUSD(price * l.quantity)} USD`}`;
      }),
      "",
      `Requirements: ${requirements || "Not provided"}`,
      "",
      `Listed configuration subtotal: ${formatUSD(requestPricing(lines).subtotalCents)} USD. ${requestPricing(lines).quoteRequired ? "Additional services require a quote. " : ""}Usage, tax, availability, and delivery require confirmation. No payment has been collected.`,
      "This is a downloaded local draft. It has not been sent or accepted.",
    ].join("\n");
    download("saphry-quote-request.txt", body);
    setDownloaded(true);
  }
  return (
    <div className="wrap page-body">
      <Breadcrumb
        items={[{ label: "Cart", href: "/cart/" }, { label: "Quote request" }]}
      />
      <PageHeading
        label="REVIEW YOUR REQUEST"
        title="Let’s scope your next build."
        description="Prepare your requirements so pricing and availability can be reviewed."
      />
      {!ready ? (
        <p>Loading your request…</p>
      ) : lines.length === 0 ? (
        <Empty
          title="Add your first service"
          text="Choose a service configuration before preparing a quote request."
        />
      ) : (
        <div className="commerce-layout">
          <form className="form-panel" onSubmit={submit}>
            <h2>Your project details</h2>
            <div className="form-row">
              <label>
                Full name <span className="muted">(optional)</span>
                <input name="name" minLength={2} autoComplete="name" />
              </label>
              <label>
                Email address <span className="muted">(optional)</span>
                <input name="email" type="email" autoComplete="email" />
              </label>
            </div>
            <label>
              Company <span className="muted">(optional)</span>
              <input name="company" autoComplete="organization" />
            </label>
            <label>
              Project requirements <span className="muted">(optional)</span>
              <textarea
                name="requirements"
                rows={5}
                placeholder="Workload, preferred region, capacity, and delivery requirements"
              />
            </label>
            <p className="field-note">
              Keep passwords, API keys, and identity documents out of your
              request.
            </p>
            <PaymentMethod />
            <CheckoutDisclosures />
            {error && (
              <p role="alert" className="form-error">
                {error}
              </p>
            )}
            <button className="btn primary" type="submit">
              <Download size={17} />
              Download quote request
            </button>
            {downloaded && (
              <p role="status" className="success-message">
                Your request file is ready. It has not been submitted and no
                payment was collected.
              </p>
            )}
          </form>
          <div>
            <RequestSummary />
            <div className="mini-request-list">
              {lines.map((l) => (
                <div key={`${l.slug}:${l.variation}`}>
                  <span>{products.find((p) => p.slug === l.slug)?.name}</span>
                  <small>× {l.quantity}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export function Contact() {
  const seo = seoFor("/contact/");
  const [downloaded, setDownloaded] = useState(false);
  return (
    <div className="wrap page-body">
      <Breadcrumb items={[{ label: "Contact" }]} />
      <PageHeading
        label="LET’S TALK INFRASTRUCTURE"
        title={seo.h1}
        description={[seo.openingParagraph, seo.editorialContext]
          .filter(Boolean)
          .join(" ")}
      />
      <div className="contact-layout">
        <form
          className="form-panel"
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            download(
              "saphry-service-inquiry.txt",
              `Saphry service inquiry — local draft\nName: ${d.get("name")}\nEmail: ${d.get("email")}\nTopic: ${d.get("topic")}\n\n${d.get("message")}\n\nThis inquiry has not been sent.`,
            );
            setDownloaded(true);
          }}
        >
          <h2>Prepare your inquiry</h2>
          <div className="form-row">
            <label>
              Your name
              <input name="name" required minLength={2} autoComplete="name" />
            </label>
            <label>
              Email address
              <input type="email" name="email" required autoComplete="email" />
            </label>
          </div>
          <label>
            What can we help with?
            <select name="topic">
              <option>Choosing a cloud service</option>
              <option>Account setup & consulting</option>
              <option>Existing order</option>
              <option>Something else</option>
            </select>
          </label>
          <label>
            Your message
            <textarea name="message" required minLength={10} rows={5} />
          </label>
          <p className="field-note">
            Do not include passwords, API keys, or identity documents.
          </p>
          <button type="submit" className="btn primary">
            <ContactDownload size={17} aria-hidden="true" />
            Download inquiry
          </button>
          <p className="field-note">
            This saves an inquiry file on your device. You can share it with us
            on Telegram.
          </p>
          {downloaded && (
            <p role="status" className="success-message">
              Inquiry downloaded. It has not been sent.
            </p>
          )}
        </form>
        <div className="contact-sidebar">
          <div className="support-card">
            <ContactHeadset size={25} aria-hidden="true" />
            <h2>Talk to the right person</h2>
            <p>Service questions, scope reviews, and account guidance.</p>
            <a
              className="support-channel"
              href={contact.telegram.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Telegram support ${contact.telegram.label}`}
            >
              <TelegramLogo size={18} aria-hidden="true" />
              <span>Telegram support</span>
              <small>{contact.telegram.label}</small>
            </a>
            <div className="support-channel">
              <ContactChatCircle size={18} aria-hidden="true" />
              <a
                href={contact.whatsapp.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp support {contact.whatsapp.label}
              </a>
            </div>
          </div>
          <div className="support-card">
            <ContactFileText size={24} aria-hidden="true" />
            <h2>Need an answer first?</h2>
            <p>Read about pricing, cloud accounts, and service delivery.</p>
            <Link prefetch={false} href="/faq/" className="text-link">
              Read the FAQ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
export function OrderTracking() {
  const [checked, setChecked] = useState(false);
  return (
    <div className="wrap page-body">
      <Breadcrumb items={[{ label: "Order tracking" }]} />
      <PageHeading
        label="YOUR SERVICE JOURNEY"
        title="Track your order."
        description="Use the reference from your confirmed order to check delivery progress."
      />
      <div className="tracking-panel form-panel">
        <span className="tracking-icon">
          <ShoppingBag size={30} />
        </span>
        <h2>Find your order</h2>
        <p>Order tracking requires a connected order service.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setChecked(true);
          }}
        >
          <label>
            Order reference
            <input name="reference" required minLength={4} autoComplete="off" />
          </label>
          <label>
            Email used for the order
            <input type="email" name="email" required autoComplete="email" />
          </label>
          <button className="btn primary full" type="submit">
            <Search size={16} />
            Check order status
          </button>
        </form>
        {checked && (
          <div className="notice-panel" role="status">
            <Clock3 size={22} />
            <p>
              Live order lookup is not connected. No order records were
              searched. A downloaded quote request is not an order.
            </p>
          </div>
        )}
        <Link prefetch={false} className="text-link" href="/contact/">
          Get help with an order
        </Link>
      </div>
    </div>
  );
}
export function FAQPage() {
  const seo = seoFor("/faq/");
  return (
    <div className="wrap page-body">
      <Breadcrumb items={[{ label: "FAQ" }]} />
      <PageHeading
        label="BEFORE YOU COMMIT"
        title={seo.h1}
        description={[seo.openingParagraph, seo.editorialContext]
          .filter(Boolean)
          .join(" ")}
      />
      <div className="full-faq">
        {faqs.map(([q, a]) => (
          <article key={q}>
            <h2>{q}</h2>
            <p>{a}</p>
          </article>
        ))}
      </div>
      <div className="consulting-band">
        <Headphones size={25} />
        <div>
          <h2>Still have a question?</h2>
          <p>Tell us about the service or workload you have in mind.</p>
        </div>
        <Link prefetch={false} href="/contact/" className="btn secondary">
          Contact support
        </Link>
      </div>
    </div>
  );
}
