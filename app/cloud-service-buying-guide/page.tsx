import { SEOEditorial } from "@/components/seo-editorial";
import { seoFor } from "@/lib/seo-keywords";
import { seoMetadata } from "@/lib/seo";
import Link from "next/link";
import { Breadcrumb, PageHeading } from "@/components/commerce";

export const metadata = seoMetadata("/cloud-service-buying-guide/");
export default function Page() {
  const seo = seoFor("/cloud-service-buying-guide/");
  return (
    <div className="wrap page-body">
      <Breadcrumb items={[{ label: "Guides" }]} />
      <PageHeading
        label="A CLEARER NEXT STEP"
        title={seo.h1}
        description={[seo.openingParagraph, seo.editorialContext]
          .filter(Boolean)
          .join(" ")}
      />
      <SEOEditorial url="/cloud-service-buying-guide/" />
      <Link className="btn secondary mt-8" href="/faq/" prefetch={false}>
        Read frequently asked questions
      </Link>
    </div>
  );
}
