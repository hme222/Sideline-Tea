"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

// Links to each week, in a strip that scrolls sideways on a phone. The week lives in the URL (?week=14) so it can be bookmarked.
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
  const list = useRef<HTMLUListElement>(null);

  // On a phone the weeks scroll sideways, so start with the week being shown in view.
  useEffect(() => {
    const strip = list.current;
    const here = strip?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!strip || !here) return;
    strip.scrollLeft =
      here.offsetLeft - strip.clientWidth / 2 + here.offsetWidth / 2;
  }, [current]);

  if (weeks.length === 0) return null;
  return (
    <nav aria-label="Weeks">
      <ul className="week-nav" ref={list}>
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
