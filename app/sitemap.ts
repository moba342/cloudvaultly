import database from "@/data/seo-keywords.json";
import { SITE_ORIGIN } from "@/lib/site-origin";
import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return database.pages
    .filter((p) => p.indexable)
    .map((p) => ({ url: new URL(p.url, SITE_ORIGIN).href }));
}
