import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Explain } from "@/components/explain";
import { Loading } from "@/components/loading";
import { getStats, type Tally } from "@/data/stats";
import { requireUser } from "@/lib/auth";
import { CONFIDENCE_LABELS } from "@/lib/terms";

export const metadata: Metadata = { title: "My stats" };

export default function StatsPage() {
  return (
    <>
      <h1>My stats</h1>
      <p>
        Your season in numbers. Every one is counted from your picks each time
        you open this page.
      </p>
      <Suspense fallback={<Loading label="Counting your picks…" />}>
        <StatsContent />
      </Suspense>
    </>
  );
}

/** "62%" of decided picks that were right, or a dash when nothing is decided yet. */
function percentRight(tally: Tally): string {
  const decided = tally.right + tally.wrong;
  return decided === 0 ? "–" : `${Math.round((tally.right / decided) * 100)}%`;
}

function recordText(tally: Tally): string {
  return tally.ties > 0
    ? `${tally.right}-${tally.wrong}-${tally.ties}`
    : `${tally.right}-${tally.wrong}`;
}

async function StatsContent() {
  const user = await requireUser();
  const stats = await getStats(user.id);

  if (stats.total === 0) {
    return (
      <div className="empty-state">
        <p>
          No stats yet. <Link href="/games">Make your first pick</Link> and your
          numbers start here.
        </p>
      </div>
    );
  }

  const decided = stats.overall.right + stats.overall.wrong;
  const bestWeek = stats.byWeek
    .filter((week) => week.right + week.wrong > 0)
    .sort(
      (a, b) => b.right - a.right || a.wrong - b.wrong || a.week - b.week,
    )[0];

  return (
    <>
      <section aria-labelledby="numbers-heading">
        <h2 id="numbers-heading">Key numbers</h2>
        <dl className="stat-tiles">
          <div className="stat">
            <dt>Record</dt>
            <dd>{recordText(stats.overall)}</dd>
            <dd className="hint">
              Right-wrong{stats.overall.ties > 0 && "-ties"}
            </dd>
          </div>
          <div className="stat">
            <dt>Picked right</dt>
            <dd>{percentRight(stats.overall)}</dd>
            <dd className="hint">
              {decided === 0
                ? "No results yet"
                : `${stats.overall.right} of ${decided} decided`}
            </dd>
          </div>
          <div className="stat">
            <dt>Picks made</dt>
            <dd>{stats.total}</dd>
            <dd className="hint">{stats.overall.pending} still to play</dd>
          </div>
          <div className="stat">
            <dt>Current streak</dt>
            <dd>{stats.streak ? stats.streak.length : "–"}</dd>
            <dd className="hint">
              {stats.streak
                ? `${stats.streak.kind} in a row`
                : "Starts with your first result"}
            </dd>
          </div>
        </dl>
        <Explain term="record" />
      </section>

      <section aria-labelledby="gut-heading">
        <h2 id="gut-heading">Was your gut right?</h2>
        <p>How your picks turned out at each confidence level.</p>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th scope="col">How sure you were</th>
                <th scope="col">Right</th>
                <th scope="col">Wrong</th>
                <th scope="col">To play</th>
                <th scope="col">% right</th>
              </tr>
            </thead>
            <tbody>
              {stats.byConfidence.map((row) => (
                <tr key={row.confidence}>
                  <th scope="row">{CONFIDENCE_LABELS[row.confidence]}</th>
                  <td>{row.right}</td>
                  <td>{row.wrong}</td>
                  <td>{row.pending}</td>
                  <td>{percentRight(row)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Explain term="confidence" />
      </section>

      <section aria-labelledby="weeks-heading">
        <h2 id="weeks-heading">Week by week</h2>
        {bestWeek && (
          <p>
            Your best week so far: <strong>week {bestWeek.week}</strong>,{" "}
            {recordText(bestWeek)}.
          </p>
        )}
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th scope="col">Week</th>
                <th scope="col">Record</th>
                <th scope="col">To play</th>
                <th scope="col">% right</th>
              </tr>
            </thead>
            <tbody>
              {stats.byWeek.map((row) => (
                <tr key={row.week}>
                  <th scope="row">
                    <Link href={`/picks?week=${row.week}`}>
                      Week {row.week}
                    </Link>
                  </th>
                  <td>{recordText(row)}</td>
                  <td>{row.pending}</td>
                  <td>{percentRight(row)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="habits-heading">
        <h2 id="habits-heading">Your habits</h2>
        <dl className="stat-tiles">
          {stats.favorite && (
            <div className="stat">
              <dt>Team you pick most</dt>
              <dd className="stat-words">{stats.favorite.team}</dd>
              <dd className="hint">
                {stats.favorite.picks}{" "}
                {stats.favorite.picks === 1 ? "pick" : "picks"}
              </dd>
            </div>
          )}
          <div className="stat">
            <dt>Home teams picked</dt>
            <dd>{stats.pickedHome}</dd>
            <dd className="hint">of {stats.total} picks</dd>
          </div>
          <div className="stat">
            <dt>Away teams picked</dt>
            <dd>{stats.pickedAway}</dd>
            <dd className="hint">of {stats.total} picks</dd>
          </div>
        </dl>
        <Explain term="homeAway" />
      </section>

      <p className="row">
        <Link href="/picks">See all your picks</Link>
        <Link href="/history">See your activity history</Link>
        <Link href="/recap">See your weekly recap</Link>
      </p>
    </>
  );
}
