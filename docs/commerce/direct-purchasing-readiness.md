# Direct purchasing readiness — 2026-11-28

## Actual inspection

- Next.js uses `output: "export"`; the deployed storefront has no application server API runtime.
- Buy Now already has a checkout-navigation branch but is correctly disabled by `purchaseEligibility`: no verification records or validated checkout are supplied.
- Variation selection, quantity limits, exact integer-cent unit/total prices and local cart persistence are implemented.
- Checkout currently downloads a local request; it does not create a payment session or order.
- Order tracking explicitly reports that no live order service is connected.
- Production environment inspection found only `NEXT_PUBLIC_SITE_URL`; no payment, inventory or database credentials were configured. Secret values were not retrieved.
- No authoritative stock, provider-authorization evidence, order database or fulfillment backend is present in the repository.

## Owner input pending

The owner selected **manual USDT transfers on BNB Smart Chain (BEP-20)** and supplied public address `0x3bdb1efb243d1afcdf9780a84b5326e65dacf6c6`. This is saved in `data/payment-method.json` and displayed as an inactive receiving configuration in checkout. Address syntax is valid; ownership, token contract, inventory and payment processing have not been independently verified. No merchant API access is available. A receiving address alone does not create orders or prove payment.

## Required for real automated purchasing

1. Receiving identity is supplied; confirm wallet control and the exact supported USDT token contract on BNB Smart Chain.
2. For the selected wallet method: a server-side BNB Smart Chain RPC/indexer integration, USD-to-USDT quote source and confirmation/finality policy. A receiving wallet needs no private key to accept transfers; do not request the private key. Binance Pay merchant credentials apply only if the owner later selects merchant API checkout.
3. Approved backend hosting/runtime and durable transactional database credentials.
4. Per-variation provider authorization/eligibility evidence, expiry, available quantity and fulfillment records. Unknown stock must remain unavailable.
5. Server-side repricing from the unchanged catalog, quantity limits and atomic stock reservation with expiry/release handling.
6. Server-issued invoice identity/expiry, replay-resistant transaction matching and idempotent receipt processing. Validate successful receipt, exact chain/token contract/decimals, recipient, payment amount and finality; a transaction must not pay multiple orders. Do not assume USD equals USDT.
7. Persisted payment/order/fulfillment events, actual payment confirmation and authenticated order lookup. Browser redirects and customer transfer claims are not payment proof.
8. End-to-end tests for confirmed, reverted, wrong-token, wrong-recipient and replayed transfers, plus expired invoices and stock reservation release. Use an approved test environment and controlled production verification; do not simulate a real paid order.

## Official references for the optional Binance Pay merchant alternative

- [Create order v3](https://developers.binance.info/en/docs/products/binance-pay-merchant/api-order-create-v3)
- [API signing rules](https://developers.binance.info/en/docs/products/binance-pay-merchant/api-common)
- [Webhook signature rules](https://developers.binance.info/en/docs/products/binance-pay-merchant/webhook-common)
- [Rotating webhook certificate API](https://developers.binance.info/en/docs/products/binance-pay-merchant/webhook-query-certificate-new)
- [Payment order notifications](https://developers.binance.info/en/docs/products/binance-pay-merchant/order-notification)

No gateway, inventory or order integration is claimed as connected by this report. Existing designs, catalog data and purchasing safeguards remain unchanged until actual integration prerequisites are available.

## Validation and current delivery status

TypeScript, production build, SEO validation, 29 unit tests and 58 browser tests passed. The new tests verify the exact supplied address, correct token/network labels, preserved USD pricing, inactive payment state and disabled Buy Now controls. These are configuration/safeguard checks, not real payment confirmation or backend integration tests. Direct purchasing, inventory reservation, transaction confirmation and live order tracking remain unconnected; do not report this deployment as an active payment gateway.
