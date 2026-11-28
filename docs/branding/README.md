# CloudVaultly identity

**Selected concept: Aperture Core.** A custom faceted C forms a vault aperture around a cyan compute core. It doubles as the first letter of the wordmark, giving CloudVaultly a distinct signature that fits the existing header slot. Orange, cyan, platinum and black come directly from the current site palette.

**Alternate concept: Vault Bridge.** A softer C/V interlock, retained in `concept-b.svg`. Aperture Core was chosen for its clearer silhouette at 16–32 pixels.

Production assets are original vector artwork. Lettering uses outlined glyphs from the repository's existing Outfit 600 font; SVGs contain no raster tracing, stock symbols or external font dependencies.

## Files

- `public/assets/branding/cloudvaultly-header.svg` and `.png`: orange/cyan C and white wordmark, transparent.
- `public/assets/branding/cloudvaultly-footer.svg` and `.png`: platinum/cyan C and white wordmark, transparent.
- `public/assets/branding/cloudvaultly-wordmark.svg` and `.png`: primary horizontal signature.
- `public/assets/branding/cloudvaultly-compact.svg` and `.png`: standalone original mark.
- `public/assets/branding/cloudvaultly-monochrome.svg`: single-color mark.
- `public/assets/icons/cloudvaultly-icon.svg`: scalable favicon mark.
- `public/assets/icons/cloudvaultly-icon-{16,32,48,180,192,512}.png`: transparent square exports.
- `public/assets/icons/favicon.ico`: 16/32/48px multi-resolution favicon.
- `public/icon.svg` and `public/favicon.ico`: compatibility aliases.
- `docs/branding/concept-a.svg`, `concept-b.svg`, `concepts.svg`, `concepts.png`: concept review and presentation board. The board intentionally has a dark background; production logos remain transparent.

## Integration and usage

Header and footer use dedicated SVG files with accessible CloudVaultly home links. Existing logo slot dimensions, navigation, footer columns, product content and marketplace controls are preserved. Footer copyright identifies CloudVaultly. Favicon metadata includes SVG, PNG, ICO and Apple touch references. This asset pass does not rewrite unrelated page copy or SEO titles.

Use the primary version on dark backgrounds and the compact version for square spaces. Retain all proportions; allow at least one compute-core width around the mark. Do not rotate, stretch, add shadows inside the mark, or use gradients on lettering. Inspect the favicon at its actual 16/32px size when exporting.

SVG generation: `PYTHONPATH=/path/to/brand-tools python3 scripts/create-branding.py` with fonttools and brotli installed in isolated tooling. Raster/ICO export: `node scripts/export-branding.mjs` using the existing Sharp dependency. No application dependencies were added.
