import "server-only";
import { query } from "./db";
import type { Winner } from "./games";
import {
  buildMatchupFacts,
  type MatchupFacts,
  type PlayedGame,
} from "@/lib/matchup";

type PlayedRow = {
  week: number;
  away_team: string;
  away_abbr: string;
  home_team: string;
  home_abbr: string;
  winner: Winner;
  away_score: number | null;
  home_score: number | null;
};

type GameRef = {
  id: string;
  awayTeam: string;
  awayAbbr: string;
  homeTeam: string;
  homeAbbr: string;
};

/**
 * The facts for one game: each team's record, last three results, streak and
 * home or road record, plus any earlier meeting. Counted on every read from the
 * finished games on her schedule; nothing is stored.
 */
export async function getMatchupFacts(
  userId: string,
  game: GameRef,
): Promise<MatchupFacts> {
  const rows = await query<PlayedRow>(
    `SELECT week, away_team, away_abbr, home_team, home_abbr, winner, away_score, home_score
     FROM games
     WHERE user_id = $1 AND winner IS NOT NULL AND id <> $2
       AND (away_abbr IN ($3, $4) OR home_abbr IN ($3, $4))
     ORDER BY kickoff DESC, id DESC`,
    [userId, game.id, game.awayAbbr, game.homeAbbr],
  );
  const played: PlayedGame[] = rows.map((row) => ({
    week: row.week,
    awayTeam: row.away_team,
    awayAbbr: row.away_abbr,
    homeTeam: row.home_team,
    homeAbbr: row.home_abbr,
    winner: row.winner,
    awayScore: row.away_score,
    homeScore: row.home_score,
  }));
  return buildMatchupFacts(game, played);
}
