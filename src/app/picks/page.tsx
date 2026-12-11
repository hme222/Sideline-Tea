import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Explain } from "@/components/explain";
import { Flash } from "@/components/flash";
import { Loading } from "@/components/loading";
import { ResultBadge } from "@/components/result-badge";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import { listWeeks, type PickResult } from "@/data/games";
import {
  countPicks,
  getRecord,
  listPicks,
  PICKS_PER_PAGE,
  pickedTeam,
  PICK_RESULTS,
  PICK_SORTS,
  type PickRecord,
  type PickSort,
} from "@/data/picks";
import { requireUser } from "@/lib/auth";
import { cleanSearch, first, parseWeek, type SearchParams } from "@/lib/params";
import { CONFIDENCE_LABELS, RESULT_LABELS } from "@/lib/terms";
import { formatKickoff } from "@/lib/time";

export const metadata: Metadata = { title: "My picks" };

export default function PicksPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <h1>My picks</h1>
      <Suspense fallback={<Loading label="Loading your picks…" />}>
        <PicksContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const MAX_SEARCH_LENGTH = 60;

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
  // Search and sort live in the URL too (?q=bills&sort=sure).
  const search = cleanSearch(first(params.q), MAX_SEARCH_LENGTH);
  const sortParam = first(params.sort);
  const sort: PickSort = Object.hasOwn(PICK_SORTS, sortParam)
    ? (sortParam as PickSort)
    : "recent";
  const requestedPage = /^\d{1,4}$/.test(first(params.page))
    ? Number(first(params.page))
    : 1;
  const isFiltered = week !== null || result !== null || search !== "";
  const removed = first(params.done) === "removed";

  const [{ picks, matching, page, pageCount }, total, record, weeks] =
    await Promise.all([
      listPicks(user.id, { week, result, search, sort, page: requestedPage }),
      countPicks(user.id),
      getRecord(user.id, week),
      listWeeks(user.id),
    ]);

  const from = (page - 1) * PICKS_PER_PAGE + 1;
  const to = from + picks.length - 1;
  /** A link to another page of this same search, filter and sort. */
  const pageHref = (target: number) => {
    const query = new URLSearchParams();
    if (week) query.set("week", String(week));
    if (result) query.set("result", result);
    if (search) query.set("q", search);
    if (sort !== "recent") query.set("sort", sort);
    if (target > 1) query.set("page", String(target));
    const text = query.toString();
    return text ? `/picks?${text}` : "/picks";
  };

  const decided = record.right + record.wrong;
  const winRate =
    decided > 0 ? Math.round((record.right / decided) * 100) : null;

  return (
    <>
      {removed && <Flash kind="ok">Pick removed.</Flash>}

      <section aria-labelledby="record-heading">
        <h2 id="record-heading">
          {week ? `Week ${week} record` : "Season record"}
        </h2>
        <p className="record">{formatRecord(record)}</p>
        <p>
          {winRate === null
            ? "No results yet. Your record starts once a game you picked is final."
            : `You got ${winRate}% right.`}{" "}
          {record.pending > 0 && `${record.pending} still to play.`}
        </p>
        <Explain term="record" />
        <p className="row">
          <Link href="/stats">See all your stats</Link>
          <Link href="/history">See your activity history</Link>
          <Link href="/recap">See your weekly recap</Link>
        </p>
      </section>

      <section aria-labelledby="list-heading">
        <h2 id="list-heading">All picks</h2>

        {total > 0 && (
          <form
            method="get"
            action="/picks"
            className="filters"
            role="search"
            aria-label="Search, filter and sort picks"
          >
            <TextField
              label="Search"
              name="q"
              type="search"
              defaultValue={search}
              hint="A team name, or words from your note."
              maxLength={MAX_SEARCH_LENGTH}
            />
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
                ...PICK_RESULTS.map((r) => ({
                  value: r,
                  label: RESULT_LABELS[r],
                })),
              ]}
              defaultValue={result ?? ""}
            />
            <SelectField
              label="Sort by"
              name="sort"
              options={Object.entries(PICK_SORTS).map(([value, { label }]) => ({
                value,
                label,
              }))}
              defaultValue={sort}
            />
            <button type="submit" className="btn secondary">
              Apply
            </button>
            {isFiltered && <Link href="/picks">Clear search and filters</Link>}
          </form>
        )}

        {total > 0 && (isFiltered || pageCount > 1) && picks.length > 0 && (
          <p className="progress" role="status">
            {pageCount > 1
              ? `Showing ${from}–${to} of ${matching} picks`
              : `Showing ${picks.length} of ${total} picks`}
            {search && ` matching “${search}”`}
            {pageCount > 1 && isFiltered && ` (${total} in all)`}.
          </p>
        )}

        {picks.length === 0 ? (
          <div className="empty-state">
            {total === 0 ? (
              <p>
                No picks yet. <Link href="/games">Make your first pick</Link>{" "}
                from this week&rsquo;s games.
              </p>
            ) : (
              <p>
                No picks match{search ? ` “${search}”` : " these filters"}.{" "}
                <Link href="/picks">Clear search and filters</Link> to see all{" "}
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
                  Week {pick.week} · You picked {pickedTeam(pick)}{" "}
                  <ResultBadge result={pick.result} />
                </p>
                <p className="hint">
                  {CONFIDENCE_LABELS[pick.confidence]} ·{" "}
                  {formatKickoff(pick.kickoff)}
                </p>
                {pick.note && <p className="hint">“{pick.note}”</p>}
              </li>
            ))}
          </ul>
        )}

        {pageCount > 1 && (
          <nav aria-label="Pages of picks" className="pager">
            {page > 1 ? (
              <Link href={pageHref(page - 1)} rel="prev">
                Previous 20
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
            <span>
              Page {page} of {pageCount}
            </span>
            {page < pageCount ? (
              <Link href={pageHref(page + 1)} rel="next">
                Next{" "}
                {Math.min(PICKS_PER_PAGE, matching - page * PICKS_PER_PAGE)}
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
          </nav>
        )}
      </section>
    </>
  );
}
