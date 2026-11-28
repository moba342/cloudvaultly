import { SITE_ORIGIN } from "@/lib/site-origin";
import { seoMetadata } from "@/lib/seo";
import { Home } from "@/components/home";
export const metadata = seoMetadata("/");
export default function Page() {
  const origin = SITE_ORIGIN;
  const identity = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${origin}/#organization`,
        name: "CloudVaultly",
        url: origin,
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        name: "CloudVaultly",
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
