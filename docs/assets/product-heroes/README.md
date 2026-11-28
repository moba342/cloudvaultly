# Orange Orbit product hero system

Twenty published product groups share a 3:2 visual system: rounded dark graphite panels, orange ambient lighting, central platform tiles, fine orbital lines, three catalog-specific floating pills and a concise information strip. The reference and first AWS sample establish the direction; all 22 compositions are original imagegen outputs.

`manifest.json` stores the generation prompts, source PNGs, feature text, publication status and export paths. `PRODUCT-IMAGE-MAPPING.csv` maps every published product to its image. `gallery.html` previews the complete set locally.

High-resolution PNG originals are retained here. Public WebP exports live in `public/assets/products/heroes/` (1536 px), `public/assets/products/` (768 px) and `public/assets/products/studio/` (320/480 px). Existing storefront image URLs remain stable.

AWS, Azure, Google Cloud and IBM retain their genuine existing SVG marks as separate deterministic overlays. A neutral backing preserves original mark colors. Other platforms use plain provider-name tiles rather than fabricated official marks. Amazon SES has its own name. No endorsement or sales authorization is asserted.

Alibaba and Atlantic remain private design concepts in this directory, without public product records, routes or storefront exports. Feature pills reference catalog labels. Availability capsules were removed with imagegen from all 20 public compositions; original sources remain archived. Live availability is controlled separately by `data/product-availability.json`, and unknown records show no badge. No stock, verified delivery, warranty or delivery-speed claims are invented.

Regenerate with `node scripts/export-product-heroes.mjs`; the older `scripts/export-product-art.mjs` delegates to this exporter. Preserve catalog IDs, names, prices, variations, layouts, typography, Hero and motion. Check actual dimensions, catalog coverage, private-concept exclusion, TypeScript, build, SEO, unit and browser tests before publication.
