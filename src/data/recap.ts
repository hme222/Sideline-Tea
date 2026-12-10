import "server-only";
import { query } from "./db";
import { RESULT_SQL, type PickResult, type Winner } from "./games";

/** One game from a week, with her pick for it if she made one. */
export type RecapGame = {
  id: string;
  awayTeam: string;
  awayAbbr: string;
  homeTeam: string;
  homeAbbr: string;
  winner: Winner | null;
  awayScore: number | null;
  homeScore: number | null;
  pick: {
    id: string;
    picked: "away" | "home";
    confidence: number;
    result: PickResult;
  } | null;
};

type RecapRow = {
  id: string;
  away_team: string;
  away_abbr: string;
  home_team: string;
  home_abbr: string;
  winner: Winner | null;
  away_score: number | null;
  home_score: number | null;
  pick_id: string | null;
  picked: "away" | "home" | null;
  confidence: number | null;
  result: PickResult | null;
};

/** The weeks that have a recap: at least one of her picks there has a result. Latest first. */
export async function listRecapWeeks(userId: string): Promise<number[]> {
  const rows = await query<{ week: number }>(
    `SELECT DISTINCT g.week
     FROM picks p JOIN games g ON g.id = p.game_id
     WHERE p.user_id = $1 AND g.winner IS NOT NULL
     ORDER BY g.week DESC`,
    [userId],
  );
  return rows.map((row) => row.week);
}

/** Every game in one week with her pick and its calculated result. Nothing here is stored. */
export async function listRecapGames(
  userId: string,
  week: number,
): Promise<RecapGame[]> {
  const rows = await query<RecapRow>(
    `SELECT g.id, g.away_team, g.away_abbr, g.home_team, g.home_abbr, g.winner,
            g.away_score, g.home_score,
            p.id AS pick_id, p.picked, p.confidence,
            CASE WHEN p.id IS NULL THEN NULL ELSE ${RESULT_SQL} END AS result
     FROM games g
     LEFT JOIN picks p ON p.game_id = g.id
     WHERE g.user_id = $1 AND g.week = $2
     ORDER BY g.kickoff, g.id`,
    [userId, week],
  );
  return rows.map((row) => ({
    id: row.id,
    awayTeam: row.away_team,
    awayAbbr: row.away_abbr,
    homeTeam: row.home_team,
    homeAbbr: row.home_abbr,
    winner: row.winner,
    awayScore: row.away_score,
    homeScore: row.home_score,
    pick:
      row.pick_id && row.picked && row.confidence && row.result
        ? {
            id: row.pick_id,
            picked: row.picked,
            confidence: row.confidence,
            result: row.result,
          }
        : null,
  }));
}
