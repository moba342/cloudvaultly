import { OrderError, digest, safeEqual } from "@/lib/orders/core";
import { repository } from "@/lib/orders/repository";
import {
  accessCookie,
  errorResponse,
  readBody,
  responseHeaders,
} from "@/lib/orders/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  try {
    const body = await readBody(request);
    if (
      !body ||
      typeof body !== "object" ||
      !("id" in body) ||
      !("code" in body) ||
      typeof body.id !== "string" ||
      !/^CV-[A-F0-9]{24}$/.test(body.id) ||
      typeof body.code !== "string" ||
      !/^[A-Za-z0-9_-]{43}$/.test(body.code)
    )
      throw new OrderError(404, "Order not found or access denied.");
    const { state } = await repository.read();
    const order = state.orders.find((o) => o.id === body.id);
    if (!order || !safeEqual(order.accessHash, digest(body.code)))
      throw new OrderError(404, "Order not found or access denied.");
    return Response.json(
      { ok: true },
      {
        headers: {
          ...responseHeaders,
          "Set-Cookie": accessCookie(request, order.id, body.code),
        },
      },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
