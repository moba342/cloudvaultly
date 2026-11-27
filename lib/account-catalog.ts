import type { Product } from "./catalog";

// Owner-supplied configurations and USD prices. Model labels are supplied labels, not verified access guarantees.
export const accountProducts: Product[] = [
  {
    slug: "aws-vcpu-accounts",
    name: "AWS vCPU Accounts",
    provider: "aws",
    category: "Cloud computing",
    icon: "cpu",
    description:
      "Compare listed AWS vCPU Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/aws-vcpu-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "AWS Free Trial accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 1500,
      },
      {
        id: "option-02",
        name: "AWS 8vCPUs accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 2500,
      },
      {
        id: "option-03",
        name: "AWS 32vCPUs accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 3500,
      },
      {
        id: "option-04",
        name: "AWS 64vCPUs accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 11000,
      },
      {
        id: "option-05",
        name: "AWS 128vCPUs accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 14500,
      },
      {
        id: "option-06",
        name: "AWS 256vCPUs accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 19900,
      },
      {
        id: "option-07",
        name: "AWS 512vCPUs accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 29900,
      },
      {
        id: "option-08",
        name: "AWS 640vCPUs accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 49900,
      },
      {
        id: "option-09",
        name: "AWS 1920vCPUs accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 129900,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "aws-credit-accounts",
    name: "AWS Credits Accounts",
    provider: "aws",
    category: "Setup & consulting",
    icon: "cloud",
    description:
      "Compare listed AWS Credits Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/aws-credit-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "AWS 5K Credits",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 125000,
      },
      {
        id: "option-02",
        name: "AWS 10K Credits",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 250000,
      },
      {
        id: "option-03",
        name: "AWS 25K Credits",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 650000,
      },
      {
        id: "option-04",
        name: "AWS 100K Credits",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 1800000,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "aws-bedrock-ai-accounts",
    name: "AWS Bedrock AI Accounts",
    provider: "aws",
    category: "AI & APIs",
    icon: "sparkles",
    description:
      "Compare listed AWS Bedrock AI Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/aws-bedrock-ai-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "32vCPUs 10RPM Bedrock Enabled Accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 7000,
      },
      {
        id: "option-02",
        name: "32vCPUs 50RPM Bedrock Enabled Accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 7000,
      },
      {
        id: "option-03",
        name: "256vCPUs 10K RPM Bedrock Enabled Accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 90000,
      },
      {
        id: "option-04",
        name: "512vCPUs 10K RPM and High TPM Bedrock Enabled Accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 550000,
      },
      {
        id: "option-05",
        name: "640vCPUs 10K RPM and High TPM Bedrock F5.2",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 650000,
      },
      {
        id: "option-06",
        name: "1920vCPUs 10K RPM and High TPM With 4.6 / 4.7 / 4.8 / Opus 5 / Fable 5 Supported",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 999900,
      },
      {
        id: "option-07",
        name: "AWS 5K Credits With 10K RPM Bedrock Enabled Accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 109900,
      },
      {
        id: "option-08",
        name: "AWS 10K Credits With 10K RPM Bedrock Enabled Accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 109900,
      },
      {
        id: "option-09",
        name: "AWS 25K Credits With 10K RPM Bedrock Enabled Accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 250000,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "azure-accounts",
    name: "Azure Accounts",
    provider: "azure",
    category: "Cloud computing",
    icon: "cloud",
    description:
      "Compare listed Azure Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/azure-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "Free Trial with $200 credits",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 3500,
      },
      {
        id: "option-02",
        name: "Pay as you go",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 5500,
      },
      {
        id: "option-03",
        name: "Azure 5K Credits Account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 755000,
      },
      {
        id: "option-04",
        name: "Azure 10K Credits Account with GPT Enabled",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 150000,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "azure-gpt-ai-accounts",
    name: "Azure GPT AI Accounts",
    provider: "azure",
    category: "AI & APIs",
    icon: "sparkles",
    description:
      "Compare listed Azure GPT AI Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/azure-gpt-ai-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "Azure 5K Credits With GPT 6 Astra High TPM T5",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 99900,
      },
      {
        id: "option-02",
        name: "Azure 10K Credits With GPT 6 Astra High TPM T5",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 199900,
      },
      {
        id: "option-03",
        name: "Azure 25K Credits With GPT 6 Astra High TPM T5",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 550000,
      },
      {
        id: "option-04",
        name: "Azure 100K Credits With GPT 6 Astra High TPM T5",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 1450000,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "digital-ocean-accounts",
    name: "Digital Ocean Accounts",
    provider: "digital-ocean",
    category: "Cloud hosting",
    icon: "server",
    description:
      "Compare listed Digital Ocean Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/digital-ocean-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "3 Droplets free trial",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 2000,
      },
      {
        id: "option-02",
        name: "10 Droplets free trial",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 3000,
      },
      {
        id: "option-03",
        name: "Port 25 open 200 droplets account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 580000,
      },
      {
        id: "option-04",
        name: "Port 25 open 500 droplets account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 980000,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "google-cloud-accounts",
    name: "Google Cloud Accounts",
    provider: "google-cloud",
    category: "Cloud computing",
    icon: "cloud",
    description:
      "Compare listed Google Cloud Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/google-cloud-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "Free Trial $300 accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 5500,
      },
      {
        id: "option-02",
        name: "GCP $300 Credits With Paid accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 8000,
      },
      {
        id: "option-03",
        name: "GCP 2K Credits With Paid accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 19900,
      },
      {
        id: "option-04",
        name: "GCP 5K Credits With Paid accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 69900,
      },
      {
        id: "option-05",
        name: "GCP 10K Credits With Paid accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 129900,
      },
      {
        id: "option-06",
        name: "GCP 25K Credits With Paid accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 299900,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "gcp-gemini-ai-accounts",
    name: "GCP VT Gemini AI Accounts",
    provider: "google-cloud",
    category: "AI & APIs",
    icon: "sparkles",
    description:
      "Compare listed GCP VT Gemini AI Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/gcp-gemini-ai-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "GCP 2K Credits With VT Gemini AI F5.2 and F5.2",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 29900,
      },
      {
        id: "option-02",
        name: "GCP 5K Credits With VT Gemini AI F5.2 and F5.2",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 99900,
      },
      {
        id: "option-03",
        name: "GCP 10K Credits With VT Gemini AI F5.2 and F5.2",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 189900,
      },
      {
        id: "option-04",
        name: "GCP 25K Credits With VT Gemini AI F5.2 and F5.2",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 550000,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "hetzner-accounts",
    name: "Hetzner Accounts",
    provider: "hetzner",
    category: "Cloud hosting",
    icon: "server",
    description:
      "Compare listed Hetzner Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/hetzner-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "Hetzner Free Trial Accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 3000,
      },
      {
        id: "option-02",
        name: "Hetzner Port Limit 50 Servers",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 3500,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "kamatera-accounts",
    name: "Kamatera Accounts",
    provider: "kamatera",
    category: "Cloud hosting",
    icon: "server",
    description:
      "Compare listed Kamatera Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/kamatera-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "Free trial account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 3000,
      },
      {
        id: "option-02",
        name: "Port 25 open account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 5000,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "linode-accounts",
    name: "Linode Accounts",
    provider: "linode",
    category: "Cloud hosting",
    icon: "server",
    description:
      "Compare listed Linode Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/linode-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "Free trial account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 3000,
      },
      {
        id: "option-02",
        name: "Port 25 open with 10 IP account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 12000,
      },
      {
        id: "option-03",
        name: "Port 25 open with 50 IP account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 48000,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "oracle-cloud-accounts",
    name: "Oracle Cloud Accounts",
    provider: "oracle-cloud",
    category: "Cloud computing",
    icon: "cloud",
    description:
      "Compare listed Oracle Cloud Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/oracle-cloud-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "Free trial account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 4500,
      },
      {
        id: "option-02",
        name: "Pay as you go account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 12000,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "ovhcloud-accounts",
    name: "OVHcloud Account",
    provider: "ovhcloud",
    category: "Cloud hosting",
    icon: "server",
    description:
      "Compare listed OVHcloud Account configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/ovhcloud-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "Free Trial 34vCPUs",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 3000,
      },
      {
        id: "option-02",
        name: "Paid 34vCPUs",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 8000,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "amazon-ses-accounts",
    name: "Amazon SES Account",
    provider: "aws",
    category: "Cloud hosting",
    icon: "server",
    description:
      "Compare listed Amazon SES Account configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/amazon-ses-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "SMTP 50K Daily Limits Account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 50000,
      },
      {
        id: "option-02",
        name: "SMTP 50K Daily Limits With 3 Regions Account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 89900,
      },
      {
        id: "option-03",
        name: "SMTP 100K Daily Limits Account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 159900,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "upcloud-accounts",
    name: "Upcloud Accounts",
    provider: "upcloud",
    category: "Cloud hosting",
    icon: "server",
    description:
      "Compare listed Upcloud Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/upcloud-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "Free Trial",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 3000,
      },
      {
        id: "option-02",
        name: "Upcloud Paid Accounts",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 7500,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "ibm-cloud-accounts",
    name: "IBM Cloud Accounts",
    provider: "ibm",
    category: "Cloud computing",
    icon: "cloud",
    description:
      "Compare listed IBM Cloud Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/ibm-cloud-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "Free trial account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 4500,
      },
      {
        id: "option-02",
        name: "Pay as you go account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 12000,
      },
      {
        id: "option-03",
        name: "IBM Port 25 Open account",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 8000,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "heroku-cloud-accounts",
    name: "Heroku Cloud Accounts",
    provider: "heroku",
    category: "Cloud hosting",
    icon: "server",
    description:
      "Compare listed Heroku Cloud Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/heroku-cloud-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "Free trial and port 25 open",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 5000,
      },
      {
        id: "option-02",
        name: "Heroku Port 25 open",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 8500,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
  {
    slug: "vultr-cloud-accounts",
    name: "Vultr Cloud Accounts",
    provider: "vultr",
    category: "Cloud hosting",
    icon: "server",
    description:
      "Compare listed Vultr Cloud Accounts configurations and select the option for your request. Provider eligibility, limits, and access require confirmation.",
    tags: ["USD pricing", "Configuration review"],
    image: "/assets/products/vultr-cloud-accounts.webp",
    variations: [
      {
        id: "option-01",
        name: "Vultr $200 Credit",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 3000,
      },
      {
        id: "option-02",
        name: "Vultr $250 Credit",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 5500,
      },
      {
        id: "option-03",
        name: "Vultr $95 Credit",
        description:
          "Listed configuration; credits, quotas, model access, and delivery require confirmation.",
        priceCents: 5500,
      },
    ],
    specs: [
      ["Currency", "USD"],
      [
        "Pricing",
        "Selected account configuration; cloud usage charges are separate",
      ],
      ["Eligibility", "Subject to provider requirements"],
      ["Credits & access", "Listed specifications require confirmation"],
      ["Delivery", "Confirmed before payment"],
    ],
  },
];

export const accountProviders = [
  {
    slug: "digital-ocean",
    name: "DigitalOcean",
    short: "DigitalOcean",
    icon: "digital-ocean",
    monogram: "DO",
    description:
      "Explore listed DigitalOcean account configurations. Provider eligibility and service scope require confirmation.",
  },
  {
    slug: "hetzner",
    name: "Hetzner",
    short: "Hetzner",
    icon: "hetzner",
    monogram: "HZ",
    description:
      "Explore listed Hetzner account configurations. Provider eligibility and service scope require confirmation.",
  },
  {
    slug: "kamatera",
    name: "Kamatera",
    short: "Kamatera",
    icon: "kamatera",
    monogram: "KA",
    description:
      "Explore listed Kamatera account configurations. Provider eligibility and service scope require confirmation.",
  },
  {
    slug: "linode",
    name: "Linode",
    short: "Linode",
    icon: "linode",
    monogram: "LI",
    description:
      "Explore listed Linode account configurations. Provider eligibility and service scope require confirmation.",
  },
  {
    slug: "oracle-cloud",
    name: "Oracle Cloud",
    short: "Oracle Cloud",
    icon: "oracle-cloud",
    monogram: "OC",
    description:
      "Explore listed Oracle Cloud account configurations. Provider eligibility and service scope require confirmation.",
  },
  {
    slug: "ovhcloud",
    name: "OVHcloud",
    short: "OVHcloud",
    icon: "ovhcloud",
    monogram: "OVH",
    description:
      "Explore listed OVHcloud account configurations. Provider eligibility and service scope require confirmation.",
  },
  {
    slug: "upcloud",
    name: "UpCloud",
    short: "UpCloud",
    icon: "upcloud",
    monogram: "UP",
    description:
      "Explore listed UpCloud account configurations. Provider eligibility and service scope require confirmation.",
  },
  {
    slug: "heroku",
    name: "Heroku",
    short: "Heroku",
    icon: "heroku",
    monogram: "HE",
    description:
      "Explore listed Heroku account configurations. Provider eligibility and service scope require confirmation.",
  },
  {
    slug: "vultr",
    name: "Vultr",
    short: "Vultr",
    icon: "vultr",
    monogram: "VU",
    description:
      "Explore listed Vultr account configurations. Provider eligibility and service scope require confirmation.",
  },
];
