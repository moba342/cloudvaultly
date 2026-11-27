import Link from "next/link";
import { productCategories } from "@/lib/product-categories";
import { ProviderIcon } from "@/components/shell";
import { Breadcrumb, PageHeading } from "@/components/commerce";

export const metadata = {
  title: "Product categories",
  description:
    "Browse AWS, Microsoft Azure, Google Cloud, Amazon SES, and other cloud product categories.",
  alternates: { canonical: "/categories/" },
};
export default function Page() {
  return (
    <div className="wrap page-body">
      <Breadcrumb items={[{ label: "Product categories" }]} />
      <PageHeading
        label="FIND YOUR FOCUS"
        title="A category for your next build."
        description="Browse by product platform, then compare configurations and exact catalog prices."
      />
      <div className="provider-grid directory-grid">
        {productCategories.map((category) => (
          <Link
            key={category.id}
            className="provider-card card"
            prefetch={false}
            href={`/catalog/?category=${category.id}`}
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
      <Link href="/providers/" prefetch={false} className="text-link mt-8">
        Prefer to browse by cloud provider?
      </Link>
    </div>
  );
}
