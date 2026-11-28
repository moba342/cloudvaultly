import { products } from "@/lib/catalog";
import { placeOrder, publicOrder } from "@/lib/orders/core";
import { repository } from "@/lib/orders/repository";
import {
  accessCode,
  accessCookie,
  eligibility,
  errorResponse,
  rateKey,
  readBody,
  responseHeaders,
} from "@/lib/orders/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  try {
    const input = await readBody(request);
    const key = request.headers.get("idempotency-key") || "";
    const code = accessCode(key);
    const order = await placeOrder({
      repository,
      input,
      catalog: products,
      key,
      accessCode: code,
      eligibility,
      rateKey: rateKey(request),
    });
    return Response.json(
      { order: publicOrder(order), recoveryCode: code },
      {
        status: 201,
        headers: {
          ...responseHeaders,
          "Set-Cookie": accessCookie(request, order.id, code),
        },
      },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
