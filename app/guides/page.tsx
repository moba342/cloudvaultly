import { RouteAlias, aliasMetadata } from "@/components/route-alias";
export const metadata = aliasMetadata("/cloud-service-buying-guide/");
export default function Page() {
  return <RouteAlias destination="/cloud-service-buying-guide/" />;
}
