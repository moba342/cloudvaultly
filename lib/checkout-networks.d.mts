export type CheckoutNetwork = {
  id: string;
  code: string;
  chain: string;
  address: string | null;
};
export const checkoutNetworks: CheckoutNetwork[];
