import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { Briefing } from "@/components/briefing";
import { Explain } from "@/components/explain";
import { Loading } from "@/components/loading";
import { ResultBadge } from "@/components/result-badge";
import { formatTeamRecord } from "@/components/team-record";
import { WeekNav } from "@/components/week-nav";
import {
  getCurrentWeek,
  getNextKickoff,
  listGames,
  listTeamRecords,
  listWeeks,
  type Game,
  type TeamRecord,
} from "@/data/games";
import { countPicks, getPick, getRecord, pickedTeam } from "@/data/picks";
import { listRecapWeeks } from "@/data/recap";
import { requireUser } from "@/lib/auth";
import { first, isId, parseWeek, type SearchParams } from "@/lib/params";
import { quickPick, undoPick } from "../picks/actions";
import { UNDO_WINDOW_MS } from "@/lib/undo";
import { formatCountdown, formatKickoff, formatToday } from "@/lib/time";
import { findTeam } from "@/lib/nfl-teams";
import { dismissPrimer } from "../start/actions";
import { PullScheduleButton } from "./pull-schedule-button";

// Calls to outside services (the schedule, the news, Claude) can take a while. Give them a minute.
export const maxDuration = 60;

export const metadata: Metadata = { title: "Games" };

export default function GamesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <h1>This week&rsquo;s games</h1>
      <p>Pick who you think wins each game before it kicks off.</p>

      <Suspense fallback={<Loading label="Loading games…" />}>
        <GamesContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function GamesContent({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const params = await searchParams;
  const requestedWeek = parseWeek(first(params.week));
  // Set by a one-tap pick, so the page can confirm what she just chose.
  const justId = first(params.just);
  const justPicked = isId(justId) ? await getPick(user.id, justId) : null;
  // Set after "Undo": done, or late when the window had passed or the game had kicked off.
  const undo = first(params.undo);
  const [weeks, currentWeek, records, totalPicks, recapWeeks] =
    await Promise.all([
      listWeeks(user.id),
      getCurrentWeek(user.id),
      listTeamRecords(user.id),
      countPicks(user.id),
      listRecapWeeks(user.id),
    ]);
  // The latest finished week of hers, shown at the top until the next one replaces it.
  const recapWeek = recapWeeks[0] ?? null;
  const recapRecord = recapWeek ? await getRecord(user.id, recapWeek) : null;
  const primerSeen = (await cookies()).get("primer")?.value === "seen";
  const week = requestedWeek ?? currentWeek;
  const games = week ? await listGames(user.id, week) : [];
  const nextKickoff = week ? await getNextKickoff(user.id, week) : null;
  const countdown = nextKickoff
    ? formatCountdown(new Date(), nextKickoff.kickoff)
    : null;

  // First run: a pointer to the short primer, until she dismisses it (remembered on this device).
  const primer =
    totalPicks === 0 && !primerSeen ? (
      <section aria-labelledby="primer-heading" className="card notice">
        <h2 id="primer-heading">New to football?</h2>
        <p>
          <Link href="/start">Football in 60 seconds</Link> covers what you need
          to make your first pick.
        </p>
        <form action={dismissPrimer}>
          <button type="submit" className="btn secondary">
            Not now
          </button>
        </form>
      </section>
    ) : null;

  // Undo is offered only for a pick that is still brand new: made a moment ago, not changed,
  // and the game has not kicked off. The action checks the same things again.
  const canUndo =
    justPicked !== null &&
    !justPicked.isLocked &&
    justPicked.updatedAt.getTime() === justPicked.createdAt.getTime() &&
    new Date().getTime() - justPicked.createdAt.getTime() <= UNDO_WINDOW_MS;

  // First visit: no games at all. Getting the schedule is the one thing to do.
  if (weeks.length === 0) {
    return (
      <>
        {primer}
        <section aria-labelledby="start-heading">
          <h2 id="start-heading">Start here</h2>
          <div className="empty-state">
            <p>
              No games yet. Pull this season&rsquo;s schedule to see this
              week&rsquo;s games.
            </p>
            <PullScheduleButton />
            <p>
              Or <Link href="/games/new">add a game by hand</Link>.
            </p>
          </div>
        </section>
      </>
    );
  }

  // Calculated from the list on every load; nothing here is stored.
  const picked = games.filter((game) => game.pick).length;
  const open = games.filter((game) => !game.pick && !game.isLocked).length;
  const missed = games.length - picked - open;

  // One question at a time. Brand new: start with the game people will be talking
  // about. After that: the next open game, earliest kickoff first.
  const isNew = totalPicks === 0;
  const question = isNew
    ? chooseFirstGame(games, records)
    : (games.find((game) => !game.pick && !game.isLocked) ?? null);

  return (
    <>
      {currentWeek && week !== currentWeek && (
        <p>
          You are looking at week {week}.{" "}
          <Link href="/games">Go to this week (week {currentWeek})</Link>.
        </p>
      )}

      {undo === "done" && (
        <section
          aria-labelledby="undo-heading"
          className="card notice"
          role="status"
        >
          <h2 id="undo-heading">Pick removed.</h2>
          <p>That game is open again. Pick whenever you are ready.</p>
        </section>
      )}
      {undo === "late" && (
        <section
          aria-labelledby="undo-heading"
          className="card notice"
          role="status"
        >
          <h2 id="undo-heading">That pick could not be undone.</h2>
          <p>
            Undo only works for a couple of minutes after a pick, and not once
            the game has kicked off. To change or remove an older pick, open it
            from <Link href="/picks">All my picks</Link>.
          </p>
        </section>
      )}

      {justPicked && (
        <section
          aria-labelledby="just-heading"
          className="card notice"
          role="status"
        >
          <h2 id="just-heading">You picked the {pickedTeam(justPicked)}.</h2>
          <p>
            {totalPicks === 1
              ? "That is your first pick, and now you have a team to root for. "
              : "Saved. "}
            <Link href={`/picks/${justPicked.id}/edit`}>
              Say how sure you are or add a note
            </Link>
            {totalPicks === 1 && (
              <>
                , or <Link href="/tea">read today&rsquo;s tea</Link>
              </>
            )}
            .
          </p>
          {canUndo && (
            <form action={undoPick}>
              <input type="hidden" name="id" value={justPicked.id} />
              <input type="hidden" name="week" value={justPicked.week} />
              <button type="submit" className="btn secondary">
                Undo
                <span className="visually-hidden">
                  {" "}
                  the pick for {pickedTeam(justPicked)}
                </span>
              </button>
            </form>
          )}
        </section>
      )}

      {question && (
        <section aria-labelledby="question-heading" className="question card">
          <p className="eyebrow">
            Week {week} · {formatKickoff(question.kickoff)}
          </p>
          <h2 id="question-heading" className="q display">
            Who <span className="mark">wins?</span>
          </h2>
          {isNew && (
            <p>
              {hasRecords(question, records)
                ? "New here? Start with this one. These two have the most wins between them of any game still open this week, so it is the one people will be talking about."
                : "New here? Start with this one. It is the next game to kick off."}
            </p>
          )}
          <form action={quickPick} className="team-buttons">
            <input type="hidden" name="gameId" value={question.id} />
            <input type="hidden" name="week" value={question.week} />
            <button type="submit" name="picked" value="away" className="team">
              <strong>{question.awayTeam}</strong>
              <span>{teamLine("Away", records.get(question.awayAbbr))}</span>
            </button>
            <p className="at">at</p>
            <button type="submit" name="picked" value="home" className="team">
              <strong>{question.homeTeam}</strong>
              <span>{teamLine("Home", records.get(question.homeAbbr))}</span>
            </button>
          </form>
          <p className="hint">
            Tap a team to pick it. You can change your mind until kickoff.{" "}
            <LockCountdown kickoff={question.kickoff} />
          </p>
          <Briefing userId={user.id} game={question} />
        </section>
      )}

      {!question && open === 0 && picked > 0 && (
        <section aria-labelledby="done-heading" className="card">
          <h2 id="done-heading">You are set for week {week}</h2>
          <p>
            Every open game has your pick.{" "}
            <Link href="/tea">Read today&rsquo;s tea</Link> while you wait for
            kickoff.
          </p>
        </section>
      )}

      {primer}
      {recapWeek && recapRecord && week === currentWeek && !justPicked && (
        <section aria-labelledby="recap-heading" className="card notice">
          <h2 id="recap-heading">Your week {recapWeek} recap is ready</h2>
          <p>
            You went {recapRecord.right}-{recapRecord.wrong}
            {recapRecord.ties > 0 && `-${recapRecord.ties}`}.{" "}
            <Link href={`/recap?week=${recapWeek}`}>
              See how it went, and what to say about it
            </Link>
            .
          </p>
        </section>
      )}

      <p className="today">
        <span className="eyebrow">Today</span>
        <strong>{formatToday(new Date())}</strong>
        {currentWeek && <span>Week {currentWeek} of the NFL season</span>}
      </p>
      {countdown && nextKickoff && week && (
        <p className="reminder">
          First kickoff of week {week} in <strong>{countdown}</strong> (
          {formatKickoff(nextKickoff.kickoff)}).{" "}
          <a href={`/games/reminder?week=${week}`}>
            Add it to my calendar
            <span className="visually-hidden">
              {" "}
              (downloads a calendar file)
            </span>
          </a>
        </p>
      )}

      <WeekNav
        weeks={weeks}
        current={week}
        thisWeek={currentWeek}
        basePath="/games"
      />

      <section aria-labelledby="games-heading">
        <h2 id="games-heading">
          Week {week}
          {week === currentWeek && " · this week"}
        </h2>
        {games.length === 0 ? (
          <div className="empty-state">
            <p>
              No games in week {week} yet.{" "}
              <Link href={`/games/manage?week=${week}`}>
                Update the schedule
              </Link>{" "}
              to add them.
            </p>
          </div>
        ) : (
          <>
            <p className="progress">
              You have picked {picked} of {games.length} games{" "}
              {week === currentWeek ? "this week" : `in week ${week}`}.{" "}
              {open > 0 && `${open} still open. `}
              {missed > 0 && `${missed} kicked off without a pick.`}
            </p>
            <ul className="card-list">
              {games.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  records={records}
                  favoriteTeam={user.favoriteTeam}
                />
              ))}
            </ul>
          </>
        )}
      </section>

      <section aria-labelledby="terms-heading">
        <h2 id="terms-heading">New to this?</h2>
        <Explain term="pickem" />
        <Explain term="homeAway" />
        <Explain term="teamRecord" />
        <p>
          <Link href="/start">Football in 60 seconds</Link> covers the basics.
        </p>
      </section>

      <p>
        <Link href={week ? `/games/manage?week=${week}` : "/games/manage"}>
          Update or fix the schedule
        </Link>
      </p>
    </>
  );
}

/** The open game whose two teams have the most wins between them; earliest kickoff breaks a tie. */
function chooseFirstGame(
  games: Game[],
  records: Map<string, TeamRecord>,
): Game | null {
  const wins = (game: Game) =>
    (records.get(game.awayAbbr)?.wins ?? 0) +
    (records.get(game.homeAbbr)?.wins ?? 0);
  const open = games.filter((game) => !game.isLocked && !game.pick);
  // games arrive sorted by kickoff, and sort() keeps that order for equal wins
  return open.sort((a, b) => wins(b) - wins(a))[0] ?? null;
}

/** True once either team has won a game, so "most wins" is a real comparison and not a guess. */
function hasRecords(game: Game, records: Map<string, TeamRecord>): boolean {
  return (
    (records.get(game.awayAbbr)?.wins ?? 0) +
      (records.get(game.homeAbbr)?.wins ?? 0) >
    0
  );
}

/** "Away · 9 wins, 4 losses", in words so nobody has to decode 9-4 to answer the question. */
function teamLine(side: string, record: TeamRecord | undefined): string {
  if (!record) return side;
  const ties =
    record.ties > 0
      ? `, ${record.ties} ${record.ties === 1 ? "tie" : "ties"}`
      : "";
  const wins = `${record.wins} ${record.wins === 1 ? "win" : "wins"}`;
  const losses = `${record.losses} ${record.losses === 1 ? "loss" : "losses"}`;
  return `${side} · ${wins}, ${losses}${ties}`;
}

function teamWithRecord(name: string, record: TeamRecord | undefined): string {
  const text = formatTeamRecord(record);
  return text ? `${name} (${text})` : name;
}

function GameCard({
  game,
  records,
  favoriteTeam,
}: {
  game: Game;
  records: Map<string, TeamRecord>;
  favoriteTeam: string | null;
}) {
  // Her team, when it is one of the two playing. Worked out here from the team she chose.
  const hasYourTeam =
    favoriteTeam !== null &&
    (game.awayAbbr === favoriteTeam || game.homeAbbr === favoriteTeam);
  const pickedTeam =
    game.pick?.picked === "away" ? game.awayTeam : game.homeTeam;

  let status: string;
  if (game.winner === "tie") {
    status =
      game.awayScore !== null
        ? `Final: tie, ${game.awayScore}-${game.homeScore}`
        : "Final: tie";
  } else if (game.winner) {
    const awayWon = game.winner === "away";
    const score =
      game.awayScore !== null && game.homeScore !== null
        ? ` ${awayWon ? game.awayScore : game.homeScore}-${awayWon ? game.homeScore : game.awayScore}`
        : "";
    status = `Final: ${awayWon ? game.awayTeam : game.homeTeam} won${score}`;
  } else if (game.isLocked)
    status = "Kicked off. Waiting for the final result.";
  else status = `Kicks off ${formatKickoff(game.kickoff)}.`;

  return (
    <li className="card">
      <h3>
        {teamWithRecord(game.awayTeam, records.get(game.awayAbbr))} at{" "}
        {teamWithRecord(game.homeTeam, records.get(game.homeAbbr))}
      </h3>
      <p className="hint">
        {status}
        {!game.isLocked && (
          <>
            {" "}
            <LockCountdown kickoff={game.kickoff} />
          </>
        )}
      </p>
      {hasYourTeam && (
        <p>
          <span className="badge ok">
            {findTeam(favoriteTeam)?.name ?? "Your team"} is on
          </span>
        </p>
      )}
      <p>
        {game.pick ? (
          <>
            Your pick: <Link href={`/picks/${game.pick.id}`}>{pickedTeam}</Link>{" "}
            <ResultBadge result={game.pick.result} />
          </>
        ) : game.isLocked ? (
          "Locked. You did not pick this one."
        ) : (
          <Link href={`/picks/new?game=${game.id}`}>
            Make a pick
            <span className="visually-hidden">
              {" "}
              for {game.awayTeam} at {game.homeTeam}
            </span>
          </Link>
        )}
      </p>
    </li>
  );
}

/** "Locks in 2 hours, 10 minutes." Picks lock at kickoff. Warns in the last three hours. */
function LockCountdown({ kickoff }: { kickoff: Date }) {
  const now = new Date();
  const countdown = formatCountdown(now, kickoff);
  if (!countdown) return null;
  const soon = kickoff.getTime() - now.getTime() <= 3 * 60 * 60 * 1000;
  return (
    <span className={soon ? "lock-soon" : undefined}>
      Locks in {countdown}.
    </span>
  );
}
