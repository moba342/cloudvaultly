import { SEOEditorial } from "@/components/seo-editorial";
import { providerPath } from "@/lib/routes.mjs";
import { productPath } from "@/lib/routes.mjs";
import { AvailabilityBadge } from "@/components/availability-badge";
import { getAvailability } from "@/lib/availability";
import Link from "next/link";
import { seoFor } from "@/lib/seo-keywords";
import {
  Layers,
  ShieldCheck,
  Clock3,
  ArrowUpRight,
  Cpu,
  Database,
  ListChecks,
  CircleDollarSign,
  Check,
  Cloud,
} from "lucide-react";
import { products, providerFor, type Product } from "@/lib/catalog";
import {
  productCategoryId,
  productCategoryLabel,
} from "@/lib/product-categories";
import { configurationFacts } from "@/lib/product-configuration.mjs";
import { formatUSD } from "@/lib/pricing";
import { Breadcrumb } from "@/components/commerce";
import { ProviderIcon } from "@/components/shell";
import { ProductCard } from "@/components/catalog";
import { StudioConfigurator, HeroPurchase } from "./studio-configurator";
import {
  ProductVisual,
  ProductEditorial,
  ProductSectionNavigation,
} from "./product-experience";
import styles from "./studio.module.css";

export function ConfigurationStudio({ product }: { product: Product }) {
  const provider = providerFor(product.provider);
  const seo = seoFor(productPath(product.slug));
  const attributes = [
    ...new Set(
      product.variations.flatMap((v) =>
        configurationFacts(v).map(([key]) => key),
      ),
    ),
  ];
  const listedFacts = product.variations.flatMap((v) => configurationFacts(v));
  const computeValues = listedFacts
    .filter(([key]) => key === "Compute")
    .map(([, value]) => Number(value.match(/\d+/)?.[0]));
  const number = (value: number) =>
    new Intl.NumberFormat("en-US").format(value);
  const resourceHighlight = computeValues.length
    ? `${number(Math.min(...computeValues))}${Math.max(...computeValues) !== Math.min(...computeValues) ? `–${number(Math.max(...computeValues))}` : ""} vCPU tiers`
    : listedFacts.find(([key]) => key !== "Billing")?.[1];
  const related = products
    .filter((p) => p.slug !== product.slug)
    .sort(
      (a, b) =>
        Number(b.provider === product.provider) * 2 +
        Number(productCategoryId(b) === productCategoryId(product)) -
        (Number(a.provider === product.provider) * 2 +
          Number(productCategoryId(a) === productCategoryId(product))),
    )
    .slice(0, 3);
  const faqs = [
    [
      `What does the ${product.name} price cover?`,
      product.variations.some((v) => v.priceCents !== undefined)
        ? "The displayed USD amount is the listed configuration price. Cloud usage charges are separate. Tax, delivery, availability, and the final service scope require confirmation before payment."
        : "This service is quote-only. Select a configuration and prepare your requirements so scope and pricing can be reviewed.",
    ],
    [
      "Are the listed capabilities and availability verified?",
      "Configuration names retain the supplied catalog labels. Credits, quotas, regions, and model access are subject to provider requirements and require verification. A listed configuration is not a stock or entitlement guarantee.",
    ],
    [
      "Can I purchase this configuration now?",
      "Online payments are not connected. Add a configuration to your request to prepare a local draft. Purchasing is available only after authorization, eligibility, stock, and a validated checkout are confirmed.",
    ],
    [
      "How and when is the service delivered?",
      "Delivery method and timing are agreed during scope confirmation. No delivery window is guaranteed by this page. Never include passwords, API keys, or identity documents in your request.",
    ],
  ];
  return (
    <article className={styles.studio} aria-labelledby="studio-title">
      <div className="wrap">
        <Breadcrumb
          items={[
            { label: "Marketplace", href: "/cloud-service-pricing/" },
            { label: provider.name, href: providerPath(product.provider) },
            { label: product.name },
          ]}
        />
        <StudioConfigurator
          key={product.slug}
          product={product}
          navigation={<ProductSectionNavigation />}
          overview={
            <ProductEditorial
              className={`${styles.editorial} ${styles.overviewGrid}`}
              id="product-overview"
              aria-labelledby="overview-title"
            >
              <div>
                <p className={styles.eyebrow}>THE PRODUCT, CLEARLY EXPLAINED</p>
                <h2 id="overview-title">About {product.name}</h2>
                <p className={styles.articleLead}>{product.description}</p>
                <SEOEditorial url={productPath(product.slug)} />
                <p className={styles.articleCopy}>
                  Compare {product.variations.length} listed {product.name}{" "}
                  configurations from {provider.name}. Review each
                  configuration’s price and supplied technical labels, then
                  select the option that matches your requirements.{" "}
                  {product.variations.some((v) => v.priceCents === undefined)
                    ? "This service requires a scope-based quote; no zero-price offer is implied."
                    : `Listed configuration prices start at ${formatUSD(Math.min(...product.variations.map((v) => v.priceCents ?? Infinity)))} USD, with cloud usage charges and any applicable fees considered separately.`}{" "}
                  Your selected configuration and quantity are carried into the
                  existing request cart. Availability and provider authorization
                  require confirmation before payment.
                </p>
                <div className={styles.overviewLinks}>
                  <a href="#configurations">
                    Compare {product.name} configurations{" "}
                    <ArrowUpRight size={14} />
                  </a>
                  <a href="#product-specifications">
                    View technical specifications <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>
              <aside
                className={styles.whyPanel}
                aria-label="Why choose CloudVaultly"
              >
                <div>
                  <ShieldCheck size={23} />
                  <h3>Why choose CloudVaultly?</h3>
                </div>
                <svg
                  className={styles.blueprint}
                  viewBox="0 0 240 160"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient
                      id={`blueprint-${product.slug}`}
                      x2="1"
                      y2="1"
                    >
                      <stop stopColor="#ffba35" />
                      <stop offset="1" stopColor="#ff8500" />
                    </linearGradient>
                  </defs>
                  <ellipse
                    cx="120"
                    cy="131"
                    rx="99"
                    ry="19"
                    fill="none"
                    stroke="#ff8500"
                    opacity=".2"
                  />
                  <ellipse
                    cx="120"
                    cy="131"
                    rx="75"
                    ry="11"
                    fill="#ff8500"
                    opacity=".08"
                  />
                  <path
                    d="M73 82c-24 0-31-35-7-43 6-35 54-38 68-14 27-15 58 7 53 34 22 15 9 39-13 39H85"
                    fill="#14100c"
                    stroke={`url(#blueprint-${product.slug})`}
                    strokeWidth="2"
                  />
                  <path
                    d="m83 91 37-15 37 15-37 15zm0 11 37 15 37-15m-74 12 37 15 37-15"
                    fill="#1e160d"
                    stroke="#ffba35"
                    strokeWidth="2"
                  />
                  <path
                    d="M70 71 42 89v28m129-47 27 19v28M120 43v18"
                    fill="none"
                    stroke="#a65d28"
                  />
                  <g fill="#ff8500">
                    <circle cx="42" cy="121" r="4" />
                    <circle cx="198" cy="121" r="4" />
                    <circle cx="120" cy="39" r="4" />
                  </g>
                </svg>
                <ul>
                  {[
                    "Exact catalog pricing",
                    "Separate configuration choices",
                    "Side-by-side comparison",
                    "Clear service scope",
                  ].map((text) => (
                    <li key={text}>
                      <Check size={16} />
                      {text}
                    </li>
                  ))}
                </ul>
              </aside>
            </ProductEditorial>
          }
          hero={
            <header className={styles.banner}>
              <ProductVisual>
                <div className={styles.visualHeader}>
                  <span>
                    <ProviderIcon id={product.provider} />
                    {provider.name}
                  </span>
                  <AvailabilityBadge product={product.slug} />
                </div>
                <div className={`${styles.art} detail-art`}>
                  {product.image && (
                    <img
                      src={product.image}
                      srcSet={`${product.image.replace("/products/", "/products/studio/").replace(".webp", "-320.webp")} 320w, ${product.image.replace("/products/", "/products/studio/").replace(".webp", "-480.webp")} 480w, ${product.image} 768w, ${product.image.replace("/products/", "/products/heroes/").replace(".webp", "-1536.webp")} 1536w`}
                      sizes="(max-width: 900px) calc(100vw - 40px), (max-width: 1500px) 46vw, 670px"
                      alt={`${product.name} configuration illustration`}
                      width={768}
                      height={512}
                      fetchPriority="high"
                      decoding="async"
                    />
                  )}
                </div>
              </ProductVisual>
              <div className={styles.identity}>
                <Link
                  href={providerPath(product.provider)}
                  prefetch={false}
                  className={styles.provider}
                >
                  <ProviderIcon id={product.provider} />
                  {provider.name}
                  <ArrowUpRight size={13} />
                </Link>
                <p className={styles.eyebrow}>
                  CONFIGURATION STUDIO{" "}
                  <span>/ {productCategoryLabel(product)}</span>
                </p>
                <h1 id="studio-title">{seo.h1}</h1>
                <p className={styles.description}>
                  {[seo.openingParagraph, seo.editorialContext]
                    .filter(Boolean)
                    .join(" ")}
                </p>
                <div className={styles.bannerFacts}>
                  <span>
                    <Layers size={15} />
                    {product.variations.length} configurations
                  </span>
                  <span>
                    <CircleDollarSign size={15} />
                    USD pricing
                  </span>
                  <span>
                    {resourceHighlight ? (
                      <Cpu size={15} />
                    ) : (
                      <ListChecks size={15} />
                    )}
                    {resourceHighlight || "Compare listed options"}
                  </span>
                </div>
                <HeroPurchase />
              </div>
            </header>
          }
        >
          <section
            className={styles.editorial}
            id="configuration-comparison"
            aria-labelledby="comparison-title"
          >
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>A CLOSER LOOK</p>
                <h2 id="comparison-title">Find the difference.</h2>
              </div>
              <p>
                Compare listed configurations. Unspecified details remain open
                for review.
              </p>
            </div>
            <div
              className={styles.tableScroll}
              role="region"
              aria-label="Configuration comparison"
              tabIndex={0}
            >
              <table className={styles.table}>
                <caption className="sr-only">
                  {product.name} configuration comparison. Attributes are listed
                  catalog labels, not verified entitlements.
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Configuration</th>
                    {attributes.map((key) => (
                      <th scope="col" key={key}>
                        {key}
                      </th>
                    ))}
                    <th scope="col">Price / USD</th>
                    <th scope="col">Availability</th>
                  </tr>
                </thead>
                <tbody>
                  {product.variations.map((v) => (
                    <tr key={v.id}>
                      <th scope="row">{v.name}</th>
                      {attributes.map((key) => (
                        <td key={key}>
                          {configurationFacts(v).find(
                            ([name]) => name === key,
                          )?.[1] || "Not specified"}
                        </td>
                      ))}
                      <td className={styles.tablePrice}>
                        {v.priceCents === undefined
                          ? "Quote required"
                          : formatUSD(v.priceCents)}
                      </td>
                      <td>
                        {getAvailability(product.slug, v.id).known ? (
                          <AvailabilityBadge
                            product={product.slug}
                            variation={v.id}
                          />
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section
            className={styles.editorial}
            id="product-specifications"
            aria-labelledby="specifications-title"
          >
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>THE SERVICE, IN DETAIL</p>
                <h2 id="specifications-title">
                  {product.name} specifications.
                </h2>
              </div>
              <p>{product.description}</p>
            </div>
            <dl className={styles.specifications}>
              <div>
                <dt>Cloud provider</dt>
                <dd>{provider.name}</dd>
              </div>
              <div>
                <dt>Product type</dt>
                <dd>{product.category}</dd>
              </div>
              <div>
                <dt>Configuration count</dt>
                <dd>{product.variations.length}</dd>
              </div>
              {getAvailability(product.slug).known && (
                <div>
                  <dt>Availability</dt>
                  <dd>
                    <AvailabilityBadge product={product.slug} />
                  </dd>
                </div>
              )}
              {product.specs.map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <ProductEditorial
            className={styles.editorial}
            id="product-features"
            aria-labelledby="features-title"
          >
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>BUILT AROUND YOUR REQUIREMENTS</p>
                <h2 id="features-title">Explore {product.name} features.</h2>
              </div>
              <p>
                Technical highlights reflect supplied catalog labels, not
                independently verified access or entitlements.
              </p>
            </div>
            <div className={styles.featureGrid}>
              <div>
                <Layers size={24} />
                <h3>{product.variations.length} configurations</h3>
                <p>
                  Review each named option and its exact listed price before
                  preparing your request.
                </p>
              </div>
              {attributes.slice(0, 4).map((attribute, index) => {
                const Icon = [Cpu, Database, Cloud, ListChecks][index];
                const values = [
                  ...new Set(
                    product.variations.flatMap((v) =>
                      configurationFacts(v)
                        .filter(([key]) => key === attribute)
                        .map(([, value]) => value),
                    ),
                  ),
                ];
                return (
                  <div key={attribute}>
                    <Icon size={24} />
                    <h3>{attribute} options</h3>
                    <p>
                      {values.slice(0, 3).join(" · ")}
                      {values.length > 3
                        ? " · Additional tiers listed below"
                        : ""}
                    </p>
                  </div>
                );
              })}
              <div>
                <CircleDollarSign size={24} />
                <h3>Transparent pricing</h3>
                <p>
                  {product.variations.some((v) => v.priceCents === undefined)
                    ? "Scope-based quotes stay clearly separated from fixed-price configurations."
                    : "Compare exact USD configuration prices; cloud usage charges are separate."}
                </p>
              </div>
            </div>
          </ProductEditorial>
          <section
            className={styles.editorial}
            id="service-information"
            aria-labelledby="service-title"
          >
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>KNOW BEFORE YOU COMMIT</p>
                <h2 id="service-title">Clear scope. Considered delivery.</h2>
              </div>
            </div>
            <div className={styles.serviceGrid}>
              <div>
                <ShieldCheck size={21} />
                <h3>Eligibility & scope</h3>
                <p>
                  Provider requirements apply. Authorization, account ownership,
                  and the selected capabilities need confirmation before any
                  paid service.
                </p>
              </div>
              <div>
                <Clock3 size={21} />
                <h3>Delivery & inclusions</h3>
                <p>
                  Delivery timing, method, and service inclusions are agreed
                  during review. Cloud usage charges are separate; no unlisted
                  entitlement or delivery guarantee is included.
                </p>
              </div>
              <div>
                <Layers size={21} />
                <h3>Support & next steps</h3>
                <p>
                  Prepare your configuration and requirements for review. Keep
                  credentials and sensitive documents out of the request.
                </p>
                <Link prefetch={false} href="/contact/">
                  Prepare an inquiry <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>
          </section>
          <section
            className={`${styles.editorial} ${styles.faqSection}`}
            id="product-faq"
            aria-labelledby="faq-title"
          >
            <div>
              <p className={styles.eyebrow}>THE QUESTIONS THAT MATTER</p>
              <h2 id="faq-title">Before your next step.</h2>
            </div>
            <div className={styles.faq}>
              {faqs.map(([q, a]) => (
                <details key={q}>
                  <summary>
                    <h3 className={styles.faqQuestion}>{q}</h3>
                    <span aria-hidden="true">+</span>
                  </summary>
                  <p>
                    {product.name}: {a}
                  </p>
                </details>
              ))}
            </div>
          </section>
          <section className={styles.editorial} aria-labelledby="related-title">
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>CONTINUE EXPLORING</p>
                <h2 id="related-title">A few more possibilities.</h2>
              </div>
              <Link
                href="/cloud-service-pricing/"
                prefetch={false}
                className={styles.catalogLink}
              >
                View marketplace <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="product-grid">
              {related.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </section>
        </StudioConfigurator>
      </div>
    </article>
  );
}
