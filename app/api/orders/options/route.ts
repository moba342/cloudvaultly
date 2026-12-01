import { chainerRequested, chainerReady } from "@/lib/payments/chainerpay";
import { configuredWallets } from "@/lib/direct-payments.mjs";
import { products } from "@/lib/catalog";
import {
  eligibility,
  inventoryFor,
  responseHeaders,
} from "@/lib/orders/service";
import { repository, storageConfigured } from "@/lib/orders/repository";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  let ready = false;
  let state: import("@/lib/orders/core").Journal = {
    version: 1,
    orders: [],
    limits: {},
  };
  if (storageConfigured()) {
    try {
      state = (await repository.read()).state;
      ready = true;
    } catch {
      /* Closed until durable store is reachable. */
    }
  }
  if (chainerRequested() && !chainerReady()) ready = false;
  const inventory = Object.fromEntries(
    products.flatMap((product) =>
      product.variations.map((variation) => {
        const line = {
          slug: product.slug,
          variation: variation.id,
          quantity: 1,
        };
        return [
          `${line.slug}:${line.variation}`,
          inventoryFor(line, ready ? state : null),
        ];
      }),
    ),
  );
  const eligible = ready
    ? products.flatMap((p) =>
        p.variations
          .filter(
            (v) =>
              eligibility({ slug: p.slug, variation: v.id, quantity: 1 })
                .allowed && inventory[`${p.slug}:${v.id}`].orderable,
          )
          .map((v) => `${p.slug}:${v.id}`),
      )
    : [];
  return Response.json(
    {
      ready,
      eligible,
      inventory,
      paymentMode: chainerRequested()
        ? process.env.CHAINERPAY_MODE === "live"
          ? "chainerpay-live"
          : "chainerpay-test"
        : "direct-wallet",
      wallets: configuredWallets(),
    },
    { headers: responseHeaders },
  );
}
