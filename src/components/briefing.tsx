import { getMatchupFacts } from "@/data/matchup";
import { NEWS_SOURCE } from "@/lib/news";
import { recordText, type TeamForm } from "@/lib/matchup";
import { GameTea } from "./game-tea";

type GameRef = {
  id: string;
  awayTeam: string;
  awayAbbr: string;
  homeTeam: string;
  homeAbbr: string;
};

function TeamColumn({ team, level }: { team: TeamForm; level: 3 | 4 }) {
  const Heading = level === 3 ? "h3" : "h4";
  const played = team.record.wins + team.record.losses + team.record.ties;
  return (
    <div className="briefing-team">
      <Heading>{team.name}</Heading>
      <p className="hint">
        {team.side === "home" ? "Home" : "Away"} ·{" "}
        {played === 0 ? "No games yet" : recordText(team.record)}
      </p>
      {team.lastThree.length > 0 && (
        <ul aria-label={`${team.name}, latest games`}>
          {team.lastThree.map((game) => (
            <li key={`${game.week}-${game.opponent}`}>
              <span
                className={`badge ${game.outcome === "Won" ? "ok" : game.outcome === "Lost" ? "bad" : "plain"}`}
              >
                {game.outcome}
              </span>{" "}
              {game.score} {game.opponent}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// "Before you pick": the facts for one game, and a button for a short AI read on it.
// Shown where the decision is made, so she does not have to go looking.
export async function Briefing({
  userId,
  game,
  level = 3,
}: {
  userId: string;
  game: GameRef;
  // The heading level under the page's own heading: 2 on pages whose title is the h1.
  level?: 2 | 3;
}) {
  const facts = await getMatchupFacts(userId, game);
  const headingId = `briefing-${game.id}`;

  return (
    <section className="briefing" aria-labelledby={headingId}>
      {level === 2 ? (
        <h2 id={headingId}>Before you pick</h2>
      ) : (
        <h3 id={headingId}>Before you pick</h3>
      )}
      <div className="briefing-teams">
        <TeamColumn team={facts.away} level={level === 2 ? 3 : 4} />
        <TeamColumn team={facts.home} level={level === 2 ? 3 : 4} />
      </div>
      {facts.notes.length > 0 && (
        <ul className="briefing-notes">
          {facts.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      <p className="hint">Counted from the finished games on your schedule.</p>
      <GameTea gameId={game.id} sourceName={NEWS_SOURCE} />
    </section>
  );
}
