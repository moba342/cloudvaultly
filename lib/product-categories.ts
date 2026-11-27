import definitions from "@/data/product-categories.json" with { type: "json" };
import { products, providerFor, type Product } from "./catalog";

export const productCategoryId = (product: Product) =>
  product.slug === "amazon-ses-accounts" ? "amazon-ses" : product.provider;
export const productCategories = definitions.map((category) => ({
  ...category,
  productCount: products.filter((p) => productCategoryId(p) === category.id)
    .length,
}));
export function resolveProductCategory(value: string | null) {
  if (!value || value === "all" || value.toLowerCase() === "all products")
    return undefined;
  return productCategories.find(
    (c) => c.id === value || c.label.toLowerCase() === value.toLowerCase(),
  );
}
export function productCategoryLabel(product: Product) {
  return (
    productCategories.find((c) => c.id === productCategoryId(product))?.label ||
    providerFor(product.provider).name
  );
}
export function matchesProductSearch(product: Product, query: string) {
  return [
    product.name,
    product.provider,
    product.category,
    productCategoryLabel(product),
    product.description,
    providerFor(product.provider).name,
    ...product.tags,
    ...product.variations.map((v) => v.name),
  ]
    .join(" ")
    .toLowerCase()
    .includes(query.trim().toLowerCase());
}
