# Product artwork and provider identity

The current image system is Orange Orbit: 20 published product hero images with dark rounded panels, orange ambient light, central platform identities, orbit lines and catalog-specific floating pills. See `product-heroes/README.md`, `product-heroes/gallery.html` and `product-heroes/PRODUCT-IMAGE-MAPPING.csv`.

Built-in imagegen created the high-resolution raster sources; deterministic SVG overlays retain the four existing genuine marks (AWS, Azure, Google Cloud, IBM). Original colors and shapes remain unchanged. Other providers use plain name tiles, not invented official marks. Existing logo sources and trademark notes remain in `public/icons/icons-credits.json`; this is not verification of trademark permission, provider endorsement or sales authorization.

Alibaba/Atlantic concepts remain documentation-only and never activate internal catalog records. All 20 published groups have distinct artwork. `product-branding.json` maps active images; `originals/` retains previous unbranded illustration sources. Regenerate current assets with `node scripts/export-product-heroes.mjs` or the compatibility entry point `node scripts/export-product-art.mjs`.

Only product image presentation and the two previously shared image paths change. Commercial names, prices, IDs, variations, purchasing eligibility, layouts, motion, SEO metadata and CloudVaultly branding remain unchanged.
