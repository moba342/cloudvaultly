import { OrderError, publicOrder } from "@/lib/orders/core";
import { repository } from "@/lib/orders/repository";
import {
  adminAuthorized,
  errorResponse,
  responseHeaders,
} from "@/lib/orders/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    if (!adminAuthorized(request)) throw new OrderError(404, "Not found.");
    const { state } = await repository.read();
    return Response.json(
      {
        orders: state.orders.map((o) => ({
          ...publicOrder(o),
          customer: o.customer,
        })),
      },
      { headers: responseHeaders },
    );
  } catch (error) {
    return errorResponse(error);
  }
}

// Management can cancel an unpaid order. No endpoint can fabricate paid status.
export async function POST(request: Request) {
  try {
    if (!adminAuthorized(request)) throw new OrderError(404, "Not found.");
    const { readBody } = await import("@/lib/orders/service");
    const input = await readBody(request);
    if (
      !input ||
      typeof input !== "object" ||
      !("id" in input) ||
      !("action" in input) ||
      typeof input.id !== "string" ||
      !/^CV-[A-F0-9]{24}$/.test(input.id) ||
      input.action !== "cancel"
    )
      throw new OrderError(
        400,
        "Only cancellation of an unpaid order is supported.",
      );
    for (let attempt = 0; attempt < 8; attempt++) {
      const { state, version } = await repository.read();
      const order = state.orders.find((o) => o.id === input.id);
      if (!order) throw new OrderError(404, "Order not found.");
      if (
        order.stockCommittedAt ||
        Boolean(
          order.chainerPayment &&
          !["expired", "unavailable"].includes(
            order.chainerPayment.providerStatus || "",
          ),
        ) ||
        !["unpaid", "failed"].includes(order.paymentStatus) ||
        (order.payment &&
          !(
            order.payment.verifiedAt &&
            ["failed", "expired"].includes(order.payment.providerStatus || "")
          ))
      )
        throw new OrderError(
          409,
          "A paid order cannot be cancelled through this endpoint.",
        );
      order.status = "cancelled";
      if (await repository.write(state, version))
        return Response.json(
          { order: publicOrder(order) },
          { headers: responseHeaders },
        );
    }
    throw new OrderError(503, "Order service is busy. Retry later.");
  } catch (error) {
    return errorResponse(error);
  }
}
