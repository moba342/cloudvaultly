import { RouteAlias, aliasMetadata } from "@/components/route-alias";
export const metadata = aliasMetadata("/compare-cloud-service-prices/");
export default function Page() {
  return <RouteAlias destination="/compare-cloud-service-prices/" />;
}
