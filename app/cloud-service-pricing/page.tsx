import { CollectionSchema } from "@/components/collection-schema";
import { SEOEditorial } from "@/components/seo-editorial";
import { productPath } from "@/lib/routes.mjs";
import { seoFor } from "@/lib/seo-keywords";
import { seoMetadata } from "@/lib/seo";
import { Catalog } from "@/components/catalog";
import { LayoutSwitcher } from "@/components/ui/animated-collection";
import { products, providerFor } from "@/lib/catalog";
import { startingPrice } from "@/lib/pricing";
import { Breadcrumb, PageHeading } from "@/components/commerce";
export const metadata = seoMetadata("/cloud-service-pricing/");
export default function Page() {
  const seo = seoFor("/cloud-service-pricing/");
  return (
    <div className="wrap page-body">
      <CollectionSchema url="/cloud-service-pricing/" />
      <Breadcrumb items={[{ label: "Marketplace" }]} />
      <PageHeading
        label="BUILT FOR WHAT YOU’RE BUILDING"
        title={seo.h1}
        description={[seo.openingParagraph, seo.editorialContext]
          .filter(Boolean)
          .join(" ")}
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
            href: productPath(p.slug),
            image: p.image!,
            price: startingPrice(p),
            configurations: p.variations.length,
          }))}
      />
      <Catalog />
      <SEOEditorial url="/cloud-service-pricing/" />
    </div>
  );
}
