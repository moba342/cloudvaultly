import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import { products } from "@/lib/catalog";
import { seoFor } from "@/lib/seo-keywords";
import styles from "./home-hero.module.css";

export function HomeHero() {
  const seo = seoFor("/");
  return (
    <section
      className={styles.hero}
      aria-labelledby="home-hero-title"
      data-testid="homepage-hero"
    >
      <div className={styles.ambient} aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => (
          <i key={index} />
        ))}
      </div>
      <div className={`wrap ${styles.inner}`}>
        <div className={styles.badge}>
          <span aria-hidden="true" />
          Independent marketplace · {products.length} published products
        </div>
        <h1 id="home-hero-title" className={styles.title}>
          Premium <span>Cloud Products Marketplace</span> <br />
          &amp; Infrastructure
        </h1>
        <p className={styles.description}>{seo.openingParagraph}</p>
        <div className={styles.actions}>
          <Link className="btn primary" href="#marketplace">
            Browse Products <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link className="btn secondary" prefetch={false} href="/catalog/">
            View Catalog
          </Link>
        </div>
        <dl
          className={styles.facts}
          aria-label="Marketplace service information"
        >
          <div>
            <dt>Delivery timing</dt>
            <dd>
              Confirmed per service
              <p>Scope and delivery are agreed before purchase.</p>
            </dd>
          </div>
          <div>
            <dt>Service reliability</dt>
            <dd>
              Provider-dependent
              <p>Review requirements for your selected platform.</p>
            </dd>
          </div>
          <div>
            <dt>Customer support</dt>
            <dd>
              Prepare your questions
              <p>
                <Link href="/contact/" prefetch={false}>
                  Start a product inquiry{" "}
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </p>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
