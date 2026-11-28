import type { RequestLine } from "./request.mjs";
export type CheckoutDetails = {
  name: string;
  email: string;
  company: string;
  requirements: string;
};
export type CheckoutErrors = Partial<Record<keyof CheckoutDetails, string>>;
export type CheckoutDraft = {
  kind: "local-request-draft";
  submissionStatus: "not-submitted";
  paymentStatus: "not-collected";
  createdAt: string;
  details: CheckoutDetails;
  lines: (RequestLine & {
    productName: string;
    variationName: string;
    priceCents?: number;
  })[];
  subtotalCents: number;
  quoteRequired: boolean;
};
export function validateCheckoutDetails(input: Partial<CheckoutDetails>): {
  values: CheckoutDetails;
  errors: CheckoutErrors;
};
export function createCheckoutDraft(
  input: Partial<CheckoutDetails>,
  cart: RequestLine[],
  catalog: {
    slug: string;
    name: string;
    variations: { id: string; name: string; priceCents?: number }[];
  }[],
  createdAt?: string,
): CheckoutDraft;
export function checkoutDraftText(draft: CheckoutDraft): string;
