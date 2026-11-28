import method from "@/data/payment-method.json";

/** Receiving configuration only: never a payment session or paid-order signal. */
export function PaymentMethod() {
  return (
    <section
      id="payment-method"
      className="field-note"
      aria-labelledby="payment-method-title"
      data-payment-active="false"
    >
      <h3 id="payment-method-title">USDT (BEP-20) receiving configuration</h3>
      <p>{method.network}. Payment activation is pending.</p>
      <label>
        Public receiving wallet — not an active payment request
        <input
          value={method.recipientAddress}
          readOnly
          autoComplete="off"
          spellCheck={false}
          aria-label="USDT BEP-20 receiving address"
        />
      </label>
      <p>
        Do not send funds without an active, confirmed invoice. Catalog totals
        are in USD; no USD-to-USDT payment quote has been issued. Token contract
        validation and transaction verification are not connected. Saved orders
        remain unpaid until a real payment is independently verified.
      </p>
    </section>
  );
}
