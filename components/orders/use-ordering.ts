"use client";
import { useEffect, useState } from "react";
export type OrderingOptions = {
  ready: boolean;
  eligible: string[];
  paymentMode: string;
};
export function useOrdering() {
  const [options, setOptions] = useState<OrderingOptions>({
    ready: false,
    eligible: [],
    paymentMode: "pending-payment",
  });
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
          typeof data.ready === "boolean" &&
          Array.isArray(data.eligible) &&
          data.eligible.every((id: unknown) => typeof id === "string")
        )
          setOptions(data);
      })
      .catch(() => {
        /* Keep ordering closed if readiness cannot be verified. */
      });
    return () => controller.abort();
  }, []);
  return options;
}
