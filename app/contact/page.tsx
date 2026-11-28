import { seoMetadata } from "@/lib/seo";
import { Contact } from "@/components/commerce";
export const metadata = seoMetadata("/contact/");
export default function Page() {
  return <Contact />;
}
