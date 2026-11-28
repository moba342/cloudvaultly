import type { NextConfig } from "next";
const config: NextConfig = {
  output: "export",
  env: {
    NEXT_PUBLIC_SITE_URL:
      process.env.NEXT_PUBLIC_SITE_URL || "https://www.cloudvaultly.com",
  },
  trailingSlash: true,
  images: { unoptimized: true },
  devIndicators: false,
};
export default config;
