import { chainerReady, syncChainerPayment } from "@/lib/payments/chainerpay";
import { getAvailability } from "@/lib/availability";
import { publicOrder, OrderError } from "@/lib/orders/core";
import { repository } from "@/lib/orders/repository";
import {
  ownsOrder,
  guestAccess,
  errorResponse,
  responseHeaders,
} from "@/lib/orders/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    if (
      !/^CV-[A-F0-9]{24}$/.test(id) ||
      !guestAccess(request).some((capability) => capability.id === id)
    )
      throw new OrderError(404, "Order not found or access denied.");
    const { state } = await repository.read();
    let order = state.orders.find((o) => o.id === id);
    if (!order || !ownsOrder(request, id, order.accessHash))
      throw new OrderError(404, "Order not found or access denied.");
    if (order.chainerPayment && chainerReady()) {
      const updated = await syncChainerPayment(
        repository,
        id,
        (line) => getAvailability(line.slug, line.variation).quantity,
      );
      if (updated) order = updated;
    }
    return Response.json(
      { order: publicOrder(order) },
      { headers: responseHeaders },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
