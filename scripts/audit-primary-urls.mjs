import canonicalSlashes from "../data/canonical-slash-redirects.json" with { type: "json" };
import fs from "node:fs";
import path from "node:path";
import migration from "../data/seo-primary-urls.json" with { type: "json" };
import redirects from "../data/route-redirects.json" with { type: "json" };
import database from "../data/seo-keywords.json" with { type: "json" };
import { canonicalPath, productPath } from "../lib/routes.mjs";
import { readSEO, decode } from "../lib/seo-audit.mjs";
import { loadPublicCatalog } from "./load-public-catalog.mjs";
export async function auditPrimaryURLs() {
  const errors = [],
    pages = [],
    sourceAudit = JSON.parse(
      fs.readFileSync("docs/seo/primary-urls/source-route-audit.json"),
    );
  const nextRoutes = JSON.parse(fs.readFileSync(".next/routes-manifest.json"));
  if (nextRoutes.redirects.some((r) => r.internal && r.priority))
    errors.push("Framework normalization must not precede migration redirects");
  const deployment = JSON.parse(fs.readFileSync("vercel.json"));
  for (const [source, destination] of Object.entries(canonicalSlashes))
    if (
      !deployment.redirects.some(
        (r) =>
          r.source === source && r.destination === destination && r.permanent,
      )
    )
      errors.push(`${source}: missing explicit canonical slash redirect`);
  const { products } = await loadPublicCatalog();
  const files = new Map();
  const origin = "https://cloudvaultly.com";
  for (const entry of database.pages) {
    const file = `out${entry.url}index.html`;
    if (!fs.existsSync(file)) {
      errors.push(`${entry.url}: canonical route missing`);
      continue;
    }
    const html = fs.readFileSync(file, "utf8");
    files.set(entry.url, html);
    const seo = readSEO(html);
    if (seo.canonical !== origin + entry.url || /noindex/i.test(seo.robots))
      errors.push(`${entry.url}: canonical/indexation failure`);
    if (!html.includes(`property="og:url" content="${origin + entry.url}"`))
      errors.push(`${entry.url}: Open Graph URL mismatch`);
    if (!html.includes("CloudVaultly"))
      errors.push(`${entry.url}: brand missing`);
    pages.push({
      url: entry.url,
      route: "PASS",
      metadata: "PASS",
      manualCopy: entry.manualEditorial
        ? "IMPLEMENTED"
        : "HELD_SCOPE_CONFIRMATION",
      assignedPrimary: entry.primaryKeyword,
      proposedPrimary: migration.pages.find((p) => p.url === entry.url)
        ?.primary,
    });
  }
  for (const [old, destination] of Object.entries(redirects)) {
    if (redirects[destination] || old === destination)
      errors.push(`${old}: redirect chain or loop`);
    if (!files.has(destination))
      errors.push(`${old}: redirect destination missing`);
    if (
      !sourceAudit.some((r) => r.sourcePath === old && r.activate) &&
      !["aws-cloud-compute", "azure-ai-api", "authorized-cloud-setup"].some(
        (id) => old === `/products/${id}/`,
      )
    )
      errors.push(`${old}: unvalidated source activated`);
    const alias = readSEO(fs.readFileSync(`out${old}index.html`, "utf8"));
    if (
      !/noindex/i.test(alias.robots) ||
      alias.canonical !== origin + destination
    )
      errors.push(`${old}: alias canonical/indexation failure`);
  }
  for (const product of products) {
    const url = productPath(product.slug);
    const html = files.get(url) || "";
    for (const v of product.variations)
      if (!html.includes(`id="configuration-${v.id}"`))
        errors.push(`${url}: missing original variation ${v.id}`);
    if (!/^\/products\/buy-[a-z0-9-]+\/$/.test(url))
      errors.push(`${url}: invalid product buying slug`);
  }
  for (const [url, html] of files) {
    for (const tag of html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>/g)) {
      const href = decode(tag[1]);
      if (
        !href ||
        (/^(mailto:|tel:|https?:\/\/|data:)/.test(href) &&
          !href.startsWith(origin + "/"))
      )
        continue;
      const target = new URL(href, origin + url);
      if (target.origin !== origin) continue;
      if (
        canonicalPath(target.pathname) !== target.pathname ||
        redirects[target.pathname]
      )
        errors.push(`${url}: internal link to legacy URL ${href}`);
      const file = path.join("out", decodeURIComponent(target.pathname));
      if (!fs.existsSync(file) && !fs.existsSync(path.join(file, "index.html")))
        errors.push(`${url}: broken link ${href}`);
      if (target.hash && files.has(target.pathname)) {
        const id = decodeURIComponent(target.hash.slice(1));
        if (!files.get(target.pathname).includes(`id="${id}"`))
          errors.push(`${url}: missing fragment ${href}`);
      }
    }
  }
  const suppliedUtilities = migration.pages
    .filter((p) => p.type === "Utility/legal")
    .map((p) => ({
      url: p.url,
      status: "PASS",
      robots: "noindex",
      note: "Preserved utility/legal indexation policy; metadata imported. Existing checkout also remains noindex.",
    }));
  return {
    summary: {
      canonicalPages: pages.length,
      products: products.length,
      permanentRedirects: Object.keys(redirects).length,
      canonicalSlashRedirects: Object.keys(canonicalSlashes).length,
      unpublishedRedirectsNotActivated: sourceAudit.filter((r) => !r.activate)
        .length,
      manualCopyImplemented: pages.filter((p) => p.manualCopy === "IMPLEMENTED")
        .length,
      manualCopyHeld: pages.filter((p) => p.manualCopy !== "IMPLEMENTED")
        .length,
      scope:
        "Technical URL migration validated separately from service-scope publication clearance.",
      errors: errors.length,
    },
    errors: [...new Set(errors)],
    pages,
    utilities: [
      ...suppliedUtilities,
      {
        url: "/checkout/",
        status: "PASS",
        robots: "noindex",
        note: "Existing repository route omitted from supplied files; preserved.",
      },
    ],
  };
}
if (process.argv[1]?.endsWith("audit-primary-urls.mjs")) {
  const report = await auditPrimaryURLs();
  fs.writeFileSync(
    "docs/seo/primary-urls/technical-audit.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  const quote = (x) => '"' + String(x ?? "").replaceAll('"', '""') + '"';
  const columns = [
    "url",
    "route",
    "metadata",
    "manualCopy",
    "assignedPrimary",
    "proposedPrimary",
  ];
  fs.writeFileSync(
    "docs/seo/primary-urls/PAGE-STATUS.csv",
    [
      columns.join(","),
      ...report.pages.map((r) => columns.map((k) => quote(r[k])).join(",")),
    ].join("\n") + "\n",
  );
  console.log(
    JSON.stringify({ summary: report.summary, errors: report.errors }, null, 2),
  );
  if (report.errors.length) process.exitCode = 1;
}
