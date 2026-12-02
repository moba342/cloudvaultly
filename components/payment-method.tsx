"use client";
import { configuredWallets } from "@/lib/direct-payments.mjs";
export function PaymentMethod({
  selected,
  onSelect,
  compact = false,
}: {
  compact?: boolean;
  selected?: string;
  onSelect?: (network: string) => void;
}) {
  const wallets = configuredWallets();
  return (
    <section
      id="payment-method"
      className="field-note"
      aria-labelledby="payment-method-title"
      data-payment-active={wallets.length ? "manual" : "false"}
      data-live-payments={wallets.length ? "true" : "false"}
    >
      <h3 id="payment-method-title">Direct USDT payment</h3>
      <p>
        Pay directly to the receiving wallet on your selected network. Payment
        is checked manually.
      </p>
      {wallets.length > 1 && onSelect ? (
        <fieldset>
          <legend>Payment network</legend>
          {wallets.map((wallet) => (
            <label key={wallet.id}>
              <input
                type="radio"
                name="payment-network"
                value={wallet.id}
                checked={selected === wallet.id}
                onChange={() => onSelect(wallet.id)}
              />{" "}
              {wallet.name}
            </label>
          ))}
        </fieldset>
      ) : null}
      {wallets
        .filter((wallet) => !selected || wallet.id === selected)
        .map((wallet) => (
          <div key={wallet.id}>
            <label htmlFor={`wallet-${wallet.id}`}>
              USDT receiving address — {wallet.name}
            </label>
            {compact ? (
              <textarea
                id={`wallet-${wallet.id}`}
                className="checkout-wallet-address"
                aria-label={`USDT ${wallet.id.toUpperCase()} receiving address`}
                value={wallet.address}
                readOnly
                rows={1}
                autoComplete="off"
                spellCheck={false}
              />
            ) : (
              <input
                id={`wallet-${wallet.id}`}
                aria-label={`USDT ${wallet.id.toUpperCase()} receiving address`}
                value={wallet.address}
                readOnly
                autoComplete="off"
                spellCheck={false}
              />
            )}
            <p>Send USDT on {wallet.name} only.</p>
          </div>
        ))}
      <p>
        Merchant pricing: a $15 order requires 15 USDT. Pay only the exact USDT
        amount and network shown on an accepted order receipt. A transfer,
        screenshot or transaction hash alone does not confirm payment.
      </p>
    </section>
  );
}
