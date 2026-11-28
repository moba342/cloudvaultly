import { availabilityOffers } from "@/lib/availability";
import { seoMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { productRedirects } from "@/lib/product-redirects";
import { products, providerFor } from "@/lib/catalog";
import { ConfigurationStudio } from "@/components/product/configuration-studio";
export function generateStaticParams() {
  return [
    ...products.map((p) => ({ slug: p.slug })),
    ...Object.keys(productRedirects).map((slug) => ({ slug })),
  ];
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = productRedirects[slug];
  if (destination)
    return {
      title: "Product moved",
      robots: { index: false, follow: true },
      alternates: { canonical: destination },
    };
  const p = products.find((p) => p.slug === slug);
  if (!p)
    return {
      title: "Product not found",
      robots: { index: false, follow: false },
    };
  return seoMetadata(`/products/${slug}/`, p.image);
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = productRedirects[slug];
  if (destination)
    return (
      <>
        <meta httpEquiv="refresh" content={`0;url=${destination}`} />
        <p>
          <a href={destination}>Continue to the approved product</a>
        </p>
      </>
    );
  const p = products.find((p) => p.slug === slug);
  if (!p) notFound();
  const offers = availabilityOffers(p, {
    checkoutReady: false,
    origin: "https://cloudvaultly.com",
  });
  const data = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: p.name,
    description: p.description,
    serviceType: p.category,
    provider: { "@type": "Organization", name: "Saphry" },
    category: providerFor(p.provider).name,
    ...(offers.length ? { offers } : {}),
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
