import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap page-body empty-state">
      <span className="eyebrow blue">PAGE NOT FOUND</span>
      <h1>That path isn’t here.</h1>
      <p>Find your next service in the marketplace.</p>
      <Link
        prefetch={false}
        href="/cloud-service-pricing/"
        className="btn primary"
      >
        Browse services
      </Link>
    </div>
  );
}
