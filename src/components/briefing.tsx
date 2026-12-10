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

function TeamColumn({ team }: { team: TeamForm }) {
  const played = team.record.wins + team.record.losses + team.record.ties;
  return (
    <div className="briefing-team">
      <h4>{team.name}</h4>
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
}: {
  userId: string;
  game: GameRef;
}) {
  const facts = await getMatchupFacts(userId, game);
  const headingId = `briefing-${game.id}`;

  return (
    <section className="briefing" aria-labelledby={headingId}>
      <h3 id={headingId}>Before you pick</h3>
      <div className="briefing-teams">
        <TeamColumn team={facts.away} />
        <TeamColumn team={facts.home} />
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
