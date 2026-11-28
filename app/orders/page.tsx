import manual from "@/data/seo-primary-urls.json";
import { Suspense } from "react";
import { OrderTracking } from "@/components/orders/order-tracking";
const copy = manual.pages.find((p) => p.url === "/orders/")!;
export const metadata = {
  title: { absolute: copy.title },
  description: copy.description,
  alternates: { canonical: "https://cloudvaultly.com/orders/" },
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading order tracking…</p>}>
      <OrderTracking />
    </Suspense>
  );
}
