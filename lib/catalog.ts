import { accountProducts, accountProviders } from "./account-catalog";

export type Category =
  | "Cloud computing"
  | "AI & APIs"
  | "GPU infrastructure"
  | "Cloud hosting"
  | "Setup & consulting";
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
export const categories: Category[] = [
  "Cloud computing",
  "AI & APIs",
  "GPU infrastructure",
  "Cloud hosting",
  "Setup & consulting",
];
export const providers = [
  {
    slug: "aws",
    name: "Amazon AWS",
    short: "AWS",
    icon: "aws",
    description:
      "Compute, hosting, and authorized account setup for your AWS workloads.",
  },
  {
    slug: "azure",
    name: "Microsoft Azure",
    short: "Azure",
    icon: "azure",
    description:
      "Cloud infrastructure and AI service planning for the Microsoft ecosystem.",
  },
  {
    slug: "google-cloud",
    name: "Google Cloud",
    short: "Google Cloud",
    icon: "google-cloud",
    description: "Compute and AI infrastructure planning on Google Cloud.",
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
    slug: "aws-cloud-compute",
    image: "/assets/products/aws-vcpu-accounts.webp",
    name: "AWS cloud compute",
    provider: "aws",
    category: "Cloud computing",
    description:
      "Plan cloud compute around your application, region, and expected workload.",
    icon: "cloud",
    tags: ["vCPU compute", "Region selection"],
    variations: [
      {
        id: "general",
        name: "General purpose",
        description: "Balanced application and development workloads.",
      },
      {
        id: "compute",
        name: "Compute focused",
        description: "CPU-intensive application requirements.",
      },
      {
        id: "memory",
        name: "Memory focused",
        description: "Data-heavy workloads and in-memory processing.",
      },
    ],
    specs: [
      ["Platform", "Amazon Web Services"],
      ["Compute", "vCPU configuration on request"],
      ["Region", "Selected during consultation"],
      ["Billing", "Confirmed in your quote"],
    ],
  },
  {
    slug: "azure-ai-api",
    image: "/assets/products/azure-gpt-ai-accounts.webp",
    name: "Azure AI & API services",
    provider: "azure",
    category: "AI & APIs",
    description:
      "Choose AI API access and integration support around your use case.",
    icon: "sparkles",
    tags: ["AI integration", "API services"],
    variations: [
      {
        id: "api",
        name: "API consultation",
        description: "Model access, region, and workload planning.",
      },
      {
        id: "integration",
        name: "Integration support",
        description: "Application integration and usage planning.",
      },
    ],
    specs: [
      ["Platform", "Microsoft Azure"],
      ["Service", "AI API consultation"],
      ["Model access", "Subject to provider eligibility"],
      ["Usage limits", "Confirmed in your quote"],
    ],
  },
  {
    slug: "gpu-infrastructure",
    image: "/assets/products/gcp-gemini-ai-accounts.webp",
    name: "GPU infrastructure",
    provider: "google-cloud",
    category: "GPU infrastructure",
    description:
      "Scope GPU capacity for AI inference, training, and accelerated computing.",
    icon: "cpu",
    tags: ["GPU compute", "AI workloads"],
    variations: [
      {
        id: "inference",
        name: "Inference workload",
        description: "Serving and running AI models.",
      },
      {
        id: "training",
        name: "Training workload",
        description: "Model training and experimentation.",
      },
    ],
    specs: [
      ["Platform", "Google Cloud"],
      ["Accelerator", "Selected for your workload"],
      ["Capacity", "Subject to provider availability"],
      ["Region", "Confirmed in your quote"],
    ],
  },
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
    slug: "authorized-cloud-setup",
    image: "/assets/products/azure-accounts.webp",
    name: "Authorized account setup",
    provider: "azure",
    category: "Setup & consulting",
    description:
      "Get guidance on legitimate cloud account creation and provider requirements.",
    icon: "shield",
    tags: ["Account guidance", "Eligibility review"],
    variations: [
      {
        id: "setup",
        name: "Account setup",
        description: "Customer-owned cloud account configuration.",
      },
      {
        id: "review",
        name: "Eligibility review",
        description: "Review provider requirements and documentation.",
      },
    ],
    specs: [
      ["Platform", "Microsoft Azure"],
      ["Ownership", "Customer-owned account"],
      ["Eligibility", "Provider rules apply"],
      ["Credentials", "Never shared through this website"],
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
