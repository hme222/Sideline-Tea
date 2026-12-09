import "server-only";
import { query } from "./db";
import { IS_LOCKED_SQL, RESULT_SQL, type PickResult, type Winner } from "./games";

export const PICK_RESULTS = ["right", "wrong", "tie", "pending"] as const;

export type Pick = {
  id: string;
  gameId: string;
  week: number;
  awayTeam: string;
  awayAbbr: string;
  homeTeam: string;
  homeAbbr: string;
  kickoff: Date;
  winner: Winner | null;
  picked: "away" | "home";
  confidence: number;
  note: string;
  createdAt: Date;
  updatedAt: Date;
  /** Calculated on every read from the game's winner; never stored. */
  result: PickResult;
  /** Calculated on every read: true once the game has kicked off or has a result. */
  isLocked: boolean;
};

type PickRow = {
  id: string;
  game_id: string;
  week: number;
  away_team: string;
  away_abbr: string;
  home_team: string;
  home_abbr: string;
  kickoff: Date;
  winner: Winner | null;
  picked: "away" | "home";
  confidence: number;
  note: string | null;
  created_at: Date;
  updated_at: Date;
  result: PickResult;
  is_locked: boolean;
};

const PICK_SELECT = `
  SELECT p.id, p.game_id, g.week, g.away_team, g.away_abbr, g.home_team, g.home_abbr,
         g.kickoff, g.winner, p.picked, p.confidence, p.note, p.created_at, p.updated_at,
         ${RESULT_SQL} AS result,
         ${IS_LOCKED_SQL} AS is_locked
  FROM picks p
  JOIN games g ON g.id = p.game_id`;

function toPick(row: PickRow): Pick {
  return {
    id: row.id,
    gameId: row.game_id,
    week: row.week,
    awayTeam: row.away_team,
    awayAbbr: row.away_abbr,
    homeTeam: row.home_team,
    homeAbbr: row.home_abbr,
    kickoff: row.kickoff,
    winner: row.winner,
    picked: row.picked,
    confidence: row.confidence,
    note: row.note ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    result: row.result,
    isLocked: row.is_locked,
  };
}

/** The name of the team she picked. */
export function pickedTeam(pick: Pick): string {
  return pick.picked === "away" ? pick.awayTeam : pick.homeTeam;
}

export type PickFilters = { week?: number | null; result?: PickResult | null };

export async function listPicks(userId: string, filters: PickFilters = {}): Promise<Pick[]> {
  const rows = await query<PickRow>(
    `${PICK_SELECT}
     WHERE p.user_id = $1
       AND ($2::int IS NULL OR g.week = $2)
       AND ($3::text IS NULL OR ${RESULT_SQL} = $3)
     ORDER BY g.week DESC, g.kickoff, p.id`,
    [userId, filters.week ?? null, filters.result ?? null],
  );
  return rows.map(toPick);
}

export async function getPick(userId: string, pickId: string): Promise<Pick | null> {
  const rows = await query<PickRow>(`${PICK_SELECT} WHERE p.user_id = $1 AND p.id = $2`, [
    userId,
    pickId,
  ]);
  return rows[0] ? toPick(rows[0]) : null;
}

/** How many picks she has made in total, ignoring filters. */
export async function countPicks(userId: string): Promise<number> {
  const rows = await query<{ count: number }>(
    "SELECT COUNT(*)::int AS count FROM picks WHERE user_id = $1",
    [userId],
  );
  return rows[0].count;
}

export type PickRecord = { right: number; wrong: number; ties: number; pending: number };

/** Her record, counted from the picks and game results on every read; never stored. */
export async function getRecord(userId: string, week?: number | null): Promise<PickRecord> {
  const rows = await query<PickRecord>(
    `SELECT COUNT(*) FILTER (WHERE r.result = 'right')::int   AS right,
            COUNT(*) FILTER (WHERE r.result = 'wrong')::int   AS wrong,
            COUNT(*) FILTER (WHERE r.result = 'tie')::int     AS ties,
            COUNT(*) FILTER (WHERE r.result = 'pending')::int AS pending
     FROM (
       SELECT ${RESULT_SQL} AS result
       FROM picks p
       JOIN games g ON g.id = p.game_id
       WHERE p.user_id = $1 AND ($2::int IS NULL OR g.week = $2)
     ) r`,
    [userId, week ?? null],
  );
  return rows[0];
}

export type PickInput = { picked: "away" | "home"; confidence: number; note: string };

/**
 * Returns the new pick's id, or null when the pick is not allowed:
 * the game is not hers, is locked, or already has a pick.
 */
export async function createPick(
  userId: string,
  gameId: string,
  input: PickInput,
): Promise<string | null> {
  const rows = await query<{ id: string }>(
    `INSERT INTO picks (user_id, game_id, picked, confidence, note)
     SELECT $1, g.id, $3, $4, NULLIF($5, '')
     FROM games g
     WHERE g.id = $2 AND g.user_id = $1 AND NOT ${IS_LOCKED_SQL}
     ON CONFLICT (game_id) DO NOTHING
     RETURNING id`,
    [userId, gameId, input.picked, input.confidence, input.note],
  );
  return rows[0]?.id ?? null;
}

/** Returns false when the pick is not hers or its game is locked. */
export async function updatePick(
  userId: string,
  pickId: string,
  input: PickInput,
): Promise<boolean> {
  const rows = await query<{ id: string }>(
    `UPDATE picks p
     SET picked = $3, confidence = $4, note = NULLIF($5, ''), updated_at = now()
     FROM games g
     WHERE p.id = $2 AND p.user_id = $1 AND g.id = p.game_id AND NOT ${IS_LOCKED_SQL}
     RETURNING p.id`,
    [userId, pickId, input.picked, input.confidence, input.note],
  );
  return rows.length > 0;
}

/** Returns false when the pick is not hers or its game is locked. */
export async function deletePick(userId: string, pickId: string): Promise<boolean> {
  const rows = await query<{ id: string }>(
    `DELETE FROM picks p
     USING games g
     WHERE p.id = $2 AND p.user_id = $1 AND g.id = p.game_id AND NOT ${IS_LOCKED_SQL}
     RETURNING p.id`,
    [userId, pickId],
  );
  return rows.length > 0;
}
