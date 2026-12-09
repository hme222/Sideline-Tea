import Link from "next/link";

// Links to each week. The week lives in the URL (?week=14) so it can be bookmarked.
export function WeekNav({
  weeks,
  current,
  basePath,
}: {
  weeks: number[];
  current: number | null;
  basePath: string;
}) {
  if (weeks.length === 0) return null;
  return (
    <nav aria-label="Weeks">
      <ul className="week-nav">
        {weeks.map((week) => (
          <li key={week}>
            <Link
              href={`${basePath}?week=${week}`}
              aria-current={week === current ? "page" : undefined}
            >
              Week {week}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
