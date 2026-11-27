import Link from "next/link";
import { categories, products } from "@/lib/catalog";
import { Breadcrumb, PageHeading } from "@/components/commerce";

export const metadata = {
  title: "Product categories",
  description:
    "Explore cloud computing, AI APIs, GPU infrastructure, hosting, and setup services by category.",
  alternates: { canonical: "/categories/" },
};
export default function Page() {
  return (
    <div className="wrap page-body">
      <Breadcrumb items={[{ label: "Product categories" }]} />
      <PageHeading
        label="FIND YOUR FOCUS"
        title="A category for your next build."
        description="Browse by workload, then compare providers and configurations."
      />
      <div className="provider-grid directory-grid">
        {categories.map((category) => (
          <Link
            key={category}
            className="provider-card card"
            prefetch={false}
            href={`/catalog/?category=${encodeURIComponent(category)}`}
          >
            <span className="eyebrow">
              {products.filter((p) => p.category === category).length} products
            </span>
            <h2>{category}</h2>
            <p>
              Explore the listed services, configurations, and pricing in this
              category.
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
