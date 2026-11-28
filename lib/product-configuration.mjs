/** Display only attributes explicitly present in the unchanged catalog label. */
export function configurationFacts(variation) {
  const label = variation.name;
  const rules = [
    ["Compute", /\d+\s*vCPUs?/i],
    ["Credits", /\$?\d+(?:\.\d+)?\s*K?\s*Credits?/i],
    ["Request rate", /\d+(?:\.\d+)?\s*K?\s*RPM/i],
    ["Token rate", /High\s+TPM/i],
    ["Capacity", /\d+\s*(?:Droplets|Servers)/i],
    ["IP addresses", /\d+\s*IPs?\b/i],
    ["Mail limit", /\d+\s*K?\s*Daily Limits/i],
    ["Regions", /\d+\s*Regions/i],
    ["Network", /Port\s+25\s+open/i],
    ["Billing", /Free Trial|Pay as you go|Paid/i],
  ];
  return rules.flatMap(([name, pattern]) => {
    const match = label.match(pattern);
    return match ? [[name, match[0]]] : [];
  });
}

/** UI eligibility is informational; an order backend must independently validate it. */
export function purchaseEligibility({
  priceCents,
  catalogAvailability,
  verification,
  checkoutReady = false,
  quantity = 1,
  now = Date.now(),
}) {
  if (
    catalogAvailability &&
    (!catalogAvailability.known ||
      !catalogAvailability.orderable ||
      (catalogAvailability.quantity !== null &&
        catalogAvailability.quantity < quantity))
  )
    return {
      allowed: false,
      reason: "This configuration or quantity is unavailable.",
    };
  if (
    !verification ||
    !verification.evidenceReference ||
    !Number.isFinite(Date.parse(verification.expiresAt)) ||
    Date.parse(verification.expiresAt) <= now
  )
    return {
      allowed: false,
      reason: "Availability and authorization require confirmation.",
    };
  if (verification.authorized !== true || verification.eligible !== true)
    return {
      allowed: false,
      reason: "Authorization and eligibility require confirmation.",
    };
  if (
    verification.availability !== "available" ||
    !Number.isInteger(verification.quantityAvailable) ||
    verification.quantityAvailable < quantity ||
    !Number.isInteger(quantity) ||
    quantity < 1
  )
    return {
      allowed: false,
      reason:
        verification.availability === "out-of-stock"
          ? "This configuration is out of stock."
          : "Availability requires confirmation.",
    };
  if (!Number.isSafeInteger(priceCents) || priceCents < 0)
    return { allowed: false, reason: "A confirmed quote is required." };
  if (!checkoutReady)
    return {
      allowed: false,
      reason: "Online purchasing is not connected. You can prepare a request.",
    };
  return {
    allowed: true,
    reason: "Verified for purchase; server validation is required at checkout.",
  };
}
