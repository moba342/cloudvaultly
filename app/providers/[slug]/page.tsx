import { notFound } from "next/navigation";
import { providers } from "@/lib/catalog";
import { ProviderIcon } from "@/components/shell";
import { Catalog } from "@/components/catalog";
import { Breadcrumb, PageHeading } from "@/components/commerce";
export function generateStaticParams() {
  return providers.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = providers.find((p) => p.slug === slug);
  return {
    title: p ? `${p.name} services` : "Provider",
    description: p?.description,
    openGraph: {
      title: p ? `${p.name} services` : "Cloud services",
      description: p?.description,
      images: ["/share.png"],
    },
    alternates: { canonical: `/providers/${slug}/` },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = providers.find((p) => p.slug === slug);
  if (!p) notFound();
  return (
    <div className="wrap page-body">
      <Breadcrumb
        items={[{ label: "Providers", href: "/providers/" }, { label: p.name }]}
      />
      <div className="provider-page-heading">
        <ProviderIcon id={p.icon} />
        <PageHeading
          label="PROVIDER SERVICES"
          title={`${p.name}, for your next build.`}
          description={p.description}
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
