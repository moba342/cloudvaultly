import type { Metadata } from "next";
import { SITE_ORIGIN } from "@/lib/site-origin";
export function aliasMetadata(destination: string): Metadata {
  return {
    title: "Page moved | CloudVaultly",
    robots: { index: false, follow: true },
    alternates: { canonical: new URL(destination, SITE_ORIGIN).href },
  };
}
/** Offline export fallback only. Production uses an actual edge HTTP 308. */
export function RouteAlias({ destination }: { destination: string }) {
  return (
    <>
      <meta httpEquiv="refresh" content={`0;url=${destination}`} />
      <p>
        <a href={destination}>Continue to CloudVaultly</a>
      </p>
    </>
  );
}
