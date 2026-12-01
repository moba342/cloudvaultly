import { OrderError, publicOrder } from "@/lib/orders/core";
import { repository } from "@/lib/orders/repository";
import {
  readBody,
  ownsOrder,
  guestAccess,
  eligibility,
  errorResponse,
  responseHeaders,
} from "@/lib/orders/service";
import { chainerConfig, startChainerPayment } from "@/lib/payments/chainerpay";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await readBody(request);
    const { id } = await context.params;
    if (
      !/^CV-[A-F0-9]{24}$/.test(id) ||
      !guestAccess(request).some((c) => c.id === id)
    )
      throw new OrderError(404, "Order not found.");
    const { state } = await repository.read();
    const order = state.orders.find((o) => o.id === id);
    if (!order || !ownsOrder(request, id, order.accessHash))
      throw new OrderError(404, "Order not found.");
    const config = chainerConfig();
    const result = await startChainerPayment(
      repository,
      id,
      (line) => eligibility(line).allowed,
      undefined,
      Date.now(),
      config.origin,
      config.mode,
      config.merchantStoreId,
    );
    return Response.json(
      { order: publicOrder(result) },
      { headers: responseHeaders },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
