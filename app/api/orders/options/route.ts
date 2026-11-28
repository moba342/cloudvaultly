import { products } from "@/lib/catalog";
import { eligibility, responseHeaders } from "@/lib/orders/service";
import { repository, storageConfigured } from "@/lib/orders/repository";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  let ready = false;
  if (storageConfigured()) {
    try {
      await repository.read();
      ready = true;
    } catch {
      /* Closed until durable store is reachable. */
    }
  }
  const eligible = ready
    ? products.flatMap((p) =>
        p.variations
          .filter(
            (v) =>
              eligibility({ slug: p.slug, variation: v.id, quantity: 1 })
                .allowed,
          )
          .map((v) => `${p.slug}:${v.id}`),
      )
    : [];
  return Response.json(
    { ready, eligible, paymentMode: "pending-payment" },
    { headers: responseHeaders },
  );
}
