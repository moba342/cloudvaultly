> Historical record: superseded by the owner-approved direct wallet payment update. NOWPayments clients, payment routes and sandbox commands are no longer active. See [direct-wallet-payments.md](direct-wallet-payments.md).

# NOWPayments sandbox — USDT on TRON (TRC20)

Owner approval covers sandbox integration only. No live API endpoint exists in this implementation; `NOWPAYMENTS_MODE=live` is rejected. Do not deploy, push to a branch that auto-deploys, or make a live charge without separate approval. Existing product data, prices, URLs and brand styling remain unchanged.

## Server configuration

Use a NOWPayments **sandbox** account and sandbox credentials, never live keys:

```dotenv
NOWPAYMENTS_MODE=sandbox
NOWPAYMENTS_SANDBOX_API_KEY=
NOWPAYMENTS_SANDBOX_IPN_SECRET=
NOWPAYMENTS_IPN_CALLBACK_URL=https://YOUR-APP/api/payments/nowpayments/ipn/
NOWPAYMENTS_SANDBOX_CASE=success
ORDER_STORE_NAMESPACE=sandbox/nowpayments
BLOB_READ_WRITE_TOKEN=
ORDER_ENCRYPTION_KEY=
ORDER_ADMIN_TOKEN=
```

The existing private Blob integration and encryption key can be reused with an isolated sandbox journal; do not point sandbox operations at `orders/production/state.enc`. Initialize that namespace using `node scripts/initialize-orders.mjs` with the configured environment after a build. The callback must be publicly reachable HTTPS without a login/protection challenge; localhost cannot receive provider IPNs. Request approval before exposing/deploying a new callback host. Configure payout wallets in the provider's sandbox account. Never reuse the old BSC `0x…` receiving address for TRON.

`success`, `common`, `failed` and `partially_paid` are provider sandbox scenarios. They are server-controlled, not customer parameters. Provider sandbox availability and TRC20 support must be verified using real sandbox credentials; there is no fallback to another currency or live processing.

## Flow and verification

1. The existing server validates eligibility, catalog prices and current stock and saves the guest order atomically.
2. A durable payment claim is saved before **one** server-side `POST /v1/payment`. The stored USD total is sent as `price_amount`, with `price_currency=usd` and `pay_currency=usdttrc20`; the provider supplies the actual crypto quote/address. Fees are not silently added to catalog prices.
3. Retrying a pending request reuses its payment. After a provider-verified `failed`/`expired` attempt, the customer can explicitly retry the same order: stock/authorization are checked again, the previous attempt is retained, and concurrent retry clicks create at most one new attempt. Replayed old failure callbacks cannot undo the new attempt. A network timeout after creation becomes `uncertain`; it must be reconciled by a verified IPN/provider record, not blindly POSTed again. If the provider definitively created nothing, operator reconciliation is required before replacing the attempt. This exception protects against duplicate invoices; it is not an ordinary manual-approval checkout step.
4. `/api/payments/nowpayments/ipn/` validates bounded JSON and a recursively key-sorted HMAC-SHA512 signature with constant-time comparison. It then independently retrieves `/v1/payment/{id}`. Callback contents alone do not establish payment.
5. Provider and saved records must match order/payment IDs, USD amount/currency, `usdttrc20`, crypto quote and deposit address. Only `finished` with `actually_paid >= pay_amount` confirms. Blockchain `confirmed`, partial payment, failure, expiration, tampering or a return URL never confirm an order.
6. Payment status and stock commitment update in one ETag transaction. Duplicate/concurrent notifications cannot consume twice, and stale notifications do not undo paid state. Pending/uncertain gateway attempts keep reservations; confirmed stock remains committed after expiry. Verified failures release unpaid reservations, refunds do not automatically restock, and late payment cannot confirm against stock already reserved elsewhere.

Receipts and `/orders/` identify **Sandbox order confirmed / Sandbox payment verified** explicitly and authorize no live fulfillment. Private receipt status is refreshed from the server. The existing guest capability cookie/access-code system protects receipts and recent orders; it is not a registered customer-account integration. API keys/IPN secrets are never public configuration or client bundle data.

## Validation and operational limits

- `npm run typecheck`, `npm run build`, `npm test`, `npm run test:browser`, `npm run test:seo`, `npm run test:urls`.
- `npm run test:payments:sandbox` requires the environment above and a running same-namespace callback server. It creates clearly synthetic operator test orders using existing catalog prices, runs provider `success` and `failed` scenarios, and waits for a real signed callback plus provider verification. Test records remain in the sandbox journal; no public product authorization record is created or bypassed. No API response is fabricated. Missing credentials produce a failure with variable names only.
- Offline contract tests deliberately inject fake provider responses; browser fixtures test receipt states without claiming a real processor connection.
- The existing encrypted journal is an initial low-volume store, not an unlimited database. Preserve its capacity/rate limits and migrate/retain committed inventory records before scaling or archiving. Payment claims and paid commitments must not be deleted by ordinary expiration cleanup.
- NOWPayments recommends a callback response within three seconds. Provider lookup uses a short timeout; storage/provider failures return non-success so notifications can retry. Configure provider IPN retries and monitor failed/uncertain events. Do not acknowledge an unpersisted payment as confirmed.

## Official sources

- [NOWPayments API and linked payment documentation](https://nowpayments.io/api)
- [Provider API endpoint reference](https://nowpayments.zendesk.com/hc/en-us/articles/21345824322717-API-and-endpoint-description)
- [IPN signature and retry setup](https://nowpayments.zendesk.com/hc/en-us/articles/21395546303389-IPN-and-how-to-setup)
- [Official sandbox collection](https://documenter.getpostman.com/view/7907941/T1LSCRHC)
