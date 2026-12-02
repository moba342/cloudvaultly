# Seller-request checkout

The manual checkout now prepares a local seller request, using CloudVaultly's existing palette, catalog, product URLs and cart. It replaces the long Purchase information/download block with four numbered sections. Operational ChainerPay ordering and private receipts remain available through the existing gateway mode.

## Receiving networks

| Network | Receiving address | Status |
| --- | --- | --- |
| USDT TRC20 / TRON | `TG8xgXfm7UFoek1VTFZasvdC4fhus2M89j` | Owner supplied; Base58Check validated |
| USDT BEP20 / BNB Smart Chain | `0x3bdb1efb243d1afcdf9780a84b5326e65dacf6c6` | Existing owner-supplied address |
| USDT ERC20 / Ethereum | Not supplied | Disabled |

Wallet checks establish address syntax/checksum, not proof of wallet control. Receiving configuration lives in `data/direct-payments.json`; no address is copied from the reference screenshot. The approved merchant price rule is $15 → 15 USDT. Unpriced services still require a quote and cannot run a fixed-amount transfer check.

## Read-only transaction checks

`POST /api/payments/verify-transfer/` accepts network, TXID and catalog lines only. It recalculates exact cents server-side, validates line identity and quantities, and uses existing encrypted storage for CAS-protected rate limits (20/IP/minute, 100/global/minute). Existing Blob credentials, initialized journal and order encryption key are required. It does not write orders or paid status.

- BSC: official public mainnet RPC by default; optional HTTPS `BSC_RPC_URL` override. Checks chain ID 56, successful receipt, finalized canonical block and Binance-pegged USDT contract `0x55d398326f99059ff775485246999027b3197955` (18 decimals).
- TRON: TronGrid mainnet Solidity receipt API, optional server-only `TRON_API_KEY`. Checks successful solidified receipt, TXID and official USDT contract `TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t` (6 decimals).
- Ethereum: requires both a separately confirmed wallet and HTTPS `ETHEREUM_RPC_URL`. Checks chain ID 1, finalized canonical block and official USDT contract `0xdac17f958d2ee523a2206206994597c13d831ec7` (6 decimals).

Recipient transfer values are summed using integer arithmetic. Failed, pending, wrong-token, wrong-recipient, underpaid and overpaid transfers cannot match. Provider errors/timeouts never indicate success. Results are bound to the exact network, wallet, TXID and current cart total; editing these clears the displayed result. A match is not proof that a public transaction belongs to this buyer or a new order. Only the existing authenticated merchant/gateway verification workflow can confirm actual orders and consume stock.

## Privacy and explicit sending

Contact fields remain in component memory until copying the request or explicitly opening a Telegram draft. They are not stored in local/session storage or sent to the transaction API. The existing cart persists independently. Required name/email, optional phone/Telegram/notes and review consent produce an editable-destination-free draft addressed to `@Benjmin_Martinez`, using the central seller contact. The request includes actual selected variations, quantities, totals, preferred network, TXID and check status. Customers must press Send in Telegram themselves. Oversized drafts use copy/paste instead of truncation. No Telegram message is sent automatically.

## References

- [Telegram public username draft links](https://core.telegram.org/api/links#public-username-links)
- [Ethereum JSON-RPC](https://ethereum.org/developers/docs/apis/json-rpc/)
- [BNB Smart Chain public RPC](https://docs.bnbchain.org/bnb-smart-chain/developers/json_rpc/json-rpc-endpoint/)
- [TRON receipt API](https://developers.tron.network/reference/gettransactioninfobyid-1)
- [TRON confirmation semantics](https://developers.tron.network/docs/confirmation-semantics)
- [Tether supported protocols](https://tether.to/en/supported-protocols/)

## Actual validation — 2026-12-03

- `npm run build`: passed with no build warnings.
- `npm run typecheck`: passed.
- `npm test`: 114 passed, zero failed/skipped.
- `npm run test:browser`: 109 passed, zero failed/skipped, using the production Next.js runtime. Includes all original pages, product/cart/gateway/private receipt coverage and four additional checkout security/state tests.
- `npm run test:seo`: passed; 41 indexable pages and 20 product pages retain keyword coverage and unique metadata.
- `npm run test:urls`: passed; zero errors.
- Focused checkout/wallet browser run: 16 passed. Responsive checks cover 320–1440px. Original palette and font assertions pass.
- Public read-only provider connectivity: BSC HTTP 200 / chain `0x38`; TRON Solidity mainnet HTTP 200 with a solidified block. These checks are not evidence of any payment.
- New deterministic tests cover finalized matching transfers, wrong chains/contracts/recipients, short/overpaid values, execution failure, missing receipts, noncanonical blocks, price tampering, missing networks, rate limits, stale results and explicit Telegram drafting.

The local options endpoint reports `ready:false`; the private order store is not connected in this local run. The verification endpoint therefore cannot perform a real successful transfer check here until the existing Blob token, encryption key and initialized journal are configured. Successful transfer cases were exercised using deterministic provider fixtures; no live payment, order confirmation, fulfillment or Telegram delivery is claimed. ERC20 additionally needs an owner-confirmed receiving address and Ethereum RPC. No deployment or commit was performed during validation. The owner subsequently approved publishing all changes.

The design checker remains `GATE: FAIL 30`: its remaining marketing-page layout assumptions are documented with exact output in [the design review](../design/seller-checkout-review.md). Its actual hidden-radio/focus findings were fixed; unchanged header/footer and requested stacked checkout structure were preserved. This is not represented as a passing design gate.
