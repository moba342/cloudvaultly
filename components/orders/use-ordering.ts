"use client";
import { useCallback, useEffect, useState } from "react";
import type { Availability } from "@/lib/availability";
export type OrderingOptions = {
  ready: boolean;
  eligible: string[];
  inventory: Record<string, Availability>;
  paymentMode: string;
  wallets: { id: string; name: string; address: string; token: string }[];
};
export function useOrdering(watchKey = "") {
  const [options, setOptions] = useState<OrderingOptions>({
    ready: false,
    eligible: [],
    inventory: {},
    paymentMode: "direct-wallet",
    wallets: [],
  });
  const [loaded, setLoaded] = useState(false);
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/orders/options/", {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Ordering unavailable");
        const data = await response.json();
        if (
          typeof data.ready !== "boolean" ||
          !Array.isArray(data.eligible) ||
          !data.eligible.every((id: unknown) => typeof id === "string")
        )
          throw new Error("Invalid availability response");
        setOptions({
          ready: data.ready,
          eligible: data.eligible,
          inventory: data.inventory || {},
          paymentMode:
            typeof data.paymentMode === "string"
              ? data.paymentMode
              : "direct-wallet",
          wallets: Array.isArray(data.wallets) ? data.wallets : [],
        });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setOptions((previous) => ({
            ...previous,
            ready: false,
            eligible: [],
          }));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoaded(true);
      });
    return () => controller.abort();
  }, [watchKey, revision]);
  useEffect(() => {
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [refresh]);
  return { ...options, refresh, loaded };
}
