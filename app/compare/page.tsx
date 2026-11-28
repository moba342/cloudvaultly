import { seoMetadata } from "@/lib/seo";
import { Comparison } from "@/components/commerce";
export const metadata = seoMetadata("/compare/");
export default function Page() {
  return <Comparison />;
}
