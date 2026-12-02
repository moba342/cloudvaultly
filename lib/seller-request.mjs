import { cleanLines } from "./request.mjs";
export function prepareSellerRequest(
  details,
  cart,
  catalog,
  network,
  txid,
  check,
) {
  const fields = Object.fromEntries(
    ["name", "email", "phone", "telegram", "notes"].map((key) => [
      key,
      String(details[key] || "").trim(),
    ]),
  );
  if (
    [fields.name, fields.email, fields.phone, fields.telegram, txid].some(
      (value) => /[\u0000-\u001f\u007f]/.test(value),
    ) ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(fields.notes)
  )
    throw Error(
      "Contact details and transaction references must not contain control characters.",
    );
  if (txid.length > 66) throw Error("Shorten the transaction reference.");
  if (fields.name.length < 2 || fields.name.length > 100)
    throw Error("Enter your name (2–100 characters).");
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email) ||
    fields.email.length > 254
  )
    throw Error("Enter a valid email address.");
  if (
    fields.phone.length > 50 ||
    fields.telegram.length > 100 ||
    fields.notes.length > 2000
  )
    throw Error("Shorten your optional contact details or notes.");
  if (!network?.address)
    throw Error("Select a network with a confirmed receiving wallet.");
  const lines = cleanLines(cart, catalog);
  if (!lines.length) throw Error("Choose a product configuration first.");
  const usd = (n) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: n % 100 === 0 ? 0 : 2,
    }).format(n / 100);
  let total = 0,
    quote = false;
  const products = lines.map((line) => {
    const product = catalog.find((p) => p.slug === line.slug),
      variation = product.variations.find((v) => v.id === line.variation);
    if (variation.priceCents === undefined) {
      quote = true;
      return `${product.name} / ${variation.name} × ${line.quantity} — Quote required`;
    }
    const price = variation.priceCents * line.quantity;
    total += price;
    return `${product.name} / ${variation.name} × ${line.quantity} — ${usd(price)}`;
  });
  return [
    "ACCOUNT ORDER REQUEST",
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    `Phone: ${fields.phone || "Not provided"}`,
    `Telegram: ${fields.telegram || "Not provided"}`,
    "",
    ...products,
    `Total: ${usd(total)} USD${quote ? " + quote required" : ""}`,
    `Preferred payment: USDT ${network.code} — ${network.chain}`,
    `Receiving wallet: ${network.address}`,
    "",
    `TXID: ${txid.trim() || "Not provided"}`,
    `Blockchain check: ${check ? `${check.status} at ${check.checkedAt}` : "No payment has been checked yet."}`,
    `Received: ${check?.received ?? "Not checked"}${check?.received ? " USDT" : ""}`,
    `Order notes: ${fields.notes || "Not provided"}`,
    "",
    "Please confirm availability, the final USDT amount, receiving wallet, delivery and refund terms. This request is not proof of payment.",
  ].join("\n");
}
export function telegramRequestUrl(username, text) {
  if (!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(username))
    throw Error("Seller Telegram contact is invalid.");
  // Telegram clients may trim drafts at their message limit. Never silently truncate an order.
  if ([...text].length > 4096 || encodeURIComponent(text).length > 7500)
    return null;
  return `https://t.me/${username}?text=${encodeURIComponent(text)}`;
}
