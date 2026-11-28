import { RouteAlias, aliasMetadata } from "@/components/route-alias";
export const metadata = aliasMetadata("/cloud-service-pricing/");
export default function Page() {
  return <RouteAlias destination="/cloud-service-pricing/" />;
}
