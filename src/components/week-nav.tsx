import Link from "next/link";

// Links to each week. The week lives in the URL (?week=14) so it can be bookmarked.
export function WeekNav({
  weeks,
  current,
  thisWeek,
  basePath,
}: {
  weeks: number[];
  /** The week being shown. */
  current: number | null;
  /** The week it is today, which gets a marker even when another week is being shown. */
  thisWeek?: number | null;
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
              className={week === thisWeek ? "now" : undefined}
            >
              Week {week}
              {week === thisWeek && (
                <span className="visually-hidden"> (this week)</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
