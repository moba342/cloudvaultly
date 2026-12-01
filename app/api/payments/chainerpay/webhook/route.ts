import { OrderError } from "@/lib/orders/core";
import { repository } from "@/lib/orders/repository";
import { errorResponse, responseHeaders } from "@/lib/orders/service";
import { getAvailability } from "@/lib/availability";
import {
  chainerConfig,
  chainerRequest,
  verifyWebhook,
  reconcileChainerPayment,
} from "@/lib/payments/chainerpay";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  try {
    const { secret, mode } = chainerConfig();
    const reader = request.body?.getReader();
    if (!reader) throw new OrderError(400, "Missing event.");
    let size = 0;
    const chunks: Uint8Array[] = [];
    while (true) {
      const value = await reader.read();
      if (value.done) break;
      size += value.value.byteLength;
      if (size > 65536) {
        await reader.cancel();
        throw new OrderError(413, "Event too large.");
      }
      chunks.push(value.value);
    }
    const raw = Buffer.concat(chunks).toString("utf8");
    if (
      !verifyWebhook(
        secret,
        raw,
        request.headers.get("x-webhook-timestamp") || "",
        request.headers.get("x-webhook-signature") || "",
      )
    )
      throw new OrderError(400, "Invalid signature.");
    let event;
    try {
      event = JSON.parse(raw);
    } catch {
      throw new OrderError(400, "Invalid event.");
    }
    if (
      !event ||
      typeof event !== "object" ||
      event.livemode !== (mode === "live") ||
      !/^whd_[a-zA-Z0-9]+$/.test(event.id || "") ||
      event.id !== request.headers.get("x-webhook-id") ||
      event.type !== request.headers.get("x-webhook-event")
    )
      throw new OrderError(400, "Invalid payment event.");
    if (
      ![
        "invoice.paid",
        "invoice.underpaid",
        "invoice.expired",
        "merchant.plan_inactive",
      ].includes(event.type)
    )
      return Response.json({ received: true }, { headers: responseHeaders });
    const data =
      event.type === "merchant.plan_inactive"
        ? event.data?.invoice
        : event.data;
    if (
      !/^inv_[a-zA-Z0-9]+$/.test(data?.id || "") ||
      !/^CV-[A-F0-9]{24}$/.test(data?.order_id || "")
    )
      throw new OrderError(400, "Invalid invoice reference.");
    const { state } = await repository.read();
    const order = state.orders.find((o) => o.id === data.order_id);
    if (!order?.chainerPayment || order.chainerPayment.invoiceId !== data.id)
      throw new OrderError(409, "Invoice is not yet reconciled; retry event.");
    const invoice = await chainerRequest(`/api/v1/invoices/${data.id}`);
    if (invoice.order_id !== data.order_id || invoice.id !== data.id)
      throw new OrderError(409, "Retrieved invoice does not match event.");
    await reconcileChainerPayment(
      repository,
      invoice,
      event.id,
      (line) => getAvailability(line.slug, line.variation).quantity,
    );
    return Response.json({ received: true }, { headers: responseHeaders });
  } catch (error) {
    return errorResponse(error);
  }
}
