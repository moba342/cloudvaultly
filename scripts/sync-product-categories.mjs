import { readFileSync, writeFileSync } from "node:fs";
const master = JSON.parse(
  readFileSync("data/internal/master-catalog.json", "utf8"),
);
const aliases = {
  gcp: "google-cloud",
  digitalocean: "digital-ocean",
  oracle: "oracle-cloud",
};
const definitions = [
  ["aws", "AWS", "aws"],
  ["azure", "Microsoft Azure", "azure"],
  ["google-cloud", "Google Cloud", "google-cloud"],
  ["digital-ocean", "DigitalOcean", "digital-ocean"],
  ["hetzner", "Hetzner", "hetzner"],
  ["kamatera", "Kamatera", "kamatera"],
  ["linode", "Linode", "linode"],
  ["oracle-cloud", "Oracle Cloud", "oracle-cloud"],
  ["ovhcloud", "OVHcloud", "ovhcloud"],
  ["amazon-ses", "Amazon SES", "aws"],
  ["upcloud", "UpCloud", "upcloud"],
  ["ibm", "IBM Cloud", "ibm"],
  ["heroku", "Heroku", "heroku"],
  ["vultr", "Vultr", "vultr"],
  ["alibaba", "Alibaba Cloud", null],
  ["atlantic", "Atlantic Cloud", null],
];
const ids = new Set(
  master.records.map((r) =>
    r.productId === "amazon-ses-accounts"
      ? "amazon-ses"
      : r.providerId || aliases[r.providerSourceId] || r.providerSourceId,
  ),
);
for (const id of ids)
  if (!definitions.some((d) => d[0] === id))
    throw Error("Missing category metadata: " + id);
// Export category identity only. Never export pending products, prices or source claims.
const output = definitions
  .filter(([id]) => ids.has(id))
  .map(([id, label, icon]) => ({ id, label, icon }));
const expected = JSON.stringify(output, null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync("data/product-categories.json", "utf8") !== expected)
    throw Error("Run node scripts/sync-product-categories.mjs");
} else writeFileSync("data/product-categories.json", expected);
console.log(
  `${output.length} product categories synchronized; no internal product data exported.`,
);
