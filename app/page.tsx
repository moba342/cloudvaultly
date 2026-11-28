import { seoMetadata } from "@/lib/seo";
import { Home } from "@/components/home";
export const metadata = seoMetadata("/");
export default function Page() {
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.cloudvaultly.com";
  const identity = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${origin}/#organization`,
        name: "Saphry",
        url: origin,
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        name: "Saphry",
        url: origin,
        publisher: { "@id": `${origin}/#organization` },
      },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(identity).replace(/</g, "\u003c"),
        }}
      />
      <Home />
    </>
  );
}
