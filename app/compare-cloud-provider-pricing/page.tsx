import { CollectionSchema } from "@/components/collection-schema";
import { SEOEditorial } from "@/components/seo-editorial";
import { providerPath } from "@/lib/routes.mjs";
import { seoFor } from "@/lib/seo-keywords";
import { seoMetadata } from "@/lib/seo";
import Link from "next/link";
import { providers } from "@/lib/catalog";
import { ProviderIcon } from "@/components/shell";
import { Breadcrumb, PageHeading } from "@/components/commerce";
export const metadata = seoMetadata("/compare-cloud-provider-pricing/");
export default function Page() {
  const seo = seoFor("/compare-cloud-provider-pricing/");
  return (
    <div className="wrap page-body">
      <CollectionSchema url="/compare-cloud-provider-pricing/" />
      <Breadcrumb items={[{ label: "Cloud providers" }]} />
      <PageHeading
        label="A PLATFORM FOR YOUR PROJECT"
        title={seo.h1}
        description={[seo.openingParagraph, seo.editorialContext]
          .filter(Boolean)
          .join(" ")}
      />
      <div className="provider-grid directory-grid">
        {providers.map((p) => (
          <Link
            prefetch={false}
            className="provider-card"
            key={p.slug}
            href={providerPath(p.slug)}
          >
            <ProviderIcon id={p.icon} />
            <h2>{p.name}</h2>
            <p>{p.description}</p>
            <span className="provider-card-link">View services</span>
          </Link>
        ))}
      </div>
      <p className="independent-note">
        An independent marketplace. Platform names identify service coverage and
        do not imply partnership or endorsement.
      </p>
      <SEOEditorial url="/compare-cloud-provider-pricing/" />
    </div>
  );
}
