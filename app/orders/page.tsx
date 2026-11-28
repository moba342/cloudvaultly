import manual from "@/data/seo-primary-urls.json";
import { OrderTracking } from "@/components/commerce";
const copy = manual.pages.find((p) => p.url === "/orders/")!;
export const metadata = {
  title: { absolute: copy.title },
  description: copy.description,
  alternates: { canonical: "https://cloudvaultly.com/orders/" },
  robots: { index: false, follow: false },
};
export default function Page() {
  return <OrderTracking />;
}
