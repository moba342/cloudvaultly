import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { loadPublicCatalog } from "./load-public-catalog.mjs";
const { products } = await loadPublicCatalog();
const manifestPath = "docs/assets/product-heroes/manifest.json";
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const active = new Map(products.map((p) => [p.slug, p]));
const genuine = {
  aws: "aws",
  azure: "azure",
  "google-cloud": "google-cloud",
  ibm: "ibm",
};
fs.mkdirSync("public/assets/products/heroes", { recursive: true });
fs.mkdirSync("public/assets/products/studio", { recursive: true });
for (const item of manifest.assets) {
  const source = fs.readFileSync(item.original);
  if (item.private) {
    await sharp(source)
      .resize(768, 512)
      .webp({ quality: 88 })
      .toFile(path.join(path.dirname(item.original), `${item.slug}.webp`));
    continue;
  }
  const product = active.get(item.slug);
  if (!product) throw Error("No published product for " + item.slug);
  const logoId =
    item.slug === "amazon-ses-accounts" ? null : genuine[product.provider];
  let image = await sharp(source).resize(1536, 1024).toBuffer();
  if (logoId) {
    // Provider artwork stays unchanged; use a neutral white backing for dark marks.
    // Layer is separate from the generated raster and deterministic on regeneration.
    const plate = Buffer.from(
      `<svg width="1536" height="1024" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="tile" x2="1" y2="1"><stop stop-color="#30333a"/><stop offset=".3" stop-color="#1A1C23"/><stop offset="1" stop-color="#101115"/></linearGradient></defs><rect x="583" y="283" width="370" height="372" rx="74" fill="url(#tile)" stroke="#FF7E00" stroke-width="2"/><rect x="640" y="378" width="256" height="180" rx="25" fill="#ffffff"/></svg>`,
    );
    const mark = await sharp(`public/assets/logos/${logoId}.svg`)
      .resize(204, 126, { fit: "contain", background: "#ffffff" })
      .png()
      .toBuffer();
    image = await sharp(image)
      .composite([
        { input: plate, left: 0, top: 0 },
        { input: mark, left: 666, top: 405 },
      ])
      .png()
      .toBuffer();
  }
  await sharp(image)
    .webp({ quality: 90 })
    .toFile(`public/assets/products/heroes/${item.slug}-1536.webp`);
  await sharp(image)
    .resize(768, 512)
    .webp({ quality: 88 })
    .toFile(`public/assets/products/${item.slug}.webp`);
  for (const width of [320, 480])
    await sharp(image)
      .resize(width)
      .webp({ quality: 88 })
      .toFile(`public/assets/products/studio/${item.slug}-${width}.webp`);
  item.image = `/assets/products/${item.slug}.webp`;
  item.highResolution = `/assets/products/heroes/${item.slug}-1536.webp`;
  item.branding = logoId
    ? "retained-authentic-svg-overlay"
    : "plain-platform-name-no-fabricated-trademark";
  item.provider = product.provider;
}
const published = manifest.assets.filter((x) => !x.private);
if (
  published.length !== products.length ||
  !products.every((p) => published.some((x) => x.slug === p.slug))
)
  throw Error("Public image coverage mismatch");
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
fs.writeFileSync(
  "docs/assets/product-branding.json",
  JSON.stringify(
    {
      generator: "Built-in imagegen",
      style: "Orange Orbit configuration hero",
      palette: ["#000000", "#1A1C23", "#FF7E00", "#00F0FF"],
      products: published.map((x) => ({
        slug: x.slug,
        provider: x.provider,
        image: x.image,
        original: x.original,
        branding: x.branding,
        newlyGenerated: true,
      })),
    },
    null,
    2,
  ) + "\n",
);
fs.writeFileSync(
  "public/assets/products/manifest.json",
  JSON.stringify(
    {
      generator: "Built-in imagegen",
      style: "Orange Orbit configuration hero",
      assets: published.map((x) => ({
        file: x.slug + ".webp",
        product: x.slug,
        features: x.features,
        prompt: x.prompt,
        branding: x.branding,
      })),
      availability:
        "No stock claims embedded. Public statuses are controlled by data/product-availability.json.",
    },
    null,
    2,
  ) + "\n",
);
const csv =
  [
    [
      "Product group",
      "Provider",
      "Image",
      "High resolution",
      "Brand treatment",
    ],
    ...published.map((x) => [
      active.get(x.slug).name,
      x.provider,
      x.image,
      x.highResolution,
      x.branding,
    ]),
  ]
    .map((row) =>
      row.map((v) => '"' + String(v).replaceAll('"', '""') + '"').join(","),
    )
    .join("\n") + "\n";
fs.writeFileSync("docs/assets/product-heroes/PRODUCT-IMAGE-MAPPING.csv", csv);
console.log(
  `Exported ${published.length} public hero images and ${manifest.assets.length - published.length} private concepts.`,
);
