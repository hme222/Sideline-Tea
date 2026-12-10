import "server-only";
import { query } from "./db";
import { RESULT_SQL, type PickResult } from "./games";

// Every number on the stats page is counted here from the picks and game results
// each time the page loads. Nothing on that page is stored.

export type Tally = {
  right: number;
  wrong: number;
  ties: number;
  pending: number;
};

export type Stats = {
  total: number;
  overall: Tally;
  /** One row per confidence level she has used, 1 to 5. */
  byConfidence: (Tally & { confidence: number })[];
  /** One row per week she has picked in, earliest first. */
  byWeek: (Tally & { week: number })[];
  pickedHome: number;
  pickedAway: number;
  /** The team she has picked most often, or null with no picks. Ties go to the first by name. */
  favorite: { team: string; picks: number } | null;
  /** Her current run of right or wrong picks in a row, counted back from the latest result. */
  streak: { kind: "right" | "wrong"; length: number } | null;
};

const TALLY_SQL = `
  COUNT(*) FILTER (WHERE r.result = 'right')::int   AS right,
  COUNT(*) FILTER (WHERE r.result = 'wrong')::int   AS wrong,
  COUNT(*) FILTER (WHERE r.result = 'tie')::int     AS ties,
  COUNT(*) FILTER (WHERE r.result = 'pending')::int AS pending`;

// Her picks with each one's calculated result, as a reusable sub-query.
const RESULTS_SQL = `
  SELECT p.confidence, p.picked, g.week, g.kickoff, p.id,
         (CASE p.picked WHEN 'away' THEN g.away_team ELSE g.home_team END) AS team,
         ${RESULT_SQL} AS result
  FROM picks p
  JOIN games g ON g.id = p.game_id
  WHERE p.user_id = $1`;

export async function getStats(userId: string): Promise<Stats> {
  const [overall, byConfidence, byWeek, sides, favorite, decided] =
    await Promise.all([
      query<Tally & { total: number }>(
        `SELECT COUNT(*)::int AS total, ${TALLY_SQL} FROM (${RESULTS_SQL}) r`,
        [userId],
      ),
      query<Tally & { confidence: number }>(
        `SELECT r.confidence, ${TALLY_SQL} FROM (${RESULTS_SQL}) r
       GROUP BY r.confidence ORDER BY r.confidence`,
        [userId],
      ),
      query<Tally & { week: number }>(
        `SELECT r.week, ${TALLY_SQL} FROM (${RESULTS_SQL}) r GROUP BY r.week ORDER BY r.week`,
        [userId],
      ),
      query<{ home: number; away: number }>(
        `SELECT COUNT(*) FILTER (WHERE r.picked = 'home')::int AS home,
              COUNT(*) FILTER (WHERE r.picked = 'away')::int AS away
       FROM (${RESULTS_SQL}) r`,
        [userId],
      ),
      query<{ team: string; picks: number }>(
        `SELECT r.team, COUNT(*)::int AS picks FROM (${RESULTS_SQL}) r
       GROUP BY r.team ORDER BY picks DESC, r.team LIMIT 1`,
        [userId],
      ),
      // Decided picks, latest game first, for the streak. Ties neither extend nor break a streak.
      query<{ result: PickResult }>(
        `SELECT r.result FROM (${RESULTS_SQL}) r
       WHERE r.result IN ('right', 'wrong')
       ORDER BY r.kickoff DESC, r.id DESC`,
        [userId],
      ),
    ]);

  let streak: Stats["streak"] = null;
  if (decided.length > 0) {
    const kind = decided[0].result as "right" | "wrong";
    const firstBreak = decided.findIndex((row) => row.result !== kind);
    streak = { kind, length: firstBreak === -1 ? decided.length : firstBreak };
  }

  const { total, ...tally } = overall[0];
  return {
    total,
    overall: tally,
    byConfidence,
    byWeek,
    pickedHome: sides[0].home,
    pickedAway: sides[0].away,
    favorite: favorite[0] ?? null,
    streak,
  };
}
