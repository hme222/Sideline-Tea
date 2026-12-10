import type { Metadata } from "next";
import { PhotoBand } from "@/components/photo-band";
import Link from "next/link";
import { Suspense } from "react";
import { CopyLine } from "@/components/copy-line";
import { Loading } from "@/components/loading";
import { ResultBadge } from "@/components/result-badge";
import { WeekNav } from "@/components/week-nav";
import { listTeamRecords } from "@/data/games";
import { listRecapGames, listRecapWeeks, type RecapGame } from "@/data/recap";
import { requireUser } from "@/lib/auth";
import { first, parseWeek, type SearchParams } from "@/lib/params";
import { buildRecap } from "@/lib/recap";
import { CONFIDENCE_LABELS } from "@/lib/terms";

export const metadata: Metadata = { title: "Weekly recap" };

export default function RecapPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <>
      <h1>Weekly recap</h1>
      <p>How your picks went, and one thing to say about it.</p>
      <Suspense fallback={<Loading label="Putting your week together…" />}>
        <RecapContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

/** "Chicago Bears 27, Detroit Lions 20", winner first, or just the matchup with no score. */
function finalScore(game: RecapGame): string {
  if (game.awayScore === null || game.homeScore === null) {
    return `${game.awayTeam} at ${game.homeTeam}`;
  }
  const away = `${game.awayTeam} ${game.awayScore}`;
  const home = `${game.homeTeam} ${game.homeScore}`;
  return game.winner === "home" ? `${home}, ${away}` : `${away}, ${home}`;
}

async function RecapContent({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const weeks = await listRecapWeeks(user.id);

  if (weeks.length === 0) {
    return (
      <div className="empty-state">
        <p>
          No recap yet. Your first one arrives when a game you picked is final.{" "}
          <Link href="/games">Go to this week&rsquo;s games</Link>.
        </p>
      </div>
    );
  }

  // The week lives in the URL (?week=13) so a recap can be bookmarked or sent to a friend.
  const requested = parseWeek(first((await searchParams).week));
  const week =
    requested !== null && weeks.includes(requested) ? requested : weeks[0];
  const [games, records] = await Promise.all([
    listRecapGames(user.id, week),
    listTeamRecords(user.id),
  ]);
  const recap = buildRecap(games, records);
  const decided = recap.right + recap.wrong;

  return (
    <>
      <WeekNav weeks={[...weeks].reverse()} current={week} basePath="/recap" />

      <section aria-labelledby="week-heading" className="card recap-hero">
        <p className="eyebrow">Week {week}</p>
        <h2 id="week-heading" className="record">
          {recap.right}-{recap.wrong}
          {recap.ties > 0 && `-${recap.ties}`}
        </h2>
        <p>
          {decided === 0
            ? "No results yet for the games you picked."
            : `You got ${recap.right} of ${decided} right.`}{" "}
          {recap.pending > 0 && `${recap.pending} still to play.`}
        </p>
      </section>

      <PhotoBand photo="crowd" />

      <section aria-labelledby="line-heading">
        <h2 id="line-heading">Say this on Monday</h2>
        <CopyLine text={recap.line} />
      </section>

      <section aria-labelledby="called-heading">
        <h2 id="called-heading">Called it</h2>
        {recap.calledIt ? (
          <div className="card">
            <h3>
              <Link href={`/picks/${recap.calledIt.game.pick.id}`}>
                The {recap.calledIt.team}
              </Link>
            </h3>
            <p>
              {recap.calledIt.againstTheRecord
                ? `You took them over the ${recap.calledIt.other}, who had the better record. You were right.`
                : recap.calledIt.game.pick.confidence >= 4
                  ? `You took them over the ${recap.calledIt.other} and never looked back.`
                  : `You took them over the ${recap.calledIt.other} on a hunch, and the hunch was right.`}
            </p>
            <p className="hint">
              {finalScore(recap.calledIt.game)} · You said:{" "}
              {CONFIDENCE_LABELS[recap.calledIt.game.pick.confidence]}
            </p>
          </div>
        ) : (
          <div className="empty-state">
            <p>Nothing to brag about this week. It happens to everyone.</p>
          </div>
        )}
      </section>

      <section aria-labelledby="sure-heading">
        <h2 id="sure-heading">So sure</h2>
        <p>
          Picks you were very sure or certain about that went the other way.
        </p>
        {recap.soSure.length === 0 ? (
          <div className="empty-state">
            <p>None. When you were sure this week, you were right.</p>
          </div>
        ) : (
          <ul className="card-list">
            {recap.soSure.map(({ game, team }) => (
              <li key={game.id} className="card">
                <h3>
                  <Link href={`/picks/${game.pick.id}`}>The {team}</Link>{" "}
                  <ResultBadge result="wrong" />
                </h3>
                <p className="hint">
                  {finalScore(game)} · You said:{" "}
                  {CONFIDENCE_LABELS[game.pick.confidence]}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="skipped-heading">
        <h2 id="skipped-heading">The one you skipped</h2>
        {recap.skipped ? (
          <div className="card">
            <h3>
              {recap.skipped.game.awayTeam} at {recap.skipped.game.homeTeam}
            </h3>
            <p>
              {recap.skipped.game.winner === "tie"
                ? "It ended in a tie, so nobody would have had it."
                : recap.skipped.surprise
                  ? `The ${recap.skipped.winner} won with the worse record. That one would have been a story.`
                  : `The ${recap.skipped.winner} won. Would you have had them?`}
            </p>
            <p className="hint">
              {finalScore(recap.skipped.game)}
              {recap.skippedCount > 1 &&
                ` · You skipped ${recap.skippedCount} finished games this week.`}
            </p>
          </div>
        ) : (
          <div className="empty-state">
            <p>None. You picked every game that has finished this week.</p>
          </div>
        )}
      </section>

      <p className="row">
        <Link href={`/picks?week=${week}`}>
          See every pick from week {week}
        </Link>
        <Link href={`/season/share?week=${week}`}>Make a card to share</Link>
        <Link href="/stats">See your season stats</Link>
      </p>
    </>
  );
}
