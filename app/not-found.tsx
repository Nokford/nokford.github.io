import Link from "next/link";
export default function Missing() {
  return (
    <div className="wrap inner">
      <h1>Page not found</h1>
      <Link className="go" href="/">
        Return to Glassbox →
      </Link>
    </div>
  );
}
