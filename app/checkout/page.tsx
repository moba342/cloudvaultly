import { Suspense } from "react";
import { Checkout } from "@/components/checkout/checkout";
export const metadata = {
  title: { absolute: "Checkout | CloudVaultly" },
  description:
    "Review selected CloudVaultly configurations, exact USD pricing and payment information.",
  alternates: { canonical: "https://cloudvaultly.com/checkout/" },
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <Suspense
      fallback={
        <p role="status" className="wrap page-body">
          Loading checkout…
        </p>
      }
    >
      <Checkout />
    </Suspense>
  );
}
