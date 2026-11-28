import Link from "next/link";
import { seoFor } from "@/lib/seo-keywords";
import { Layers, ShieldCheck, Clock3, ArrowUpRight } from "lucide-react";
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
import { StudioConfigurator } from "./studio-configurator";
import styles from "./studio.module.css";

export function ConfigurationStudio({ product }: { product: Product }) {
  const provider = providerFor(product.provider);
  const seo = seoFor(`/products/${product.slug}/`);
  const attributes = [
    ...new Set(
      product.variations.flatMap((v) =>
        configurationFacts(v).map(([key]) => key),
      ),
    ),
  ];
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
            { label: "Marketplace", href: "/catalog/" },
            { label: product.name },
          ]}
        />
        <header className={styles.banner}>
          <div className={styles.identity}>
            <Link
              href={`/providers/${product.provider}/`}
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
            <h1 id="studio-title">{product.name}</h1>
            <p className={styles.description}>{seo.openingParagraph}</p>
            <div className={styles.bannerFacts}>
              <span>
                <Layers size={14} />
                {product.variations.length} configurations
              </span>
              <span>USD pricing</span>
              <span>Scope reviewed before payment</span>
            </div>
          </div>
          <div className={`${styles.art} detail-art`}>
            {product.image && (
              <img
                src={product.image}
                srcSet={`${product.image.replace("/products/", "/products/studio/").replace(".webp", "-320.webp")} 320w, ${product.image.replace("/products/", "/products/studio/").replace(".webp", "-480.webp")} 480w, ${product.image} 768w`}
                sizes="(max-width: 580px) 92px, (max-width: 760px) 130px, (max-width: 1100px) 190px, 240px"
                alt={`${product.name} configuration illustration`}
                width={768}
                height={512}
                fetchPriority="high"
                decoding="async"
              />
            )}
          </div>
        </header>
        <nav className={styles.sectionNav} aria-label="Product sections">
          <a href="#configurations">Configurations</a>
          <a href="#configuration-comparison">Compare options</a>
          <a href="#product-specifications">Specifications</a>
          <a href="#service-information">Service details</a>
          <a href="#product-faq">FAQ</a>
        </nav>
        <StudioConfigurator key={product.slug} product={product}>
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
                      <td>Requires confirmation</td>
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
              {product.specs.map(([key, value]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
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
                  <p>{a}</p>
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
                href="/catalog/"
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
