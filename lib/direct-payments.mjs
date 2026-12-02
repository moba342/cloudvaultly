import settings from "../data/direct-payments.json" with { type: "json" };
export function configuredWallets(configuration = settings) {
  if (!configuration.liveEnabled || configuration.token !== "USDT") return [];
  return configuration.networks
    .filter(
      (network) =>
        network.enabled &&
        typeof network.address === "string" &&
        (["bep20", "erc20"].includes(network.id)
          ? /^0x[0-9a-fA-F]{40}$/.test(network.address)
          : network.id === "trc20" &&
            /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(network.address)),
    )
    .map((network) => ({
      id: network.id,
      name: network.name,
      address: network.address,
      token: "USDT",
    }));
}
/** A merchant-priced manual invoice, never evidence that funds were received. */
export function directQuote(totalCents, networkId, configuration = settings) {
  if (
    !Number.isSafeInteger(totalCents) ||
    totalCents <= 0 ||
    configuration.priceRule !== "same-numeric-usd-amount"
  )
    return null;
  const wallet = configuredWallets(configuration).find(
    (wallet) => wallet.id === networkId,
  );
  if (!wallet) return null;
  const amount = `${Math.floor(totalCents / 100)}.${String(totalCents % 100).padStart(2, "0")}`;
  return {
    kind: "direct-wallet",
    networkId: wallet.id,
    network: wallet.name,
    address: wallet.address,
    token: "USDT",
    amount,
    priceRule: "same-numeric-usd-amount",
    confirmation: "manual-verification-required",
  };
}
