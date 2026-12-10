import "server-only";
import { query } from "./db";

export type ActivityAction = "made" | "changed" | "removed";

export type ActivityEntry = {
  id: string;
  /** The pick this is about, or null once that pick has been removed. */
  pickId: string | null;
  action: ActivityAction;
  week: number;
  matchup: string;
  detail: string;
  at: Date;
};

type ActivityRow = {
  id: string;
  pick_id: string | null;
  action: ActivityAction;
  week: number;
  matchup: string;
  detail: string;
  created_at: Date;
};

export const ACTIVITY_PAGE_SIZE = 25;

/**
 * Her activity history, newest first, one page at a time.
 * Rows are written in src/data/picks.ts by the same statement that changes the pick.
 */
export async function listActivity(
  userId: string,
  page: number,
): Promise<ActivityEntry[]> {
  const rows = await query<ActivityRow>(
    `SELECT id, pick_id, action, week, matchup, detail, created_at
     FROM activity
     WHERE user_id = $1
     ORDER BY created_at DESC, id DESC
     LIMIT $2 OFFSET $3`,
    [userId, ACTIVITY_PAGE_SIZE, (page - 1) * ACTIVITY_PAGE_SIZE],
  );
  return rows.map((row) => ({
    id: row.id,
    pickId: row.pick_id,
    action: row.action,
    week: row.week,
    matchup: row.matchup,
    detail: row.detail,
    at: row.created_at,
  }));
}

export async function countActivity(userId: string): Promise<number> {
  const rows = await query<{ count: number }>(
    "SELECT COUNT(*)::int AS count FROM activity WHERE user_id = $1",
    [userId],
  );
  return rows[0].count;
}
