import Link from "next/link";
import { seoFor } from "@/lib/seo-keywords";
/** Approved prose only, using existing article styling; never a keyword dump. */
export function SEOEditorial({ url }: { url: string }) {
  const page = seoFor(url);
  if (!page.manualEditorial) return null;
  return (
    <div className="policy-content">
      {Object.entries(page.editorialSections).map(([title, body]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{body}</p>
        </section>
      ))}
      {page.editorialLinks.length > 0 && (
        <p>
          {page.editorialLinks.map((href, index) => (
            <span key={href}>
              {index > 0 && " · "}
              <Link href={href} prefetch={false}>
                {seoFor(href).pageName}
              </Link>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
