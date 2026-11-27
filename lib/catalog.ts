import { accountProducts, accountProviders } from "./account-catalog";

export type Category =
  "Cloud computing" | "AI & APIs" | "Cloud hosting" | "Setup & consulting";
export type Product = {
  slug: string;
  name: string;
  provider: string;
  category: Category;
  description: string;
  icon: "cloud" | "cpu" | "sparkles" | "server" | "shield";
  tags: string[];
  image?: string;
  variations: {
    id: string;
    name: string;
    description: string;
    priceCents?: number;
  }[];
  specs: [string, string][];
};
export const providers = [
  {
    slug: "aws",
    name: "Amazon AWS",
    short: "AWS",
    icon: "aws",
    description:
      "AWS vCPU account configurations, credit account options, and Bedrock AI account products.",
  },
  {
    slug: "azure",
    name: "Microsoft Azure",
    short: "Azure",
    icon: "azure",
    description:
      "Azure account configurations and GPT AI account options for Microsoft cloud workloads.",
  },
  {
    slug: "google-cloud",
    name: "Google Cloud",
    short: "Google Cloud",
    icon: "google-cloud",
    description:
      "Google Cloud account and VT Gemini AI account configurations.",
  },
  {
    slug: "ibm",
    name: "IBM Cloud",
    short: "IBM Cloud",
    icon: "ibm",
    description:
      "Infrastructure selection and cloud account consulting for IBM Cloud.",
  },
  ...accountProviders,
];
export const products: Product[] = [
  {
    slug: "cloud-hosting",
    image: "/assets/products/digital-ocean-accounts.webp",
    name: "Cloud hosting",
    provider: "aws",
    category: "Cloud hosting",
    description:
      "Select cloud hosting for your website, application, or business platform.",
    icon: "server",
    tags: ["Web applications", "Hosting setup"],
    variations: [
      {
        id: "website",
        name: "Website hosting",
        description: "Static and content-driven websites.",
      },
      {
        id: "application",
        name: "Application hosting",
        description: "Web applications and API backends.",
      },
    ],
    specs: [
      ["Platform", "Amazon Web Services"],
      ["Workload", "Website or application"],
      ["Storage", "Scoped to your requirements"],
      ["Delivery", "Confirmed before purchase"],
    ],
  },
  {
    slug: "ibm-cloud-consulting",
    image: "/assets/products/ibm-cloud-accounts.webp",
    name: "Cloud credit consulting",
    provider: "ibm",
    category: "Setup & consulting",
    description:
      "Understand legitimate cloud credit programs and application requirements.",
    icon: "cloud",
    tags: ["Credit guidance", "Program eligibility"],
    variations: [
      {
        id: "eligibility",
        name: "Program eligibility",
        description: "Review applicable credit program criteria.",
      },
      {
        id: "planning",
        name: "Cloud cost planning",
        description: "Scope your infrastructure and spending needs.",
      },
    ],
    specs: [
      ["Platform", "IBM Cloud"],
      ["Service", "Credit program consultation"],
      ["Credit approval", "Determined by the provider"],
      ["Guarantee", "No credit approval guarantee"],
    ],
  },
  ...accountProducts,
];
export const providerFor = (slug: string) =>
  providers.find((p) => p.slug === slug)!;
export const faqs = [
  [
    "How does purchasing work?",
    "Select a service and configuration, add it to your request, and review the scope. Pricing, availability, and delivery must be confirmed in a quote before payment.",
  ],
  [
    "Are you affiliated with the cloud providers?",
    "This is an independent marketplace. Provider names identify the platforms covered by the services and do not imply a partnership or endorsement.",
  ],
  [
    "Are cloud credits guaranteed?",
    "No. Credit programs have eligibility rules, and approvals are determined by each cloud provider. Consulting does not guarantee credits.",
  ],
  [
    "Who owns the cloud account?",
    "Account setup services are intended for legitimate, customer-owned accounts. Never send passwords, API keys, or identity documents through an inquiry.",
  ],
  [
    "When will my service be delivered?",
    "Delivery depends on the service, scope, and provider availability. The delivery terms must be agreed before purchase.",
  ],
  [
    "Can I compare different services?",
    "Yes. Add up to three services to the comparison page to review their platform, category, and technical requirements side by side.",
  ],
];
