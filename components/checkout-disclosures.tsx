export function CheckoutDisclosures() {
  return (
    <section
      id="purchase-terms"
      className="field-note"
      aria-labelledby="purchase-terms-title"
    >
      <h3 id="purchase-terms-title">Purchase information</h3>
      <p>
        Prices are in USD. Cloud usage charges are separate. Availability,
        eligibility, service scope, tax, fees, and delivery must be established
        before payment.
      </p>
      <p>
        Provider terms apply. Platform names do not imply affiliation. Account
        services are for customer-owned accounts; credits and model access
        depend on provider eligibility and authorization.
      </p>
      <p>
        Cancellation windows, completed-work charges, provider charges, and
        refund eligibility must be disclosed before purchase. Provider charges
        and credits remain subject to the provider’s terms.
      </p>
      <p>
        Eligible guest orders are saved as pending payment. An order receipt is
        not payment confirmation. Direct USDT transfers use the address, network
        and exact amount on the accepted order receipt. Payments are verified
        manually. Downloading a local draft does not create an order or incur a
        charge.
      </p>
    </section>
  );
}
