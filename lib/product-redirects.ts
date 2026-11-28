import redirects from "@/data/route-redirects.json";
export const productRedirects: Readonly<Record<string, string>> =
  Object.fromEntries(
    Object.entries(redirects)
      .filter(([source]) => source.startsWith("/products/"))
      .map(([source, destination]) => [source.split("/")[2], destination]),
  );
