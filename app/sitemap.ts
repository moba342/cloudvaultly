import { SITE_ORIGIN } from "@/lib/site-origin";
import type { MetadataRoute } from "next";
import { products, providers } from "@/lib/catalog";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_ORIGIN;
  if (!base) return [];
  return [
    "",
    "catalog/",
    "categories/",
    "guides/",
    "providers/",
    "faq/",
    "contact/",
    "compare/",
    ...products.map((p) => `products/${p.slug}/`),
    ...providers.map((p) => `providers/${p.slug}/`),
  ].map((path) => ({ url: `${base}/${path}` }));
}
