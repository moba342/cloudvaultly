import { CollectionSchema } from "@/components/collection-schema";
import { providerPath } from "@/lib/routes.mjs";
import { providerId, providerRouteSlug } from "@/lib/routes.mjs";
import redirects from "@/data/route-redirects.json";
import { RouteAlias, aliasMetadata } from "@/components/route-alias";
import { seoMetadata } from "@/lib/seo";
import { seoFor } from "@/lib/seo-keywords";
import { notFound } from "next/navigation";
import { providers } from "@/lib/catalog";
import { ProviderIcon } from "@/components/shell";
import { Catalog } from "@/components/catalog";
import { Breadcrumb, PageHeading } from "@/components/commerce";
export function generateStaticParams() {
  return [
    ...providers.map((p) => ({ slug: providerRouteSlug(p.slug) })),
    ...providers.map((p) => ({ slug: p.slug })),
  ];
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = Object.entries(redirects).find(
    ([source]) => source === `/providers/${slug}/`,
  )?.[1];
  if (destination) return aliasMetadata(destination);
  const p = providers.find((p) => p.slug === providerId(slug));
  if (!p)
    return {
      title: "Provider not found",
      robots: { index: false, follow: false },
    };
  return seoMetadata(providerPath(slug));
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = Object.entries(redirects).find(
    ([source]) => source === `/providers/${slug}/`,
  )?.[1];
  if (destination) return <RouteAlias destination={destination} />;
  const p = providers.find((p) => p.slug === providerId(slug));
  if (!p) notFound();
  const seo = seoFor(providerPath(slug));
  return (
    <div className="wrap page-body">
      <CollectionSchema url={providerPath(p.slug)} />
      <Breadcrumb
        items={[
          { label: "Providers", href: "/compare-cloud-provider-pricing/" },
          { label: p.name },
        ]}
      />
      <div className="provider-page-heading">
        <ProviderIcon id={p.icon} />
        <PageHeading
          label="PROVIDER SERVICES"
          title={seo.h1}
          description={[seo.openingParagraph, seo.editorialContext]
            .filter(Boolean)
            .join(" ")}
        />
      </div>
      <Catalog provider={p.slug} />
      <p className="independent-note">
        Independent service coverage. No affiliation or endorsement by {p.name}{" "}
        is implied.
      </p>
    </div>
  );
}
