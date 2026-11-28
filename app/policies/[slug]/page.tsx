import manual from "@/data/seo-primary-urls.json";
import { notFound } from "next/navigation";
import { Breadcrumb, PageHeading } from "@/components/commerce";
const policies: Record<
  string,
  { title: string; intro: string; sections: [string, string][] }
> = {
  privacy: {
    title: "Privacy notice",
    intro: "How CloudVaultly handles marketplace selections and guest orders.",
    sections: [
      [
        "Browser storage",
        "Cart and comparison selections are saved in your browser’s local storage. Private guest order access uses a signed HttpOnly cookie lasting up to 30 days. Removing site data clears browser selections and access; saved server orders remain. Keep your private recovery code secure.",
      ],
      [
        "Inquiry details",
        "Local inquiry and request drafts generate files on your device. Submitting an eligible guest order sends your name, email, optional company and requirements, and selected configurations to CloudVaultly’s order service. Orders are encrypted in private Vercel storage and available only through authenticated management or private guest access. Saved orders are retained until the operator applies its secure retention process; contact support for privacy requests.",
      ],
      [
        "Sensitive information",
        "Do not enter passwords, API keys, payment details, or identity documents into the forms.",
      ],
      [
        "Before transactions launch",
        "The business operator must publish its identity, contact channel, retention policy, and data processing details before enabling submissions or payments.",
      ],
    ],
  },
  terms: {
    title: "Service terms",
    intro: "Current service scope and request preparation terms.",
    sections: [
      [
        "Requests and quotations",
        "A saved cart or downloaded request is not an accepted order. Pricing, availability, delivery, and service scope must be confirmed before purchase.",
      ],
      [
        "Cloud provider requirements",
        "Customers must follow the applicable provider terms and eligibility rules. Provider names identify platforms and do not imply affiliation.",
      ],
      [
        "Accounts and credits",
        "Account setup is intended for customer-owned accounts. Cloud credits are subject to provider approval; consulting does not guarantee eligibility or credits.",
      ],
      [
        "Launch readiness",
        "Payment collection is not enabled in this build. Final contractual terms require the business operator’s approval before transactions are enabled.",
      ],
    ],
  },
  refunds: {
    title: "Refund policy",
    intro: "Refund terms must be agreed before any paid service begins.",
    sections: [
      [
        "Current payment status",
        "This build does not collect payments or create confirmed orders. Downloading a request does not incur a charge.",
      ],
      [
        "Service-specific terms",
        "Before purchase, the quote must state the cancellation window, completed-work charges, provider charges, and refund eligibility for the selected service.",
      ],
      [
        "Third-party services",
        "Cloud provider charges and credits are governed by the applicable provider terms. A marketplace service must not promise reversal of provider charges without confirmation.",
      ],
      [
        "Requesting help",
        "Use the contact page to prepare a service inquiry. The business operator must provide an active support channel before payment collection launches.",
      ],
    ],
  },
};
export function generateStaticParams() {
  return Object.keys(policies).map((slug) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const slug = (await params).slug;
  const copy = manual.pages.find((p) => p.url === `/policies/${slug}/`);
  return {
    title: { absolute: copy?.title || "Policy | CloudVaultly" },
    description: copy?.description,
    alternates: { canonical: `https://cloudvaultly.com/policies/${slug}/` },
    robots: { index: false, follow: true },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const p = policies[(await params).slug];
  if (!p) notFound();
  return (
    <div className="wrap page-body">
      <Breadcrumb items={[{ label: p.title }]} />
      <PageHeading
        label="SERVICE INFORMATION"
        title={p.title}
        description={p.intro}
      />
      <div className="policy-content">
        {p.sections.map(([title, body]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
