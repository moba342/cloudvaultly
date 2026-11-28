import { seoMetadata } from "@/lib/seo";
import { FAQPage } from "@/components/commerce";
export const metadata = seoMetadata("/faq/");
export default function Page() {
  return <FAQPage />;
}
