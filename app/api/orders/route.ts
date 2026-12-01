import { chainerRequested, chainerConfig } from "@/lib/payments/chainerpay";
import { configuredWallets, directQuote } from "@/lib/direct-payments.mjs";
import { products } from "@/lib/catalog";
import { placeOrder, publicOrder, privateOrders } from "@/lib/orders/core";
import { repository } from "@/lib/orders/repository";
import {
  accessCode,
  accessCookie,
  eligibility,
  errorResponse,
  rateKey,
  readBody,
  responseHeaders,
  guestAccess,
} from "@/lib/orders/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  try {
    const input = await readBody(request);
    const gateway = chainerRequested();
    const gatewayConfig = gateway ? chainerConfig() : undefined;
    const key = request.headers.get("idempotency-key") || "";
    const code = accessCode(key);
    const network =
      input &&
      typeof input === "object" &&
      "paymentNetwork" in input &&
      typeof input.paymentNetwork === "string"
        ? input.paymentNetwork
        : configuredWallets()[0]?.id;
    const order = await placeOrder({
      repository,
      input,
      catalog: products,
      key,
      accessCode: code,
      eligibility,
      rateKey: rateKey(request),
      ...(gateway
        ? {
            paymentIntent:
              gatewayConfig?.mode === "live"
                ? ("chainerpay-live" as const)
                : ("chainerpay-test" as const),
          }
        : {
            paymentQuote: (total: number) => directQuote(total, network || ""),
          }),
    });
    return Response.json(
      {
        order: publicOrder(order),
        recoveryCode: code,
        paymentAvailable: gateway || configuredWallets().length > 0,
      },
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

export async function GET(request: Request) {
  try {
    const capabilities = guestAccess(request);
    if (!capabilities.length)
      return Response.json({ orders: [] }, { headers: responseHeaders });
    const { state } = await repository.read();
    return Response.json(
      { orders: privateOrders(state.orders, capabilities) },
      { headers: responseHeaders },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
