# Direct USDT wallet payments

The owner selected direct live wallet transfers, replacing the unshipped NOWPayments sandbox integration. No payment processor HTTP client, checkout API client, IPN callback or provider keys are needed. Existing internal order APIs and private encrypted storage remain necessary for secure order creation, server pricing, inventory and tracking.

## Active merchant configuration

`data/direct-payments.json` holds the active receiving methods. BEP-20 is enabled using the exact owner-supplied address `0x3bdb1efb243d1afcdf9780a84b5326e65dacf6c6`. TRC20 remains disabled because an actual TRON receiving address has not been supplied. A general “yes” is not an address. Never label the BSC address as TRON.

The owner explicitly approved numerical USD-to-USDT merchant pricing: a $15 order requires 15 USDT. `lib/direct-payments.mjs` derives the exact amount from validated catalog cents; this is a pricing rule, not a live rate or market peg guarantee. Preserve all catalog USD prices. Unknown, malformed, disabled or unapproved methods cannot issue an invoice.

## Customer flow

Select an available, authorized product and variation → Buy Now or cart → guest checkout → saved pending-payment order → transfer exact USDT on the selected network to the saved receiving address → merchant review → private receipt/tracking.

The address, network and USDT amount are saved with the order and protected by the existing order access controls. Changes to future wallet configuration do not rewrite old invoices. Customers cannot mark their own orders paid. A customer-submitted hash/screenshot, URL flag, payment instruction or wallet address is not proof of funds. Do not pay expired or cancelled instructions.

Buy Now preserves unrelated cart items. Cart checkout consumes only ordered quantities. Stock reservations, expiry, server-side prices, quote-only offerings and provider-authorization checks remain unchanged. Missing authorization records still prevent actual order acceptance; owner-confirmed Available to Order labels do not independently prove authorization. This update does not pretend that every product has cleared those checks.

## Merchant review — no payment API

Independently check the actual receipt in your wallet or chain explorer: correct USDT token/contract, chain, recipient, full amount, transaction identity and sufficient confirmations. Do not use a screenshot alone.

With private server storage credentials configured, record an actually received payment:

```sh
node scripts/record-direct-payment.mjs --order CV-... --network bep20 --txid 0x... --recipient 0x... --amount 15 --attest-received
```

For a configured TRC20 invoice use `--network trc20`, its real TRON recipient and transaction ID. The command records the merchant's manual attestation; it does not contact a payment or blockchain API and must not be described as independent automated chain verification. Secret credentials remain in the server environment, never command arguments, source or chat.

The operation requires a matching saved invoice, full amount, a unique transaction and available stock. Retries are idempotent and paid stock stays committed after expiry. A reused transaction cannot pay for another order. Late stock conflicts, cancellations and refunds require genuine reconciliation; no false paid state is issued. There is no public mark-paid endpoint.

## Release and validation

The owner requested deployment of this direct-wallet update. No funds should be transferred by the agent for testing. Validate TypeScript, production build, unit/browser tests, SEO, preserved assets, live wallet display, manual unpaid status and anonymous accessibility. Report TRC20 as unavailable until a real address is supplied. Historical sandbox documents/tests are not the active payment method or proof of live funds received.
