import migration from "../data/seo-routes.json" with { type: "json" };
const paths = new Map(Object.entries(migration));
const originals = new Map(
  Object.entries(migration).map(([old, url]) => [url, old]),
);
/** Canonical URLs are presentation identity; catalog/cart IDs never change. */
export function canonicalPath(value) {
  const match = value.match(/^([^?#]*)([?#].*)?$/);
  if (!match) return value;
  return (paths.get(match[1]) ?? match[1]) + (match[2] ?? "");
}
export function sourcePath(value) {
  return originals.get(value) ?? value;
}
export function productPath(id) {
  return canonicalPath(`/products/${id}/`);
}
export function providerPath(id) {
  return canonicalPath(`/providers/${id}/`);
}
export function productId(slug) {
  return sourcePath(`/products/${slug}/`).split("/")[2];
}
export function providerId(slug) {
  return sourcePath(`/providers/${slug}/`).split("/")[2];
}
export function productRouteSlug(id) {
  return productPath(id).split("/")[2];
}
export function providerRouteSlug(id) {
  return providerPath(id).split("/")[2];
}
