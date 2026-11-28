import { RouteAlias, aliasMetadata } from "@/components/route-alias";
export const metadata = aliasMetadata("/compare-cloud-provider-pricing/");
export default function Page() {
  return <RouteAlias destination="/compare-cloud-provider-pricing/" />;
}
