import Link from "next/link";
import { Breadcrumb, PageHeading } from "@/components/commerce";

export const metadata = {
  title: "Marketplace guides",
  description:
    "Learn how to find cloud products, compare configurations, read listed pricing, and prepare a service request on Saphry.",
  alternates: { canonical: "/guides/" },
};
export default function Page() {
  return (
    <div className="wrap page-body">
      <Breadcrumb items={[{ label: "Guides" }]} />
      <PageHeading
        label="A CLEARER NEXT STEP"
        title="Know your way around the marketplace."
        description="Practical guides to finding, comparing, and configuring your next cloud service."
      />
      <div className="policy-content">
        <section id="find-products">
          <h2>Find the right product</h2>
          <p>
            Start with a product category or cloud provider. Use the catalog
            search and filters to narrow the available listings, then open a
            product to see its configurations.
          </p>
          <Link className="text-link" prefetch={false} href="/categories/">
            Explore product categories
          </Link>
        </section>
        <section id="compare-configurations">
          <h2>Compare configurations and prices</h2>
          <p>
            Every product configuration has a separate selection card. Selecting
            a card updates the displayed price. The configuration comparison
            table shows listed differences; missing details are marked as not
            specified.
          </p>
          <p>
            Use Compare service to compare up to three products. Listed
            configuration prices are in USD; cloud usage charges are separate. A
            listed credit, quota, or model label is not proof of availability or
            entitlement.
          </p>
          <Link className="text-link" prefetch={false} href="/compare/">
            Open product comparison
          </Link>
        </section>
        <section id="prepare-request">
          <h2>Save your selection and prepare a request</h2>
          <p>
            Select a configuration and choose Add to request. Your cart keeps
            configurations separate and lets you adjust quantities. Checkout can
            download a local request draft; contact details and project notes
            are optional.
          </p>
          <p>
            Payments, confirmed orders, and live order tracking are not
            connected. Downloading a draft does not submit it or collect
            payment. Provider authorization, eligibility, and availability must
            be verified before purchasing is enabled.
          </p>
          <Link className="text-link" prefetch={false} href="/cart/">
            View your cart
          </Link>
        </section>
      </div>
      <Link className="btn secondary mt-8" href="/faq/" prefetch={false}>
        Read frequently asked questions
      </Link>
    </div>
  );
}
