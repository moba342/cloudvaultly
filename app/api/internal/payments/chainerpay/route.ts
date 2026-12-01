import { safeEqual } from "@/lib/orders/core";
import { repository } from "@/lib/orders/repository";
import { getAvailability } from "@/lib/availability";
import { chainerReady, syncChainerPayment } from "@/lib/payments/chainerpay";
import { responseHeaders } from "@/lib/orders/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (
    !secret ||
    secret.length < 32 ||
    !safeEqual(request.headers.get("authorization") || "", `Bearer ${secret}`)
  )
    return Response.json(
      { error: "Not found." },
      { status: 404, headers: responseHeaders },
    );
  if (!chainerReady())
    return Response.json({ enabled: false }, { headers: responseHeaders });
  try {
    const started = Date.now();
    let checked = 0,
      deferred = 0;
    const { state } = await repository.read();
    const candidates = state.orders
      .filter(
        (o) =>
          o.chainerPayment?.invoiceId &&
          o.paymentStatus !== "paid" &&
          !o.chainerPayment.reservationReleasedAt,
      )
      .sort(
        (a, b) =>
          (a.chainerPayment?.checkedAt || 0) -
          (b.chainerPayment?.checkedAt || 0),
      );
    for (const order of candidates.slice(0, 20)) {
      if (Date.now() - started > 20000) break;
      try {
        await syncChainerPayment(
          repository,
          order.id,
          (line) => getAvailability(line.slug, line.variation).quantity,
        );
        checked++;
      } catch {
        deferred++;
      }
    }
    return Response.json(
      { enabled: true, checked, deferred },
      { headers: responseHeaders },
    );
  } catch {
    return Response.json(
      { error: "Reconciliation deferred." },
      { status: 503, headers: responseHeaders },
    );
  }
}
