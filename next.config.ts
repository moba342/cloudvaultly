import type { NextConfig } from "next";
import { SITE_ORIGIN } from "./lib/site-origin";
const config: NextConfig = {
  output: "export",
  env: {
    NEXT_PUBLIC_SITE_URL: SITE_ORIGIN,
  },
  trailingSlash: true,
  // Hosting owns one-hop legacy and canonical normalization, before filesystem routing.
  skipTrailingSlashRedirect: true,
  images: { unoptimized: true },
  devIndicators: false,
};
export default config;
