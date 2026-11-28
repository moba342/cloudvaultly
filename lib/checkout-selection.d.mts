import type { RequestLine } from "./request.mjs";
export function checkoutSelection(
  query: string,
  cart: RequestLine[],
  catalog: {
    slug: string;
    variations: { id: string; priceCents?: number }[];
  }[],
): { mode: "cart" | "buy-now"; lines: RequestLine[]; error: string | null };
