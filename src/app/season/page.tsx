import type { Metadata } from "next";
import { PhotoBand } from "@/components/photo-band";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { countActivity } from "@/data/activity";
import { listMilestones } from "@/data/milestones";
import { getRecord } from "@/data/picks";
import { listRecapWeeks } from "@/data/recap";
import { getStats } from "@/data/stats";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "My season" };

// The one place for "how am I doing?": the headline numbers, and a way into
// the recap, the full list of picks, the stats and the history.
export default function SeasonPage() {
  return (
    <>
      <h1>My season</h1>
      <p>How you are doing, week by week and overall.</p>
      <Suspense fallback={<Loading label="Adding up your season…" />}>
        <SeasonContent />
      </Suspense>
    </>
  );
}

async function SeasonContent() {
  const user = await requireUser();
  const [stats, recapWeeks, historyCount, milestones] = await Promise.all([
    getStats(user.id),
    listRecapWeeks(user.id),
    countActivity(user.id),
    listMilestones(user.id),
  ]);

  if (stats.total === 0) {
    return (
      <div className="empty-state">
        <p>
          Your season starts with your first pick.{" "}
          <Link href="/games">Go to this week&rsquo;s games</Link>.
        </p>
      </div>
    );
  }

  const { right, wrong, ties, pending } = stats.overall;
  const decided = right + wrong;
  const recapWeek = recapWeeks[0] ?? null;
  const recapRecord = recapWeek ? await getRecord(user.id, recapWeek) : null;

  return (
    <>
      <dl className="stat-tiles">
        <div className="stat">
          <dt>Record</dt>
          <dd>
            {right}-{wrong}
            {ties > 0 && `-${ties}`}
          </dd>
          <dd className="hint">Right-wrong{ties > 0 && "-ties"}</dd>
        </div>
        <div className="stat">
          <dt>Picked right</dt>
          <dd>
            {decided === 0 ? "–" : `${Math.round((right / decided) * 100)}%`}
          </dd>
          <dd className="hint">
            {decided === 0
              ? "No results yet"
              : `${right} of ${decided} decided`}
          </dd>
        </div>
        <div className="stat">
          <dt>Picks made</dt>
          <dd>{stats.total}</dd>
          <dd className="hint">{pending} still to play</dd>
        </div>
      </dl>

      <section aria-labelledby="wins-heading">
        <h2 id="wins-heading">Small wins</h2>
        {milestones.length === 0 ? (
          <div className="empty-state">
            <p>
              Small wins show up here as your picks get results. The first one
              is your first right pick.
            </p>
          </div>
        ) : (
          <ul className="card-list">
            {milestones.map((milestone) => (
              <li key={milestone.key} className="card">
                <h3>{milestone.title}</h3>
                <p>{milestone.detail}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <PhotoBand photo="laces" />

      <ul className="card-list season-links">
        <li className="card">
          <h2>
            <Link href={recapWeek ? `/recap?week=${recapWeek}` : "/recap"}>
              Weekly recap
            </Link>
          </h2>
          <p>
            {recapWeek && recapRecord
              ? `Week ${recapWeek}: you went ${recapRecord.right}-${recapRecord.wrong}. The pick to brag about, the ones that got away, and a line to say on Monday.`
              : "Arrives when the first game you picked is final."}
          </p>
        </li>
        <li className="card">
          <h2>
            <Link
              href={
                recapWeek ? `/season/share?week=${recapWeek}` : "/season/share"
              }
            >
              Share your week
            </Link>
          </h2>
          <p>A card with your record and your best call, for the group chat.</p>
        </li>
        <li className="card">
          <h2>
            <Link href="/picks">All my picks</Link>
          </h2>
          <p>
            All {stats.total}, with search, filters and sorting. Change or
            remove one until kickoff.
          </p>
        </li>
        <li className="card">
          <h2>
            <Link href="/stats">My stats</Link>
          </h2>
          <p>
            Was your gut right? Your record at each confidence level, week by
            week, and the team you pick most
            {stats.favorite ? ` (the ${stats.favorite.team})` : ""}.
          </p>
        </li>
        <li className="card">
          <h2>
            <Link href="/history">Activity history</Link>
          </h2>
          <p>
            {historyCount} {historyCount === 1 ? "entry" : "entries"}: every
            pick you made, changed or removed, with the time.
          </p>
        </li>
      </ul>
    </>
  );
}
