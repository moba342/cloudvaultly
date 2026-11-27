import type { NextConfig } from "next";
const config: NextConfig = {
  output: "export",
  env: {
    NEXT_PUBLIC_SITE_URL:
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://saphry-cloud-marketplace.giftedcondor8.chatgpt.site",
  },
  trailingSlash: true,
  images: { unoptimized: true },
  devIndicators: false,
};
export default config;
