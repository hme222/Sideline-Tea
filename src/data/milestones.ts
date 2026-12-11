import "server-only";
import {
  findMilestones,
  type Milestone,
  type MilestoneRow,
} from "@/lib/milestones";
import { query } from "./db";
import { RESULT_SQL } from "./games";

/** The small wins she has earned so far, worked out from her picks on every call. */
export async function listMilestones(userId: string): Promise<Milestone[]> {
  const rows = await query<MilestoneRow>(
    `SELECT g.week, g.kickoff, p.confidence,
            (CASE p.picked WHEN 'away' THEN g.away_team ELSE g.home_team END) AS team,
            ${RESULT_SQL} AS result
     FROM picks p
     JOIN games g ON g.id = p.game_id
     WHERE p.user_id = $1`,
    [userId],
  );
  return findMilestones(rows);
}
