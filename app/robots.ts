import { SITE_ORIGIN } from "@/lib/site-origin";
import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/cart/", "/checkout/", "/orders/", "/policies/"],
    },
    ...(SITE_ORIGIN ? { sitemap: `${SITE_ORIGIN}/sitemap.xml` } : {}),
  };
}
