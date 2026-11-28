# Guest customer ordering

The storefront now uses the Next.js server runtime. `out/` contains copies of actual pre-rendered HTML solely for existing SEO, link and asset inspection. Deploy the Next.js project, not `out/`. Vercel’s Next adapter consumes pre-rendered artifacts during `onBuildComplete`; the local-only inspection copier therefore exits on Vercel after the native Next build succeeds. It must not copy files that the adapter has relocated. All existing canonical routes, catalog IDs, designs and asset files remain unchanged.

## Eligibility and inventory

`data/internal/order-authorization.json` is server-only. Add per-variation records under `variations`, keyed `product-id:variation-id`, only after authentic authorization evidence is supplied:

```json
{
  "authorized": true,
  "allowOrders": true,
  "evidenceReference": "reference to the actual authorization record",
  "expiresAt": "a real future expiry from that record"
}
```

Do not paste the illustrative fields above as real evidence. Owner-confirmed availability in `data/product-availability.json` is separate from provider authorization. `available-to-order` allows uncounted order acceptance when authorized; finite quantities reserve atomically. Quote-only items cannot be submitted as fixed-price orders. There are currently **no authorization records**: Buy Now and submission remain closed for those selections, independently of the working storage backend.

## Durable storage and security

Vercel private Blob store `cloudvaultly-orders` is linked to the production project. `BLOB_READ_WRITE_TOKEN`, `ORDER_ENCRYPTION_KEY` and `ORDER_ADMIN_TOKEN` are server-only environment variables. Encryption uses AES-256-GCM with fresh nonces and authenticated version context. Back up the encryption key securely: losing it makes saved orders unreadable. Never rotate it without a migration of existing records. No credentials belong in Git or `NEXT_PUBLIC_*`.

Run `node scripts/initialize-orders.mjs` with those environment variables before first launch. It preserves existing journals, tests independent private reads and conditional writes on a separate temporary diagnostic object, verifies anonymous reads fail, then deletes that object. The real order transaction is also exercised against an isolated encrypted diagnostic journal, including concurrent stock reservation and idempotent retry, then deleted. No test customer orders are inserted into the production journal.

The encrypted journal `orders/production/state.enc` uses strongly consistent uncached reads and ETag conditional writes. Order records, stock reservations, idempotency keys and submission rate limits commit together. A storage failure cannot yield an order receipt. This initial low-volume implementation caps retained orders at 1,000, its journal at 16MB, and submissions at 100/hour globally and 5/hour per email and trusted client identifier. Ordering fails closed at capacity: migrate/retain records in a transactional database before expanding. It is not an unlimited order database. Monitor Vercel Blob usage and backup/retention needs; expired orders remain retained until an explicit secure operator retention process is introduced.

## Checkout and tracking

Eligible guest customers enter name/email, select exact variations/quantities, and submit an order without registration. The server reconstructs prices from the unchanged catalog. A unique `CV-…` reference is returned only after durable persistence. Repeated identical submissions with the same idempotency key return the same order; conflicting retries fail. Unpaid reservations expire after 24 hours.

Receipts say **Order received / Pending payment / Unpaid**, never payment successful. A signed HttpOnly, SameSite cookie authorizes this browser's recent orders. The private recovery code displayed once at checkout restores access on another device through `/orders/`. The reference alone, an email address, URL flags, local cart state and transaction hashes cannot grant access or mark orders paid. Customer identity and private authorization fields are omitted from guest read responses. Order APIs are no-store/noindex and reject cross-origin writes.

`GET /api/admin/orders/` requires `Authorization: Bearer <ORDER_ADMIN_TOKEN>` and provides authenticated management records. `POST` to the same endpoint with JSON `{ "id": "real order reference", "action": "cancel" }` and `Origin: https://cloudvaultly.com` cancels unpaid orders atomically. There is no arbitrary mark-paid endpoint, public list, email-based lookup, or fake fulfillment status.

## Payments and support

The owner supplied manual USDT/BEP-20 receiving address is preserved. No Binance merchant gateway is connected. Exact token contract, USD-to-USDT invoice quoting, payment monitoring/finality and unique transaction matching are still missing. Do not ask customers to send an unspecified or parity-assumed amount. Pending orders are supported independently of online payment, but payment remains unpaid until a real verified integration is added. Catalog subtotals exclude uncalculated applicable tax, fees and provider usage; they are not payment invoices.

Telegram `@Benjmin_Martinez` and WhatsApp `+1 251 353 2578` open user-controlled support profiles. No message or customer data is transmitted automatically. No Telegram bot, WhatsApp API, transactional email or automatic payment confirmation is configured. Configure an approved notification provider separately if required.

## Validation

`npm run typecheck`, `npm run build`, `npm test`, `npm run test:seo`, `npm run test:urls`, `npm run test:browser`. Unit tests use synthetic catalog/authorization data and an atomic in-memory repository. Browser ordering success uses explicit API fixtures; it does not constitute a live authorized sale or payment. The private Blob diagnostic verifies the real durable storage connection. Record these distinctions in launch reports.

Storage SDK dependency note: its CLI-config dependency pinned Zod 4.1.11, affected by [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5). The scoped npm override updates that transitive dependency to the compatible patched 4.x range (at least 4.6.6), keeping the Blob SDK’s required conditional-write API. Recheck the lockfile and dependency audit when updating the SDK.
