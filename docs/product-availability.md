# Product availability

`data/product-availability.json` contains product defaults and every published variation ID. Catalog names, prices and specifications remain in their existing source files.

- Product `status`: null, `in-stock`, `available-to-order`, `limited-stock`, or `out-of-stock`.
- Variation `status`: `inherit` uses its product default; null explicitly leaves availability unknown; a public status overrides the default.
- `quantity`: actual nonnegative whole-unit inventory, or null if no quantity is recorded. Zero means Out of Stock unless orders are explicitly accepted. Positive quantities determine In Stock or Limited Stock using `limitedStockThreshold`.
- `expiresAt`: optional ISO expiry; expired or invalid records display no status.

Example confirmed variation: `{ "status": "inherit", "quantity": 2, "expiresAt": "2027-01-01T00:00:00Z" }`. This is an example, not a stock record.

On 2026-11-29, the owner confirmed that all currently published products and variations are available. All 20 public groups and 72 variations now show Available to Order. No stock quantities, delivery guarantees or provider authorizations are inferred; quantities remain null. The 22 internal unpublished records remain private. No stock claim is baked into artwork. Available states use green indicators; limited stock uses amber. Product-level availability aggregates variation records; it only shows Out of Stock when every variation is confirmed unavailable.

Rebuild and deploy after updating the static configuration. These public controls do not replace server-side authorization, reservations, price validation or payment confirmation. Existing draft cart remains usable for unknown records; live checkout is still inactive. Structured Offers are withheld until current authorization and connected checkout exist.
