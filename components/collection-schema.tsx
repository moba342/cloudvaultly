import { seoFor } from "@/lib/seo-keywords";
import { SITE_ORIGIN } from "@/lib/site-origin";
export function CollectionSchema({ url }: { url: string }) {
  const page = seoFor(url);
  const data = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: page.h1,
    description: page.metaDescription,
    url: new URL(url, SITE_ORIGIN).href,
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
