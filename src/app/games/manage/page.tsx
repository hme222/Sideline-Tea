import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { Loading } from "@/components/loading";
import Link from "next/link";
import { Suspense } from "react";
import { WeekNav } from "@/components/week-nav";
import { getCurrentWeek, listGames, listWeeks } from "@/data/games";
import { requireUser } from "@/lib/auth";
import { first, parseWeek, type SearchParams } from "@/lib/params";
import { formatKickoff } from "@/lib/time";
import { PullScheduleButton } from "../pull-schedule-button";

// Calls to outside services (the schedule, the news, Claude) can take a while. Give them a minute.
export const maxDuration = 60;

export const metadata: Metadata = { title: "Schedule" };

// Housekeeping for the schedule, kept off the main games page so picking stays simple.
export default function ManageSchedulePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <p>
        <Link href="/games">Back to games</Link>
      </p>
      <h1>Schedule</h1>

      <section aria-labelledby="pull-heading">
        <h2 id="pull-heading">Pull the latest</h2>
        <p>
          This adds every regular-season game and fills in the results and
          scores of games that have been played. Your picks are not changed.
        </p>
        <PullScheduleButton />
      </section>

      <Suspense fallback={<Loading label="Loading the schedule…" />}>
        <ManageContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const DONE_MESSAGES: Record<string, { kind: "ok" | "error"; text: string }> = {
  added: { kind: "ok", text: "Game added." },
  changed: { kind: "ok", text: "Game updated." },
  removed: { kind: "ok", text: "Game removed, along with any pick for it." },
  missing: {
    kind: "error",
    text: "That game was not removed. It no longer exists.",
  },
};

async function ManageContent({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const params = await searchParams;
  const requestedWeek = parseWeek(first(params.week));
  const done = DONE_MESSAGES[first(params.done)];
  const [weeks, currentWeek] = await Promise.all([
    listWeeks(user.id),
    getCurrentWeek(user.id),
  ]);
  const week = requestedWeek ?? currentWeek;
  const games = week ? await listGames(user.id, week) : [];

  return (
    <section aria-labelledby="fix-heading">
      <h2 id="fix-heading">Fix a game by hand</h2>
      {done && <Flash kind={done.kind}>{done.text}</Flash>}
      <p>
        <Link href={week ? `/games/new?week=${week}` : "/games/new"}>
          Add a game
        </Link>
      </p>
      <WeekNav
        weeks={weeks}
        current={week}
        thisWeek={currentWeek}
        basePath="/games/manage"
      />
      {games.length === 0 ? (
        <div className="empty-state">
          <p>
            {week
              ? `No games in week ${week} yet. Pull the latest above, or add one.`
              : "No games yet. Pull the latest above, or add one."}
          </p>
        </div>
      ) : (
        <ul className="card-list picks-list">
          {games.map((game) => (
            <li key={game.id} className="card">
              <h3>
                {game.awayTeam} at {game.homeTeam}
              </h3>
              <p>{formatKickoff(game.kickoff)}</p>
              <p>
                <Link href={`/games/${game.id}/edit`}>
                  Edit
                  <span className="visually-hidden">
                    : {game.awayTeam} at {game.homeTeam}
                  </span>
                </Link>
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
