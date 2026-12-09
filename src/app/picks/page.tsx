import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Explain } from "@/components/explain";
import { Loading } from "@/components/loading";
import { ResultBadge } from "@/components/result-badge";
import { SelectField } from "@/components/select-field";
import { listWeeks, type PickResult } from "@/data/games";
import {
  countPicks,
  getRecord,
  listPicks,
  pickedTeam,
  PICK_RESULTS,
  type PickRecord,
} from "@/data/picks";
import { requireUser } from "@/lib/auth";
import { first, parseWeek, type SearchParams } from "@/lib/params";
import { RESULT_LABELS } from "@/lib/terms";
import { formatKickoff } from "@/lib/time";

export const metadata: Metadata = { title: "My picks" };

export default function PicksPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <h1>My picks</h1>
      <Suspense fallback={<Loading label="Loading your picks…" />}>
        <PicksContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function formatRecord(record: PickRecord): string {
  const base = `${record.right}-${record.wrong}`;
  return record.ties > 0 ? `${base}-${record.ties}` : base;
}

async function PicksContent({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const params = await searchParams;
  // Filters live in the URL (?week=14&result=right) so a filtered view can be bookmarked.
  const week = parseWeek(first(params.week));
  const resultParam = first(params.result);
  const result = PICK_RESULTS.includes(resultParam as PickResult)
    ? (resultParam as PickResult)
    : null;
  const isFiltered = week !== null || result !== null;

  const [picks, total, record, weeks] = await Promise.all([
    listPicks(user.id, { week, result }),
    countPicks(user.id),
    getRecord(user.id, week),
    listWeeks(user.id),
  ]);

  const decided = record.right + record.wrong;
  const winRate = decided > 0 ? Math.round((record.right / decided) * 100) : null;

  return (
    <>
      <section aria-labelledby="record-heading">
        <h2 id="record-heading">{week ? `Week ${week} record` : "Season record"}</h2>
        <p className="record">{formatRecord(record)}</p>
        <p>
          {winRate === null
            ? "No results yet. Your record starts once a game you picked is final."
            : `You got ${winRate}% right.`}{" "}
          {record.pending > 0 && `${record.pending} still to play.`}
        </p>
        <Explain term="record" />
      </section>

      <section aria-labelledby="list-heading">
        <h2 id="list-heading">All picks</h2>

        {total > 0 && (
          <form method="get" action="/picks" className="filters" aria-label="Filter picks">
            <SelectField
              label="Week"
              name="week"
              options={[
                { value: "", label: "All weeks" },
                ...weeks.map((w) => ({ value: String(w), label: `Week ${w}` })),
              ]}
              defaultValue={week ? String(week) : ""}
            />
            <SelectField
              label="Result"
              name="result"
              options={[
                { value: "", label: "All results" },
                ...PICK_RESULTS.map((r) => ({ value: r, label: RESULT_LABELS[r] })),
              ]}
              defaultValue={result ?? ""}
            />
            <button type="submit" className="btn secondary">
              Apply filters
            </button>
            {isFiltered && <Link href="/picks">Clear filters</Link>}
          </form>
        )}

        {picks.length === 0 ? (
          <div className="empty-state">
            {total === 0 ? (
              <p>
                No picks yet. <Link href="/games">Make your first pick</Link> from this
                week&rsquo;s games.
              </p>
            ) : (
              <p>
                No picks match these filters. <Link href="/picks">Clear filters</Link> to see all{" "}
                {total}.
              </p>
            )}
          </div>
        ) : (
          <ul className="card-list picks-list">
            {picks.map((pick) => (
              <li key={pick.id} className="card">
                <h3>
                  <Link href={`/picks/${pick.id}`}>
                    {pick.awayTeam} at {pick.homeTeam}
                  </Link>
                </h3>
                <p>
                  Week {pick.week} · You picked {pickedTeam(pick)} <ResultBadge result={pick.result} />
                </p>
                <p className="hint">{formatKickoff(pick.kickoff)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
