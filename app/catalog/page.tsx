import { Catalog } from "@/components/catalog";
import { LayoutSwitcher } from "@/components/ui/animated-collection";
import { products, providerFor } from "@/lib/catalog";
import { startingPrice } from "@/lib/pricing";
import { Breadcrumb, PageHeading } from "@/components/commerce";
export const metadata = {
  title: "Cloud services marketplace",
  alternates: { canonical: "/catalog/" },
  description:
    "Browse all published cloud products by AWS, Microsoft Azure, Google Cloud, Amazon SES, and other product categories.",
};
export default function Page() {
  return (
    <div className="wrap page-body">
      <Breadcrumb items={[{ label: "Marketplace" }]} />
      <PageHeading
        label="BUILT FOR WHAT YOU’RE BUILDING"
        title="Find your next cloud service."
        description="Compare platforms. Choose a configuration. Define your scope."
      />
      <LayoutSwitcher
        items={products
          .filter((p) =>
            ["aws-vcpu-accounts", "azure-gpt-ai-accounts"].includes(p.slug),
          )
          .map((p) => ({
            id: p.slug,
            title: p.name,
            subtitle: providerFor(p.provider).name,
            href: `/products/${p.slug}/`,
            image: p.image!,
            price: startingPrice(p),
            configurations: p.variations.length,
          }))}
      />
      <Catalog />
    </div>
  );
}
