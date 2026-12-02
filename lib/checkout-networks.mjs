import { configuredWallets } from "./direct-payments.mjs";
export const checkoutNetworks = [
  { id: "trc20", code: "TRC20", chain: "TRON" },
  { id: "bep20", code: "BEP20", chain: "BNB Smart Chain" },
  { id: "erc20", code: "ERC20", chain: "Ethereum" },
].map((network) => ({
  ...network,
  address:
    configuredWallets().find((wallet) => wallet.id === network.id)?.address ||
    null,
}));
