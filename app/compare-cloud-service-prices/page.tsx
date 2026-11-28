import { seoMetadata } from "@/lib/seo";
import { Comparison } from "@/components/commerce";
export const metadata = seoMetadata("/compare-cloud-service-prices/");
export default function Page() {
  return <Comparison />;
}
