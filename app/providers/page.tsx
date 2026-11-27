import Link from "next/link";
import { providers } from "@/lib/catalog";
import { ProviderIcon } from "@/components/shell";
import { Breadcrumb, PageHeading } from "@/components/commerce";
export const metadata = {
  title: "Cloud providers",
  alternates: { canonical: "/providers/" },
};
export default function Page() {
  return (
    <div className="wrap page-body">
      <Breadcrumb items={[{ label: "Cloud providers" }]} />
      <PageHeading
        label="A PLATFORM FOR YOUR PROJECT"
        title="Your preferred cloud. Your next step."
        description="Find service planning, infrastructure, and consulting across the supported cloud platforms."
      />
      <div className="provider-grid directory-grid">
        {providers.map((p) => (
          <Link
            prefetch={false}
            className="provider-card"
            key={p.slug}
            href={`/providers/${p.slug}/`}
          >
            <ProviderIcon id={p.icon} />
            <h2>{p.name}</h2>
            <p>{p.description}</p>
            <span className="provider-card-link">View services</span>
          </Link>
        ))}
      </div>
      <p className="independent-note">
        An independent marketplace. Platform names identify service coverage and
        do not imply partnership or endorsement.
      </p>
    </div>
  );
}
