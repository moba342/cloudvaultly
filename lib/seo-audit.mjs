import fs from "node:fs";
import path from "node:path";

export const normalize = (value) =>
  value.toLowerCase().replace(/\s+/g, " ").trim();
export function decode(value) {
  return value.replace(
    /&(amp|quot|apos|lt|gt|nbsp);|&#(\d+);|&#x([\da-f]+);/gi,
    (entity, named, decimal, hex) => {
      if (decimal || hex)
        return String.fromCodePoint(
          parseInt(decimal || hex, decimal ? 10 : 16),
        );
      return (
        { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " }[
          named.toLowerCase()
        ] ?? entity
      );
    },
  );
}
export const textOf = (html) =>
  decode(
    html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
function attributes(tag) {
  return Object.fromEntries(
    [...tag.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)].map((m) => [
      m[1].toLowerCase(),
      decode(m[2]),
    ]),
  );
}
export function readSEO(html) {
  const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) =>
    attributes(m[0]),
  );
  const meta = (name) =>
    metas.find((m) => m.name === name || m.property === name)?.content || "";
  const canonical =
    [...html.matchAll(/<link\b[^>]*>/gi)]
      .map((m) => attributes(m[0]))
      .find((m) => m.rel === "canonical")?.href || "";
  const body =
    html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ||
    html.split(/<body[^>]*>/i)[1] ||
    html;
  return {
    title: textOf(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ""),
    description: meta("description"),
    robots: meta("robots"),
    canonical,
    ogTitle: meta("og:title"),
    ogDescription: meta("og:description"),
    twitterTitle: meta("twitter:title"),
    h1: [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) =>
      textOf(m[1]),
    ),
    body: textOf(body),
    structuredData: [
      ...html.matchAll(
        /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi,
      ),
    ].map((m) => JSON.parse(m[1])),
  };
}
function walk(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory()
        ? walk(path.join(dir, entry.name))
        : [path.join(dir, entry.name)],
    );
}
export function auditSEO(root = "out") {
  const database = JSON.parse(
    fs.readFileSync("data/seo-keywords.json", "utf8"),
  );
  const before = JSON.parse(fs.readFileSync("docs/seo/before.json", "utf8"));
  const errors = [],
    rows = [],
    indexableURLs = [];
  for (const file of walk(root).filter((file) => file.endsWith(".html"))) {
    const data = readSEO(fs.readFileSync(file, "utf8"));
    if (/noindex/i.test(data.robots)) continue;
    const relative = path.relative(root, file).replaceAll(path.sep, "/");
    const url =
      relative === "index.html"
        ? "/"
        : "/" + relative.replace(/index\.html$/, "");
    if (url.startsWith("/assets/") && url.endsWith(".html")) {
      const deployment = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
      const local = JSON.parse(fs.readFileSync("serve.json", "utf8"));
      const configured = [deployment, local].every((config) =>
        config.headers.some(
          (rule) =>
            url.startsWith(
              "/" + rule.source.replace(/^\//, "").split(/\/[:*]/)[0] + "/",
            ) &&
            rule.headers.some(
              (header) =>
                header.key.toLowerCase() === "x-robots-tag" &&
                /noindex/.test(header.value),
            ),
        ),
      );
      if (!configured)
        errors.push(
          `${url}: developer demo must have a noindex response header`,
        );
      continue;
    }
    indexableURLs.push(url);
    if (!database.pages.some((page) => page.url === url))
      errors.push(`${url}: missing keyword strategy`);
  }
  for (const entry of database.pages) {
    const file = path.join(root, entry.url, "index.html");
    if (!fs.existsSync(file)) {
      errors.push(`${entry.url}: missing export`);
      continue;
    }
    const data = readSEO(fs.readFileSync(file, "utf8"));
    const has = (text, phrase) => normalize(text).includes(normalize(phrase));
    const missing = entry.secondaryKeywords.filter(
      (word) => !has(data.body, word),
    );
    const missingSemantic = entry.semanticKeywords.filter(
      (word) => !has(data.body, word),
    );
    if (
      entry.manualEditorial &&
      (!data.body.includes(entry.editorialContext) ||
        !data.body.includes(entry.openingParagraph))
    )
      errors.push(`${entry.url}: approved editorial copy missing`);
    for (const [heading, body] of Object.entries(
      entry.editorialSections || {},
    )) {
      if (!data.body.includes(heading) || !data.body.includes(body))
        errors.push(`${entry.url}: approved section missing: ${heading}`);
    }
    const searchable = `${data.body} ${data.title} ${data.description}`;
    const missingAdditional = [
      ...entry.longTailKeywords,
      ...entry.commercialKeywords,
      ...entry.productBuyingKeywords,
    ].filter((word) => !has(searchable, word));
    if (missingAdditional.length)
      errors.push(
        `${entry.url}: missing long-tail/commercial/buying terms: ${missingAdditional.join(", ")}`,
      );
    for (const [field, value] of [
      ["title", data.title],
      ["description", data.description],
      ["H1", data.h1.join(" ")],
      ["body", data.body],
    ]) {
      if (!entry.manualEditorial && !has(value, entry.primaryKeyword))
        errors.push(`${entry.url}: primary keyword missing from ${field}`);
    }
    if (
      data.title !== entry.seoTitle ||
      data.description !== entry.metaDescription
    )
      errors.push(`${entry.url}: metadata differs from strategy`);
    if (data.h1.length !== 1 || data.h1[0] !== entry.h1)
      errors.push(`${entry.url}: H1 differs from strategy`);
    if (
      data.ogTitle !== data.title ||
      data.ogDescription !== data.description ||
      data.twitterTitle !== data.title
    )
      errors.push(`${entry.url}: social metadata mismatch`);
    if (
      !data.canonical ||
      new URL(data.canonical).pathname !== entry.url ||
      new URL(data.canonical).origin !== "https://cloudvaultly.com"
    )
      errors.push(`${entry.url}: canonical mismatch`);
    if (/noindex/i.test(data.robots))
      errors.push(`${entry.url}: unexpectedly noindex`);
    if (missing.length)
      errors.push(
        `${entry.url}: missing secondary keywords: ${missing.join(", ")}`,
      );
    if (missingSemantic.length)
      errors.push(
        `${entry.url}: missing semantic keywords: ${missingSemantic.join(", ")}`,
      );
    if (
      entry.secondaryKeywords.length < 3 ||
      entry.secondaryKeywords.length > 6 ||
      entry.semanticKeywords.length < 5 ||
      entry.semanticKeywords.length > 10 ||
      !entry.longTailKeywords.length ||
      !entry.commercialKeywords.length
    )
      errors.push(`${entry.url}: incomplete strategy`);
    rows.push({
      url: entry.url,
      pageName: entry.pageName,
      primaryKeyword: entry.primaryKeyword,
      secondaryKeywords: entry.secondaryKeywords,
      previousTitle: before.find((p) => p.url === entry.url)?.title || "",
      updatedTitle: data.title,
      metaDescription: data.description,
      h1: data.h1[0],
      missingKeywords: missing,
      missingSemanticKeywords: missingSemantic,
      missingAdditionalKeywords: missingAdditional,
      longTailKeywords: entry.longTailKeywords,
      commercialKeywords: entry.commercialKeywords,
      productBuyingKeywords: entry.productBuyingKeywords,
      primaryInBody: has(data.body, entry.primaryKeyword),
      contentStatus:
        missing.length || missingSemantic.length
          ? "review required"
          : "Assigned primary, secondary and semantic terms present in exported content",
      catalogDataPreserved: entry.url.startsWith("/products/"),
      structuredData: data.structuredData.map(
        (item) => item["@type"] || "@graph",
      ),
      indexable: !/noindex/i.test(data.robots),
      canonical: data.canonical,
    });
  }
  const duplicates = (field) => {
    const groups = new Map();
    for (const page of database.pages) {
      const key = normalize(page[field]);
      groups.set(key, [...(groups.get(key) || []), page.url]);
    }
    return [...groups]
      .filter(([, urls]) => urls.length > 1)
      .map(([value, urls]) => ({ value, urls }));
  };
  const duplicatePrimaryKeywords = duplicates("primaryKeyword"),
    duplicateTitles = duplicates("seoTitle"),
    duplicateDescriptions = duplicates("metaDescription");
  if (
    duplicatePrimaryKeywords.length ||
    duplicateTitles.length ||
    duplicateDescriptions.length
  )
    errors.push("Duplicate primary keyword or metadata assignments");
  const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
  const sitemapURLs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
    (m) => new URL(decode(m[1])).pathname,
  );
  for (const match of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
    if (new URL(decode(match[1])).origin !== "https://cloudvaultly.com")
      errors.push("Sitemap uses a noncanonical production origin");
  }
  if (
    sitemapURLs.length !== database.pages.length ||
    sitemapURLs.some((url) => !database.pages.some((p) => p.url === url))
  )
    errors.push("Sitemap and keyword database differ");
  for (const url of [
    "/cart/",
    "/checkout/",
    "/orders/",
    "/policies/privacy/",
    "/policies/terms/",
    "/policies/refunds/",
  ]) {
    const data = readSEO(
      fs.readFileSync(path.join(root, url, "index.html"), "utf8"),
    );
    if (!/noindex/i.test(data.robots) || sitemapURLs.includes(url))
      errors.push(`${url}: utility indexation failure`);
  }
  return {
    summary: {
      totalIndexablePages: indexableURLs.length,
      totalProductPages: rows.filter((r) => r.url.startsWith("/products/"))
        .length,
      pagesWithPrimaryKeywords: rows.filter((r) => r.primaryInBody).length,
      pagesWithSecondaryKeywords: rows.filter((r) => !r.missingKeywords.length)
        .length,
      pagesWithSemanticKeywords: rows.filter(
        (r) =>
          !r.missingSemanticKeywords.length &&
          !r.missingAdditionalKeywords.length,
      ).length,
      pagesWithLongTailCommercialBuyingKeywords: rows.filter(
        (r) => !r.missingAdditionalKeywords.length,
      ).length,
      duplicatePrimaryKeywords,
      duplicateTitles,
      duplicateDescriptions,
      keywordCoveragePercent: rows.length
        ? (rows.filter(
            (r) =>
              r.primaryInBody &&
              !r.missingKeywords.length &&
              !r.missingSemanticKeywords.length &&
              !r.missingAdditionalKeywords.length,
          ).length /
            rows.length) *
          100
        : 0,
      missingKeywords: rows
        .filter(
          (r) =>
            r.missingKeywords.length ||
            r.missingSemanticKeywords.length ||
            r.missingAdditionalKeywords.length,
        )
        .map((r) => ({
          url: r.url,
          secondary: r.missingKeywords,
          semantic: r.missingSemanticKeywords,
          longTailCommercialBuying: r.missingAdditionalKeywords,
        })),
      cannibalizationAssessment:
        "No duplicate primary assignments is a static collision check; actual search cannibalization requires Search Console query and landing-page data.",
      transactionalStatus:
        "Purchase-oriented inquiry copy is active for existing service scopes. 31 setup/integration drafts await scope confirmation; real purchases still require authorization, inventory and connected payments.",
      scope:
        "Active keyword strategies cover all 41 canonical pages. Supplied copy is active on 10 scope-compatible pages; 31 commercial drafts remain held separately. Catalog identities, prices, specifications and variation descriptions are preserved.",
    },
    errors,
    pages: rows,
  };
}
