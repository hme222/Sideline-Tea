import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import {
  ACTIVITY_PAGE_SIZE,
  countActivity,
  listActivity,
  type ActivityAction,
} from "@/data/activity";
import { requireUser } from "@/lib/auth";
import { first, type SearchParams } from "@/lib/params";
import { formatMoment } from "@/lib/time";

export const metadata: Metadata = { title: "Activity history" };

export default function HistoryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <p>
        <Link href="/picks">Back to my picks</Link>
      </p>
      <h1>Activity history</h1>
      <p>
        Every pick you have made, changed or removed, newest first, with the
        time it happened.
      </p>
      <Suspense fallback={<Loading label="Loading your history…" />}>
        <HistoryContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const ACTION_LABELS: Record<ActivityAction, { text: string; badge: string }> = {
  made: { text: "Made", badge: "badge ok" },
  changed: { text: "Changed", badge: "badge wait" },
  removed: { text: "Removed", badge: "badge bad" },
};

async function HistoryContent({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const user = await requireUser();
  // The page number lives in the URL (?page=2) so a spot in the history can be bookmarked.
  const pageParam = first((await searchParams).page);
  const requested = /^\d{1,4}$/.test(pageParam)
    ? Math.max(1, Number(pageParam))
    : 1;

  const total = await countActivity(user.id);
  const pages = Math.max(1, Math.ceil(total / ACTIVITY_PAGE_SIZE));
  const page = Math.min(requested, pages);
  const entries = await listActivity(user.id, page);

  if (total === 0) {
    return (
      <div className="empty-state">
        <p>
          Nothing here yet. Your history starts with your first pick.{" "}
          <Link href="/games">Go to this week&rsquo;s games</Link>.
        </p>
      </div>
    );
  }

  return (
    <>
      <p className="progress">
        {total} {total === 1 ? "entry" : "entries"}
        {pages > 1 && `. Page ${page} of ${pages}.`}
      </p>
      <ol
        className="card-list activity"
        reversed
        start={total - (page - 1) * ACTIVITY_PAGE_SIZE}
      >
        {entries.map((entry) => (
          <li key={entry.id} className="card">
            <p className="row">
              <span className={ACTION_LABELS[entry.action].badge}>
                {ACTION_LABELS[entry.action].text}
              </span>
              <time dateTime={entry.at.toISOString()} className="hint">
                {formatMoment(entry.at)}
              </time>
            </p>
            <h2 className="entry-title">
              {entry.pickId ? (
                <Link href={`/picks/${entry.pickId}`}>{entry.matchup}</Link>
              ) : (
                entry.matchup
              )}
            </h2>
            <p>
              Week {entry.week} · {entry.detail}
            </p>
          </li>
        ))}
      </ol>
      {pages > 1 && (
        <nav aria-label="History pages" className="row">
          {page > 1 && <Link href={`/history?page=${page - 1}`}>Newer</Link>}
          {page < pages && (
            <Link href={`/history?page=${page + 1}`}>Older</Link>
          )}
        </nav>
      )}
    </>
  );
}
