export type RequestLine = { slug: string; variation: string; quantity: number };
export const STORAGE_KEY: string;
export function lineKey(slug: string, variation: string): string;
export function addLine(
  lines: RequestLine[],
  item: Omit<RequestLine, "quantity"> & { quantity?: number },
): RequestLine[];
export function cleanLines(
  value: unknown,
  products: { slug: string; variations: { id: string }[] }[],
): RequestLine[];

export function consumeLines(
  lines: RequestLine[],
  submitted: RequestLine[],
): RequestLine[];
