import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty-state">
      <h1>We could not find that page</h1>
      <p>It may have been removed, or the link may be wrong.</p>
      <Link href="/games" className="btn primary">
        Go to this week&rsquo;s games
      </Link>
    </div>
  );
}
