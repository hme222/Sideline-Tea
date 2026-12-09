import type { TeamRecord } from "@/data/games";

/** "9-4", or "9-4-1" with ties. Empty when the team has no finished games yet. */
export function formatTeamRecord(record: TeamRecord | undefined): string {
  if (!record) return "";
  const base = `${record.wins}-${record.losses}`;
  return record.ties > 0 ? `${base}-${record.ties}` : base;
}
