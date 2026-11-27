import { notFound } from "next/navigation";
import { products, providerFor } from "@/lib/catalog";
import { ConfigurationStudio } from "@/components/product/configuration-studio";
export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = products.find((p) => p.slug === slug);
  return {
    title: p?.name || "Service",
    description: p?.description,
    openGraph: {
      title: p?.name,
      description: p?.description,
      images: ["/share.png"],
    },
    ...(process.env.NEXT_PUBLIC_SITE_URL
      ? { alternates: { canonical: `/products/${slug}/` } }
      : {}),
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = products.find((p) => p.slug === slug);
  if (!p) notFound();
  const data = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: p.name,
    description: p.description,
    serviceType: p.category,
    provider: { "@type": "Organization", name: "Saphry" },
    category: providerFor(p.provider).name,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data).replace(/</g, "\u003c"),
        }}
      />
      <ConfigurationStudio product={p} />
    </>
  );
}
