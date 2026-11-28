export type OfferingVerification = {
  evidenceReference: string;
  expiresAt: string;
  authorized: boolean;
  eligible: boolean;
  availability: "available" | "out-of-stock" | "unknown";
  quantityAvailable?: number;
};
export function configurationFacts(variation: {
  name: string;
}): [string, string][];
export function purchaseEligibility(input: {
  priceCents?: number;
  catalogAvailability?: {
    known: boolean;
    orderable: boolean;
    quantity: number | null;
  };
  verification?: OfferingVerification;
  checkoutReady?: boolean;
  quantity?: number;
  now?: number;
}): { allowed: boolean; reason: string };
