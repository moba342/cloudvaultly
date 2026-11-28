import { RouteAlias, aliasMetadata } from "@/components/route-alias";
export const metadata = aliasMetadata("/shop-cloud-services-by-category/");
export default function Page() {
  return <RouteAlias destination="/shop-cloud-services-by-category/" />;
}
