import { canonicalPath } from "./routes.mjs";
import type { Metadata } from "next";
import { SITE_ORIGIN } from "./site-origin";
import { seoFor } from "./seo-keywords";

export function seoMetadata(url: string, image = "/share.png"): Metadata {
  url = canonicalPath(url);
  const page = seoFor(url);
  return {
    title: { absolute: page.seoTitle },
    description: page.metaDescription,
    alternates: { canonical: new URL(url, SITE_ORIGIN).href },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      title: page.seoTitle,
      description: page.metaDescription,
      url: new URL(url, SITE_ORIGIN).href,
      siteName: "CloudVaultly",
      images: [
        {
          url: image,
          width: image === "/share.png" ? 1200 : 768,
          height: image === "/share.png" ? 630 : 512,
          alt: page.h1,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: page.seoTitle,
      description: page.metaDescription,
      images: [image],
    },
  };
}
