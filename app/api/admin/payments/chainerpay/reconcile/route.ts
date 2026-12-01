import { OrderError, publicOrder } from "@/lib/orders/core";
import { repository } from "@/lib/orders/repository";
import { getAvailability } from "@/lib/availability";
import {
  adminAuthorized,
  readJsonBody,
  responseHeaders,
  errorResponse,
} from "@/lib/orders/service";
import {
  chainerConfig,
  chainerRequest,
  attachChainerInvoice,
  reconcileChainerPayment,
} from "@/lib/payments/chainerpay";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  try {
    if (!adminAuthorized(request)) throw new OrderError(404, "Not found.");
    chainerConfig();
    const input = await readJsonBody(request);
    if (
      !input ||
      typeof input !== "object" ||
      !("id" in input) ||
      !("invoiceId" in input) ||
      typeof input.id !== "string" ||
      typeof input.invoiceId !== "string" ||
      !/^CV-[A-F0-9]{24}$/.test(input.id) ||
      !/^inv_[a-zA-Z0-9]+$/.test(input.invoiceId)
    )
      throw new OrderError(
        400,
        "Provide a valid order and existing invoice reference.",
      );
    const invoice = await chainerRequest(`/api/v1/invoices/${input.invoiceId}`);
    await attachChainerInvoice(repository, input.id, invoice);
    const order = await reconcileChainerPayment(
      repository,
      invoice,
      "operator-lookup",
      (line) => getAvailability(line.slug, line.variation).quantity,
    );
    return Response.json(
      { order: publicOrder(order) },
      { headers: responseHeaders },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
