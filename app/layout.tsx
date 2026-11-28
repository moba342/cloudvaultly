import { SITE_ORIGIN } from "@/lib/site-origin";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { StoreProvider } from "@/components/store";
import { Header, Footer } from "@/components/shell";
import "./globals.css";
import "@/styles/animations/motion.css";
import "@/styles/animations/pinned-chapters.css";
const origin = SITE_ORIGIN;
export const metadata: Metadata = {
  ...(origin ? { metadataBase: new URL(origin) } : {}),
  title: {
    default: "CloudVaultly — Cloud infrastructure for your next build",
    template: "%s | CloudVaultly",
  },
  description:
    "Compare cloud accounts, vCPU configurations, AI account products, and cloud credit options across leading providers.",
  openGraph: {
    type: "website",
    siteName: "CloudVaultly",
    title: "CloudVaultly — Cloud infrastructure for your next build",
    description: "Find cloud services that fit the way you build.",
    images: [
      {
        url: "/share.png",
        width: 1200,
        height: 630,
        alt: "CloudVaultly cloud infrastructure marketplace",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: [
      { url: "/assets/icons/cloudvaultly-icon.svg", type: "image/svg+xml" },
      {
        url: "/assets/icons/cloudvaultly-icon-32.png",
        type: "image/png",
        sizes: "32x32",
      },
      {
        url: "/assets/icons/cloudvaultly-icon-16.png",
        type: "image/png",
        sizes: "16x16",
      },
    ],
    shortcut: "/assets/icons/favicon.ico",
    apple: [
      {
        url: "/assets/icons/cloudvaultly-icon-180.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  other: { "page-type": "software", "site-kind": "software" },
};
export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-type="software"
      data-radius="soft"
      data-buttons="solid"
      data-motion="on"
    >
      <head>
        <link
          rel="preload"
          href="/fonts/outfit-0.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <StoreProvider>
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
