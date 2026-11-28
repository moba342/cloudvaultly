import { canonicalPath } from "./routes.mjs";
import database from "@/data/seo-keywords.json";

export type PageSEO = (typeof database.pages)[number];
const pages = new Map<string, PageSEO>(
  database.pages.map((page) => [page.url, page]),
);
export function seoFor(url: string): PageSEO {
  const page = pages.get(canonicalPath(url));
  if (!page) throw new Error(`Missing SEO strategy: ${url}`);
  return page;
}
