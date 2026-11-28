export const STORAGE_KEY = "saphry-request-v1";
export function lineKey(slug, variation) {
  return `${slug}:${variation}`;
}
export function addLine(lines, item) {
  const quantity = item.quantity ?? 1;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99)
    return lines;
  const key = lineKey(item.slug, item.variation);
  if (lines.some((line) => lineKey(line.slug, line.variation) === key))
    return lines.map((line) =>
      lineKey(line.slug, line.variation) === key
        ? { ...line, quantity: Math.min(99, line.quantity + quantity) }
        : line,
    );
  return [...lines, { slug: item.slug, variation: item.variation, quantity }];
}
export function cleanLines(value, products) {
  if (!Array.isArray(value)) return [];
  const valid = value
    .filter(
      (line) =>
        line &&
        typeof line.slug === "string" &&
        typeof line.variation === "string" &&
        Number.isInteger(line.quantity) &&
        line.quantity > 0 &&
        line.quantity <= 99 &&
        products.some(
          (p) =>
            p.slug === line.slug &&
            p.variations.some((v) => v.id === line.variation),
        ),
    )
    .map(({ slug, variation, quantity }) => ({ slug, variation, quantity }));
  const merged = new Map();
  for (const line of valid) {
    const key = lineKey(line.slug, line.variation);
    const previous = merged.get(key);
    merged.set(key, {
      ...line,
      quantity: Math.min(99, line.quantity + (previous?.quantity || 0)),
    });
  }
  return [...merged.values()];
}

// Consume only the submitted snapshot; preserve additions made while submitting.
export function consumeLines(lines, submitted) {
  return lines.flatMap((line) => {
    const purchased = submitted.find(
      (item) =>
        lineKey(item.slug, item.variation) ===
        lineKey(line.slug, line.variation),
    );
    if (
      !purchased ||
      !Number.isInteger(purchased.quantity) ||
      purchased.quantity < 1
    )
      return [line];
    const remaining = line.quantity - purchased.quantity;
    return remaining > 0 ? [{ ...line, quantity: remaining }] : [];
  });
}
