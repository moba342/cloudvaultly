import type { RequestLine } from "./request.mjs";
import type { CheckoutNetwork } from "./checkout-networks.mjs";
export type RequestDetails = {
  name: string;
  email: string;
  phone: string;
  telegram: string;
  notes: string;
};
export type ChainCheck = {
  status: string;
  checkedAt: string;
  network: string;
  txid: string;
  expectedCents: number;
  receiver: string;
  received?: string | null;
};
export function prepareSellerRequest(
  details: RequestDetails,
  cart: RequestLine[],
  catalog: {
    slug: string;
    name: string;
    variations: { id: string; name: string; priceCents?: number }[];
  }[],
  network: CheckoutNetwork,
  txid: string,
  check: ChainCheck | null,
): string;
export function telegramRequestUrl(
  username: string,
  text: string,
): string | null;
