"use client";
import { providerPath } from "@/lib/routes.mjs";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Coins,
  FileText,
  GlobeHemisphereWest,
  Headset,
  ListChecks,
  LockKey,
  ShieldCheck,
  SlidersHorizontal,
  Stack,
} from "@phosphor-icons/react";
import { products, providers, faqs } from "@/lib/catalog";
import { ProviderIcon } from "./shell";
import styles from "./home-marketplace.module.css";
import { seoFor } from "@/lib/seo-keywords";
import { approvedTestimonials } from "@/lib/testimonials";

function Heading({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <div className={styles.heading}>
      <p className="eyebrow">{label}</p>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}
export function HomeValue() {
  const sections = Object.entries(seoFor("/").editorialSections);
  return (
    <section
      className={styles.section}
      id="marketplace-value"
      aria-labelledby="value-title"
    >
      <div className="wrap">
        <div className={styles.valueLayout}>
          <div>
            <p className="eyebrow">THE VALUE OF A CLEAR CHOICE</p>
            <h2 id="value-title">
              Clarity for your
              <br />
              <span>cloud investment.</span>
            </h2>
            <p className={styles.lead}>
              Put the configuration, the cost, and the service scope in the same
              place. Choose what fits before you commit.
            </p>
            <Link
              href="/compare-cloud-service-prices/"
              prefetch={false}
              className="text-link"
            >
              Compare your options <ArrowRight size={17} />
            </Link>
          </div>
          <div className={styles.valueList}>
            {[
              {
                icon: Coins,
                title: "See the configuration price",
                body: "Exact listed USD prices for priced configurations. Quote-only services stay clearly labeled.",
              },
              {
                icon: SlidersHorizontal,
                title: "Choose the capacity you need",
                body: "Review compute, credits, limits, and configuration details side by side.",
              },
              {
                icon: FileText,
                title: "Know what the service includes",
                body: "Check the technical scope and delivery information on each product page. Cloud usage charges are separate.",
              },
            ].map((item, i) => (
              <div className={styles.valueItem} key={item.title}>
                <span className={styles.icon}>
                  <item.icon size={24} />
                </span>
                <div>
                  <span className={styles.index}>0{i + 1}</span>
                  <h3>{sections[i]?.[0] || item.title}</h3>
                  <p>{sections[i]?.[1] || item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
export function HomeBenefits() {
  const benefits = [
    {
      icon: ListChecks,
      title: "Configuration detail",
      body: "Separate variations, technical facts, and explicit limits. See exactly which configuration you are selecting.",
    },
    {
      icon: Clock,
      title: "Delivery clarity",
      body: "Find service delivery information on the product page. Timing depends on scope and provider availability.",
    },
    {
      icon: Coins,
      title: "Clear catalog pricing",
      body: "Change configurations and see the corresponding price. Keep unpriced services separate from fixed-price options.",
    },
    {
      icon: LockKey,
      title: "Purchase transparency",
      body: "Prepare a cart without sending credentials. Online payment stays unavailable until the secure gateway is connected.",
    },
    {
      icon: Headset,
      title: "A place for your questions",
      body: "Get help defining your requirements through our contact page before choosing a configuration.",
    },
    {
      icon: Stack,
      title: "Multiple cloud options",
      body: "Explore major platforms and specialist providers with one consistent comparison and configuration experience.",
    },
  ];
  return (
    <section
      className={`${styles.section} ${styles.surface}`}
      id="marketplace-benefits"
    >
      <div className="wrap">
        <Heading
          label="THE DETAILS THAT MATTER"
          title="Built around a considered decision."
          description="A clearer path from browsing to a configuration that fits your workload."
        />
        <div className={styles.benefits}>
          {benefits.map((item) => (
            <article className={styles.benefit} key={item.title}>
              <span className={styles.icon}>
                <item.icon size={26} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
export function HomeMetrics() {
  const variations = products.flatMap((p) => p.variations);
  const metrics = [
    { value: providers.length, label: "Cloud providers" },
    { value: products.length, label: "Published products" },
    { value: variations.length, label: "Configurations to explore" },
    {
      value: variations.filter((v) => v.priceCents !== undefined).length,
      label: "Listed USD prices",
    },
  ];
  return (
    <section
      className={styles.metricsSection}
      id="catalog-at-a-glance"
      aria-labelledby="metrics-title"
    >
      <div className="wrap">
        <div className={styles.metricsHeading}>
          <span className="eyebrow">THE CATALOG, AT A GLANCE</span>
          <h2 id="metrics-title">Your cloud catalog in numbers.</h2>
        </div>
        <div className={styles.metrics}>
          {metrics.map((m) => (
            <div key={m.label}>
              <strong>{m.value.toString().padStart(2, "0")}</strong>
              <span>{m.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export function HomeReach() {
  return (
    <section
      className={`${styles.section} ${styles.reach}`}
      id="provider-reach"
      aria-labelledby="providers-title"
    >
      <div className="wrap">
        <div className={styles.reachLayout}>
          <div>
            <span className={styles.icon}>
              <GlobeHemisphereWest size={27} />
            </span>
            <p className="eyebrow">YOUR CLOUD. YOUR CHOICE.</p>
            <h2 id="providers-title">
              Cloud platforms for
              <br />
              the way you build.
            </h2>
            <p className={styles.lead}>
              From established hyperscalers to focused cloud platforms. Start
              with the ecosystem your work already relies on.
            </p>
            <Link
              href="/compare-cloud-provider-pricing/"
              prefetch={false}
              className="text-link"
            >
              Explore cloud providers <ArrowUpRight size={17} />
            </Link>
            <div className={styles.independent}>
              <ShieldCheck size={17} />
              <span>
                Independent marketplace.
                <br />
                Provider names do not imply endorsement.
              </span>
            </div>
          </div>
          <div
            className={styles.providerField}
            aria-label="Supported cloud providers"
          >
            <div className={styles.longitude} aria-hidden="true" />
            <div className={styles.providerTiles}>
              {providers.map((p) => (
                <Link
                  prefetch={false}
                  key={p.slug}
                  href={providerPath(p.slug)}
                  className={styles.providerTile}
                >
                  <ProviderIcon id={p.icon} />
                  <span>{p.short}</span>
                  <ArrowUpRight size={13} />
                </Link>
              ))}
            </div>
            <p className={styles.reachNote}>
              <span />
              Platform coverage, without a provider lock-in.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
export function HomeProof() {
  const benefits = [
    {
      profile: "AI Developer",
      initials: "AI",
      title: "Compare AI configurations",
      body: "Explore model-access labels, request limits, and listed configurations before selecting a service.",
      href: "/cloud-service-pricing/?category=aws",
    },
    {
      profile: "SaaS Founder",
      initials: "SF",
      title: "Plan around the price",
      body: "Compare catalog prices across configurations. Keep service costs separate from cloud usage charges.",
      href: "/cloud-service-pricing/",
    },
    {
      profile: "Cloud Engineer",
      initials: "CE",
      title: "Inspect the technical scope",
      body: "Review compute, platform, region, and service details in the Configuration Studio.",
      href: "/cloud-service-pricing/",
    },
    {
      profile: "Agency Owner",
      initials: "AO",
      title: "Keep requirements together",
      body: "Collect selected configurations in one cart and prepare a requirements draft for your projects.",
      href: "/cart/",
    },
    {
      profile: "Software Developer",
      initials: "SD",
      title: "Choose by your workload",
      body: "Move from product category to configuration, then compare up to three services side by side.",
      href: "/compare-cloud-service-prices/",
    },
    {
      profile: "IT Consultant",
      initials: "IT",
      title: "Make the scope explicit",
      body: "Review ownership, provider eligibility, and delivery information before making a recommendation.",
      href: "/faq/",
    },
  ];
  return (
    <section
      className={`${styles.section} ${styles.surface}`}
      id="marketplace-trust"
    >
      <div className="wrap">
        <Heading
          label={
            approvedTestimonials.length
              ? "CUSTOMER EXPERIENCES"
              : "BUILT FOR YOUR KIND OF WORK"
          }
          title="Trusted by Builders & Innovators"
          description={
            approvedTestimonials.length
              ? "Customer experiences, shared with permission."
              : "Explore the marketplace benefits for developers, founders, and cloud teams."
          }
        />
        <div className={styles.proofGrid}>
          {approvedTestimonials.length
            ? approvedTestimonials.map((t) => (
                <article key={t.id} className={styles.proofCard}>
                  <div className={styles.persona}>
                    {t.image ? (
                      <img
                        src={t.image}
                        alt=""
                        width={42}
                        height={42}
                        loading="lazy"
                      />
                    ) : (
                      <span>{t.initials}</span>
                    )}
                    <div>
                      <strong>{t.customerName}</strong>
                      <small>
                        {t.designation} · {t.companyName}
                      </small>
                    </div>
                  </div>
                  <blockquote>{t.text}</blockquote>
                  {t.ratingEvidence &&
                    t.rating !== undefined &&
                    t.rating >= 1 &&
                    t.rating <= 5 && (
                      <p aria-label={`Rating: ${t.rating} out of 5`}>
                        {t.rating} / 5
                      </p>
                    )}
                  {t.verifiedCustomer && t.verificationEvidence && (
                    <small>
                      <ShieldCheck size={14} /> Verified customer
                    </small>
                  )}
                </article>
              ))
            : benefits.map((p) => (
                <article key={p.profile} className={styles.proofCard}>
                  <div className={styles.persona}>
                    <span aria-hidden="true">{p.initials}</span>
                    <div>
                      <small>FOR THE</small>
                      <strong>{p.profile}</strong>
                    </div>
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                  <Link href={p.href} prefetch={false} className="text-link">
                    Explore the benefit
                    <ArrowRight size={16} />
                  </Link>
                </article>
              ))}
        </div>
      </div>
    </section>
  );
}
export function HomeFaq() {
  return (
    <section
      className={`${styles.section} ${styles.faq}`}
      id="home-faq"
      aria-labelledby="questions-title"
    >
      <div className="wrap">
        <div className={styles.faqLayout}>
          <div>
            <p className="eyebrow">BEFORE YOU CHOOSE</p>
            <h2 id="questions-title">
              Good questions.
              <br />
              Clear answers.
            </h2>
            <p className={styles.lead}>
              A few things to know about configurations, ownership, and
              delivery.
            </p>
            <Link href="/faq/" prefetch={false} className="text-link">
              Read all questions
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className={styles.faqList}>
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <span aria-hidden="true">+</span>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
export function HomeClose() {
  return (
    <section
      className={styles.closing}
      id="next-build"
      aria-labelledby="closing-title"
    >
      <div className="wrap">
        <div className={styles.closePanel}>
          <span className={styles.icon}>
            <Stack size={27} />
          </span>
          <p className="eyebrow">YOUR NEXT BUILD STARTS WITH A CLEAR CHOICE</p>
          <h2 id="closing-title">
            Your next build
            <br />
            <span>starts with the right cloud.</span>
          </h2>
          <p>
            Explore the configurations. Compare the details.
            <br />
            Build a cart around what your project needs.
          </p>
          <div className={styles.closeActions}>
            <Link
              href="/cloud-service-pricing/"
              prefetch={false}
              className="btn primary"
            >
              Browse products
              <ArrowRight size={17} />
            </Link>
            <Link href="/contact/" prefetch={false} className="btn secondary">
              Talk to support
              <Headset size={17} />
            </Link>
          </div>
          <span className={styles.closeTrust}>
            <Check size={15} /> Clear prices. Defined scope. Customer-owned
            accounts.
          </span>
        </div>
      </div>
    </section>
  );
}
