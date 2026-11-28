import { productPath } from "../lib/routes.mjs";
import fs from "node:fs";
import { readSEO, normalize, textOf, decode } from "../lib/seo-audit.mjs";
import { loadPublicCatalog } from "./load-public-catalog.mjs";
const ORIGIN = "https://cloudvaultly.com";
const csv = (rows, columns) =>
  [columns, ...rows.map((row) => columns.map((column) => row[column] ?? ""))]
    .map((row) =>
      row
        .map((value) => '"' + String(value).replaceAll('"', '""') + '"')
        .join(","),
    )
    .join("\r\n") + "\r\n";
const canonical = (url) => new URL(url, ORIGIN).href;
const configurationText = (value) =>
  value
    .toLowerCase()
    .replace(/(\d+)\s*vcpus?\b/g, "$1vcpu")
    .replace(/[^a-z0-9]/g, "");

export async function generateMasterKeywordReports() {
  const database = JSON.parse(
    fs.readFileSync("data/seo-keywords.json", "utf8"),
  );
  const { keywords } = JSON.parse(
    fs.readFileSync("data/internal/seo-master-keywords.json", "utf8"),
  );
  const previous = JSON.parse(
    fs.readFileSync("docs/seo/master-keyword-before.json", "utf8"),
  );
  const { products } = await loadPublicCatalog();
  const mapping = [],
    productRows = [],
    errors = [],
    review = [];
  const assigned = new Map();
  let variations = 0;
  const observed = new Map();
  for (const page of database.pages) {
    const html = fs.readFileSync(`out${page.url}index.html`, "utf8");
    const parsed = readSEO(html);
    observed.set(page.url, { html, parsed });
    const missing = [page.primaryKeyword, ...page.secondaryKeywords].filter(
      (keyword) => !normalize(parsed.body).includes(normalize(keyword)),
    );
    if (missing.length) errors.push(`${page.url}: ${missing.join(", ")}`);
    if (new URL(parsed.canonical).origin !== ORIGIN)
      errors.push(`${page.url}: non-apex canonical`);
    mapping.push({
      RecordType: "page",
      URL: canonical(page.url),
      PageName: page.pageName,
      PrimaryKeyword: page.primaryKeyword,
      SecondaryKeywords: page.secondaryKeywords.join(" | "),
      Status: missing.length ? "MISSING_RENDERED_TERMS" : "IMPLEMENTED",
      Reason: page.masterKeywordRole,
      CanonicalURL: canonical(page.url),
    });
    for (const [role, words] of [
      ["primary", [page.primaryKeyword]],
      ["secondary", page.secondaryKeywords],
    ])
      for (const word of words) {
        const master = keywords.find(
          (keyword) => normalize(keyword) === normalize(word),
        );
        if (master)
          assigned.set(master, [
            ...(assigned.get(master) || []),
            {
              url: page.url,
              role,
              name: page.pageName,
              status: "IMPLEMENTED_RESEARCH_TERM",
            },
          ]);
      }
  }
  for (const category of database.categoryFilters)
    mapping.push({
      RecordType: "category-filter",
      URL: canonical(category.url),
      PageName: category.pageName,
      PrimaryKeyword: category.primaryKeyword,
      Status: "FILTER_ONLY_NOT_SEPARATELY_INDEXABLE",
      Reason:
        "Preserved filter URL; the catalog page owns indexation, not a duplicate category landing page.",
      CanonicalURL: canonical(category.canonical),
    });
  for (const product of products) {
    const url = productPath(product.slug),
      page = database.pages.find((entry) => entry.url === url),
      { html, parsed } = observed.get(url);
    const missing = [page.primaryKeyword, ...page.secondaryKeywords].filter(
      (keyword) => !normalize(parsed.body).includes(normalize(keyword)),
    );
    const headings = (level) =>
      [
        ...html.matchAll(
          new RegExp(`<h${level}\\b[^>]*>([\\s\\S]*?)<\\/h${level}>`, "gi"),
        ),
      ]
        .map((match) => textOf(match[1]))
        .join(" ");
    const expectedAlt = `${product.name} configuration illustration`;
    const actualAlt =
      [...html.matchAll(/<img\b[^>]*alt="([^"]*)"[^>]*>/gi)]
        .map((match) => decode(match[1]))
        .find((alt) => alt === expectedAlt) || "";
    if (!actualAlt)
      errors.push(`${url}: product-specific image alternative text missing`);
    const common = {
      URL: canonical(url),
      ProductID: product.slug,
      ProductName: product.name,
      PrimaryKeyword: page.primaryKeyword,
      PrimarySource: page.primarySource,
      SecondaryKeywords: page.secondaryKeywords.join(" | "),
      KeywordStatus: missing.length ? "MISSING_RENDERED_TERMS" : "PASS",
      MissingKeywords: missing.join(" | "),
      AuthorizationStatus: "UNVERIFIED — NO RESALE OR ENTITLEMENT CLAIM",
      CanonicalURL: canonical(url),
      H1MatchesStrategy: parsed.h1[0] === page.h1,
      H1MatchesCatalogName: parsed.h1[0] === product.name,
      H2ContainsPrimary: normalize(headings(2)).includes(
        normalize(page.primaryKeyword),
      ),
      H3ContainsPrimary: normalize(headings(3)).includes(
        normalize(page.primaryKeyword),
      ),
      StructuredData: parsed.structuredData
        .map((item) => item["@type"])
        .join(" | "),
      SlugStatus: "PRIMARY_URL_MIGRATED_CATALOG_ID_PRESERVED",
      ImageAlt: actualAlt,
    };
    productRows.push({
      ...common,
      RecordType: "product",
      Indexable: true,
      PriceUSD: "See exact variation prices",
    });
    for (const variation of product.variations) {
      variations++;
      const fragment = `${url}#configuration-${variation.id}`;
      const hasID = html.includes(`id="configuration-${variation.id}"`);
      const configTerms =
        product.slug === "aws-vcpu-accounts"
          ? keywords.filter(
              (keyword) =>
                /^AWS \d+ vCPU$/i.test(keyword) &&
                configurationText(variation.name).includes(
                  configurationText(keyword),
                ),
            )
          : [];
      for (const term of configTerms)
        assigned.set(term, [
          ...(assigned.get(term) || []),
          {
            url: fragment,
            role: "configuration-label",
            name: variation.name,
            status: "CONFIGURATION_LABEL_MATCH",
          },
        ]);
      if (!hasID || !parsed.body.includes(variation.name))
        errors.push(
          `${product.slug}:${variation.id}: variation identity or fragment missing`,
        );
      const row = {
        ...common,
        RecordType: "variation",
        URL: canonical(fragment),
        VariationID: variation.id,
        VariationName: variation.name,
        PriceUSD:
          variation.priceCents === undefined
            ? "Quote required"
            : (variation.priceCents / 100).toFixed(2),
        Indexable: false,
        ConfigurationKeyword: configTerms.join(" | "),
        ConfigurationLabelPresent:
          hasID && parsed.body.includes(variation.name),
      };
      productRows.push(row);
      mapping.push({
        RecordType: "product-variation",
        URL: canonical(fragment),
        PageName: product.name,
        ProductID: product.slug,
        VariationID: variation.id,
        PrimaryKeyword: page.primaryKeyword,
        SecondaryKeywords: page.secondaryKeywords.join(" | "),
        MasterKeyword: configTerms.join(" | "),
        KeywordRole: "Parent-page strategy; exact catalog configuration",
        Status: "SHARED_PARENT_CANONICAL",
        Reason:
          "Variation names, specifications and prices preserved. No new indexable variant URL or sales authorization implied.",
        CanonicalURL: canonical(url),
      });
    }
  }
  const internal = JSON.parse(
    fs.readFileSync("data/internal/master-catalog.json", "utf8"),
  ).records.filter((record) => record.publicationStatus === "internal-only");
  for (const record of internal) {
    productRows.push({
      RecordType: "internal-pending",
      ProductID: record.productId,
      ProductName: record.productName,
      VariationID: record.variationId || record.id,
      VariationName: record.name,
      PriceUSD: (record.priceCents / 100).toFixed(2),
      KeywordStatus: "PUBLICATION_BLOCKED",
      AuthorizationStatus: "INTERNAL_ONLY_UNVERIFIED",
      Indexable: false,
      SlugStatus: "NO_PUBLIC_ROUTE_CREATED",
      MissingKeywords:
        "Not applicable: publication and supply authorization are not cleared.",
    });
    mapping.push({
      RecordType: "internal-pending",
      ProductID: record.productId,
      VariationID: record.variationId || record.id,
      PageName: record.productName,
      Status: "PUBLICATION_BLOCKED",
      Reason:
        "Internal master record; no public route, metadata or keyword target created.",
    });
  }
  for (const row of mapping)
    if (row.PrimaryKeyword)
      row.PrimarySource = keywords.some(
        (keyword) => normalize(keyword) === normalize(row.PrimaryKeyword),
      )
        ? "master"
        : "existing page/catalog identity";
  function disposition(keyword) {
    if (/buyawsaccountsai|buy aws accounts ai/i.test(keyword))
      return [
        "EXCLUDED_OTHER_BRAND",
        "Unrelated brand or domain; do not target on cloudvaultly.com.",
      ];
    if (/\b(buy|purchase|seller|for sale)\b/i.test(keyword))
      return [
        "DEFERRED_AUTHORIZATION",
        "No evidence authorizing account/credit/access resale or verified purchasable supply.",
      ];
    if (
      /\bGPU\b|model hosting|model deployment|inference hosting|server rental/i.test(
        keyword,
      )
    )
      return [
        "EXCLUDED_UNSUPPORTED_OFFERING",
        "No approved published GPU rental, model-hosting or deployment offering supports this keyword.",
      ];
    if (
      /API key|Claude|Anthropic|Activate|startup credits|Startups|credit program/i.test(
        keyword,
      )
    )
      return [
        "DEFERRED_SERVICE_OR_PROGRAM_EVIDENCE",
        "No verified dedicated credential, model entitlement, program approval or service scope supports targeting this term.",
      ];
    return [
      "NOT_TARGETED_SCOPE_UNVERIFIED",
      "Relevant topic may need dedicated verified content or service scope; not forced into existing pages.",
    ];
  }
  for (const keyword of keywords) {
    const destinations = assigned.get(keyword) || [];
    const [status, reason] = destinations.length
      ? [
          "MAPPED",
          "Implemented as a relevant research term or represented by an exact catalog configuration label. No supply authorization implied.",
        ]
      : disposition(keyword);
    review.push({ keyword, status, reason, destinations });
    if (destinations.length)
      for (const destination of destinations) {
        const parent = destination.url.split("#")[0];
        const page = database.pages.find((entry) => entry.url === parent);
        mapping.push({
          RecordType: "master-keyword",
          URL: canonical(destination.url),
          PageName: destination.name,
          PrimaryKeyword: page.primaryKeyword,
          SecondaryKeywords: page.secondaryKeywords.join(" | "),
          MasterKeyword: keyword,
          KeywordRole: destination.role,
          Status: destination.status,
          Reason: reason,
          CanonicalURL: canonical(parent),
        });
      }
    else
      mapping.push({
        RecordType: "master-keyword",
        MasterKeyword: keyword,
        Status: status,
        Reason: reason,
      });
  }
  const counts = Object.fromEntries(
    [...new Set(review.map((row) => row.status))].map((status) => [
      status,
      review.filter((row) => row.status === status).length,
    ]),
  );
  const missingBefore = database.pages
    .map((page) => ({
      url: page.url,
      previouslyUnassignedMasterTerms: page.secondaryKeywords.filter(
        (word) =>
          !previous.pages
            .find((entry) => entry.url === page.url)
            ?.secondaryKeywords.some(
              (old) => normalize(old) === normalize(word),
            ),
      ),
    }))
    .filter((row) => row.previouslyUnassignedMasterTerms.length);
  const result = {
    summary: {
      masterKeywords: keywords.length,
      indexablePages: database.pages.length,
      providers: products
        .map((p) => p.provider)
        .filter((p, i, a) => a.indexOf(p) === i).length,
      categoryFilters: database.categoryFilters.length,
      productGroups: products.length,
      variations,
      internalPendingRecords: internal.length,
      mappingRows: mapping.length,
      productReportRows: productRows.length,
      dispositions: counts,
      currentMissingOrIncorrectAssignments: errors,
      baselinePagesWithNewMasterAssignments: missingBefore.length,
      note: "Verbatim catalog names can be retained as derived primaries. Shared secondary terms are not duplicate primary targets. Configuration-label matches normalize vCPU spacing/plurals; they are not claims that a verbatim phrase was inserted.",
    },
    previouslyMissingMasterAssignments: missingBefore,
    keywords: review,
    errors,
  };
  fs.writeFileSync(
    "KEYWORD-MAPPING.csv",
    csv(mapping, [
      "RecordType",
      "URL",
      "PageName",
      "ProductID",
      "VariationID",
      "PrimaryKeyword",
      "PrimarySource",
      "SecondaryKeywords",
      "MasterKeyword",
      "KeywordRole",
      "Status",
      "Reason",
      "CanonicalURL",
    ]),
  );
  fs.writeFileSync(
    "PRODUCT-SEO-REPORT.csv",
    csv(productRows, [
      "RecordType",
      "URL",
      "ProductID",
      "ProductName",
      "VariationID",
      "VariationName",
      "PriceUSD",
      "PrimaryKeyword",
      "PrimarySource",
      "SecondaryKeywords",
      "ConfigurationKeyword",
      "ConfigurationLabelPresent",
      "KeywordStatus",
      "MissingKeywords",
      "AuthorizationStatus",
      "Indexable",
      "CanonicalURL",
      "H1MatchesCatalogName",
      "H1MatchesStrategy",
      "H2ContainsPrimary",
      "H3ContainsPrimary",
      "StructuredData",
      "SlugStatus",
      "ImageAlt",
    ]),
  );
  fs.writeFileSync(
    "docs/seo/master-keyword-review.json",
    JSON.stringify(result, null, 2) + "\n",
  );
  return result;
}
