import "server-only";
import { query } from "./db";

export type Winner = "away" | "home" | "tie";
export type PickResult = "right" | "wrong" | "tie" | "pending";

export type Game = {
  id: string;
  week: number;
  awayTeam: string;
  awayAbbr: string;
  homeTeam: string;
  homeAbbr: string;
  kickoff: Date;
  winner: Winner | null;
  /** Final score, when the schedule feed provided one. */
  awayScore: number | null;
  homeScore: number | null;
  /** Calculated on every read: true once the game has kicked off or has a result. */
  isLocked: boolean;
  /** The signed-in user's pick for this game, if she has made one. */
  pick: { id: string; picked: "away" | "home"; result: PickResult } | null;
};

type GameRow = {
  id: string;
  week: number;
  away_team: string;
  away_abbr: string;
  home_team: string;
  home_abbr: string;
  kickoff: Date;
  winner: Winner | null;
  away_score: number | null;
  home_score: number | null;
  is_locked: boolean;
  pick_id: string | null;
  picked: "away" | "home" | null;
  result: PickResult | null;
};

// Shared by games.ts and picks.ts so "locked" and "result" mean the same thing everywhere.
export const IS_LOCKED_SQL = "(g.winner IS NOT NULL OR g.kickoff <= now())";
export const RESULT_SQL = `CASE
  WHEN g.winner IS NULL THEN 'pending'
  WHEN g.winner = 'tie' THEN 'tie'
  WHEN g.winner = p.picked THEN 'right'
  ELSE 'wrong'
END`;

const GAME_SELECT = `
  SELECT g.id, g.week, g.away_team, g.away_abbr, g.home_team, g.home_abbr, g.kickoff, g.winner,
         g.away_score, g.home_score,
         ${IS_LOCKED_SQL} AS is_locked,
         p.id AS pick_id, p.picked,
         CASE WHEN p.id IS NULL THEN NULL ELSE ${RESULT_SQL} END AS result
  FROM games g
  LEFT JOIN picks p ON p.game_id = g.id`;

function toGame(row: GameRow): Game {
  return {
    id: row.id,
    week: row.week,
    awayTeam: row.away_team,
    awayAbbr: row.away_abbr,
    homeTeam: row.home_team,
    homeAbbr: row.home_abbr,
    kickoff: row.kickoff,
    winner: row.winner,
    awayScore: row.away_score,
    homeScore: row.home_score,
    isLocked: row.is_locked,
    pick:
      row.pick_id && row.picked && row.result
        ? { id: row.pick_id, picked: row.picked, result: row.result }
        : null,
  };
}

// Every function takes userId and filters by it, so a user can only
// ever read or change her own rows.

export async function listGames(userId: string, week: number): Promise<Game[]> {
  const rows = await query<GameRow>(
    `${GAME_SELECT} WHERE g.user_id = $1 AND g.week = $2 ORDER BY g.kickoff, g.id`,
    [userId, week],
  );
  return rows.map(toGame);
}

export async function getGame(
  userId: string,
  gameId: string,
): Promise<Game | null> {
  const rows = await query<GameRow>(
    `${GAME_SELECT} WHERE g.user_id = $1 AND g.id = $2`,
    [userId, gameId],
  );
  return rows[0] ? toGame(rows[0]) : null;
}

/** The weeks that have at least one game, lowest first. */
export async function listWeeks(userId: string): Promise<number[]> {
  const rows = await query<{ week: number }>(
    "SELECT DISTINCT week FROM games WHERE user_id = $1 ORDER BY week",
    [userId],
  );
  return rows.map((row) => row.week);
}

/**
 * The current NFL week, worked out from today's date and the schedule: the earliest week with
 * a game that has not finished (still to kick off, or kicked off in the last six hours and
 * waiting on a result). Once the season is over it is the last week. Calculated, never stored.
 */
export async function getCurrentWeek(userId: string): Promise<number | null> {
  const rows = await query<{ week: number | null }>(
    `SELECT COALESCE(
       (SELECT MIN(week) FROM games WHERE user_id = $1 AND winner IS NULL AND kickoff > now() - interval '6 hours'),
       (SELECT MAX(week) FROM games WHERE user_id = $1)
     ) AS week`,
    [userId],
  );
  return rows[0]?.week ?? null;
}

/**
 * The next game to kick off in a week, with how many of the week's games have not started.
 * Null when every game in the week has kicked off or has a result. Calculated, never stored.
 */
export async function getNextKickoff(
  userId: string,
  week: number,
): Promise<{ kickoff: Date; gamesToCome: number } | null> {
  const rows = await query<{ kickoff: Date | null; games_to_come: number }>(
    `SELECT MIN(kickoff) AS kickoff, COUNT(*)::int AS games_to_come
     FROM games
     WHERE user_id = $1 AND week = $2 AND winner IS NULL AND kickoff > now()`,
    [userId, week],
  );
  const row = rows[0];
  return row?.kickoff
    ? { kickoff: row.kickoff, gamesToCome: row.games_to_come }
    : null;
}

export type TeamRecord = { wins: number; losses: number; ties: number };

/**
 * Each team's win-loss record, counted from the finished games on her schedule.
 * Calculated on every read; never stored. Keyed by team abbreviation.
 */
export async function listTeamRecords(
  userId: string,
): Promise<Map<string, TeamRecord>> {
  const rows = await query<TeamRecord & { abbr: string }>(
    `SELECT r.abbr,
            COUNT(*) FILTER (WHERE r.outcome = 'win')::int  AS wins,
            COUNT(*) FILTER (WHERE r.outcome = 'loss')::int AS losses,
            COUNT(*) FILTER (WHERE r.outcome = 'tie')::int  AS ties
     FROM (
       SELECT away_abbr AS abbr,
              CASE winner WHEN 'away' THEN 'win' WHEN 'home' THEN 'loss' ELSE 'tie' END AS outcome
       FROM games WHERE user_id = $1 AND winner IS NOT NULL
       UNION ALL
       SELECT home_abbr,
              CASE winner WHEN 'home' THEN 'win' WHEN 'away' THEN 'loss' ELSE 'tie' END
       FROM games WHERE user_id = $1 AND winner IS NOT NULL
     ) r
     GROUP BY r.abbr`,
    [userId],
  );
  return new Map(rows.map(({ abbr, ...record }) => [abbr, record]));
}

export type GameInput = {
  week: number;
  awayTeam: string;
  awayAbbr: string;
  homeTeam: string;
  homeAbbr: string;
  kickoff: Date;
  winner: Winner | null;
};

export async function createGame(
  userId: string,
  input: GameInput,
): Promise<string> {
  const rows = await query<{ id: string }>(
    `INSERT INTO games (user_id, week, away_team, away_abbr, home_team, home_abbr, kickoff, winner)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [
      userId,
      input.week,
      input.awayTeam,
      input.awayAbbr,
      input.homeTeam,
      input.homeAbbr,
      input.kickoff,
      input.winner,
    ],
  );
  return rows[0].id;
}

/**
 * Returns false when the game does not exist or belongs to someone else.
 * A hand edit clears the feed's final score, since it may no longer match.
 */
export async function updateGame(
  userId: string,
  gameId: string,
  input: GameInput,
): Promise<boolean> {
  const rows = await query<{ id: string }>(
    `UPDATE games
     SET week = $3, away_team = $4, away_abbr = $5, home_team = $6, home_abbr = $7,
         kickoff = $8, winner = $9, away_score = NULL, home_score = NULL
     WHERE user_id = $1 AND id = $2
     RETURNING id`,
    [
      userId,
      gameId,
      input.week,
      input.awayTeam,
      input.awayAbbr,
      input.homeTeam,
      input.homeAbbr,
      input.kickoff,
      input.winner,
    ],
  );
  return rows.length > 0;
}

/** Deleting a game also deletes the pick made on it. */
export async function deleteGame(
  userId: string,
  gameId: string,
): Promise<boolean> {
  const rows = await query<{ id: string }>(
    "DELETE FROM games WHERE user_id = $1 AND id = $2 RETURNING id",
    [userId, gameId],
  );
  return rows.length > 0;
}

/**
 * Saves games pulled from the schedule feed. A game already on the schedule
 * (matched by the feed's id) is updated, so pulling again refreshes results.
 */
export async function saveGamesFromFeed(
  userId: string,
  games: (GameInput & {
    externalId: string;
    awayScore: number | null;
    homeScore: number | null;
  })[],
): Promise<number> {
  if (games.length === 0) return 0;
  const rows = await query<{ id: string }>(
    `INSERT INTO games
       (user_id, external_id, week, away_team, away_abbr, home_team, home_abbr, kickoff, winner,
        away_score, home_score)
     SELECT $1, f.external_id, f.week, f.away_team, f.away_abbr, f.home_team, f.home_abbr,
            f.kickoff, f.winner, f.away_score, f.home_score
     FROM jsonb_to_recordset($2::jsonb) AS f(
       external_id text, week int, away_team text, away_abbr text,
       home_team text, home_abbr text, kickoff timestamptz, winner text,
       away_score int, home_score int)
     ON CONFLICT (user_id, external_id) DO UPDATE
     SET week = EXCLUDED.week, away_team = EXCLUDED.away_team, away_abbr = EXCLUDED.away_abbr,
         home_team = EXCLUDED.home_team, home_abbr = EXCLUDED.home_abbr,
         kickoff = EXCLUDED.kickoff, winner = EXCLUDED.winner,
         away_score = EXCLUDED.away_score, home_score = EXCLUDED.home_score
     RETURNING id`,
    [
      userId,
      JSON.stringify(
        games.map((g) => ({
          external_id: g.externalId,
          week: g.week,
          away_team: g.awayTeam,
          away_abbr: g.awayAbbr,
          home_team: g.homeTeam,
          home_abbr: g.homeAbbr,
          kickoff: g.kickoff.toISOString(),
          winner: g.winner,
          away_score: g.awayScore,
          home_score: g.homeScore,
        })),
      ),
    ],
  );
  return rows.length;
}
