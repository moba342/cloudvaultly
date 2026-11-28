import { safeEqual } from "@/lib/orders/core";
import { repository } from "@/lib/orders/repository";
import { deliverPaidNotifications } from "@/lib/orders/telegram";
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
  try {
    const result = await deliverPaidNotifications(repository);
    return Response.json(result, {
      status: result.configured ? 200 : 503,
      headers: responseHeaders,
    });
  } catch {
    return Response.json(
      { error: "Notification delivery deferred." },
      { status: 503, headers: responseHeaders },
    );
  }
}
