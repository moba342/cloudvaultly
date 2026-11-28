import { CollectionSchema } from "@/components/collection-schema";
import { SEOEditorial } from "@/components/seo-editorial";
import { seoFor } from "@/lib/seo-keywords";
import { seoMetadata } from "@/lib/seo";
import Link from "next/link";
import { productCategories } from "@/lib/product-categories";
import { ProviderIcon } from "@/components/shell";
import { Breadcrumb, PageHeading } from "@/components/commerce";

export const metadata = seoMetadata("/shop-cloud-services-by-category/");
export default function Page() {
  const seo = seoFor("/shop-cloud-services-by-category/");
  return (
    <div className="wrap page-body">
      <CollectionSchema url="/shop-cloud-services-by-category/" />
      <Breadcrumb items={[{ label: "Product categories" }]} />
      <PageHeading
        label="FIND YOUR FOCUS"
        title={seo.h1}
        description={[seo.openingParagraph, seo.editorialContext]
          .filter(Boolean)
          .join(" ")}
      />
      <div className="provider-grid directory-grid">
        {productCategories.map((category) => (
          <Link
            key={category.id}
            className="provider-card card"
            prefetch={false}
            href={`/cloud-service-pricing/?category=${category.id}`}
          >
            {category.icon ? (
              <ProviderIcon id={category.icon} />
            ) : (
              <span
                className="provider-icon provider-monogram"
                aria-hidden="true"
              >
                {category.label
                  .split(" ")
                  .map((word) => word[0])
                  .join("")}
              </span>
            )}
            <span className="eyebrow">
              {category.productCount} published products
            </span>
            <h2>{category.label}</h2>
            <p>
              {category.productCount
                ? "Explore published products, configurations, and catalog pricing."
                : "No published products in this category yet."}
            </p>
            <span className="provider-card-link">Browse products</span>
          </Link>
        ))}
      </div>
      <Link
        href="/compare-cloud-provider-pricing/"
        prefetch={false}
        className="text-link mt-8"
      >
        Prefer to browse by cloud provider?
      </Link>
      <SEOEditorial url="/shop-cloud-services-by-category/" />
    </div>
  );
}
