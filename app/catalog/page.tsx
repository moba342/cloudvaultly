import { Catalog } from "@/components/catalog";
import { Breadcrumb, PageHeading } from "@/components/commerce";
export const metadata = {
  title: "Cloud services marketplace",
  alternates: { canonical: "/catalog/" },
  description:
    "Browse cloud compute, AI API services, GPU infrastructure, hosting, and setup consulting. Filter by category and cloud provider.",
};
export default function Page() {
  return (
    <div className="wrap page-body">
      <Breadcrumb items={[{ label: "Marketplace" }]} />
      <PageHeading
        label="BUILT FOR WHAT YOU’RE BUILDING"
        title="Find your next cloud service."
        description="Compare platforms. Choose a configuration. Define your scope."
      />
      <Catalog />
    </div>
  );
}
