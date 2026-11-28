export type DirectConfiguration = {
  token: string;
  liveEnabled: boolean;
  priceRule: string;
  networks: {
    id: string;
    name: string;
    address: string | null;
    enabled: boolean;
  }[];
};
export type DirectQuote = {
  kind: "direct-wallet";
  networkId: string;
  network: string;
  address: string;
  token: string;
  amount: string;
  priceRule: string;
  confirmation: "manual-verification-required";
};
export function configuredWallets(
  configuration?: DirectConfiguration,
): { id: string; name: string; address: string; token: string }[];
export function directQuote(
  totalCents: number,
  networkId: string,
  configuration?: DirectConfiguration,
): DirectQuote | null;
