import { NFL_TEAMS, findTeam } from "./nfl-teams";

// Works out whether a piece of news is about her team, by looking for the team's name in the
// text: the full name ("Kansas City Chiefs"), the nickname ("Chiefs"), or the city when only
// one team plays there ("Kansas City"). It reads the feed's own words and guesses nothing.

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** The words that mean this team in a headline. Empty when the abbreviation is not a team. */
export function teamNames(abbr: string | null): string[] {
  const team = abbr ? findTeam(abbr) : null;
  if (!team) return [];
  const nickname = team.name.split(" ").slice(-1)[0];
  const city = team.name.split(" ").slice(0, -1).join(" ");
  const cityIsUnique =
    NFL_TEAMS.filter((other) => other.name.startsWith(`${city} `)).length === 1;
  return [team.name, nickname, ...(cityIsUnique ? [city] : [])];
}

/** True when the text names her team. */
export function mentionsTeam(text: string, abbr: string | null): boolean {
  const names = teamNames(abbr);
  if (names.length === 0) return false;
  const pattern = new RegExp(`\\b(${names.map(escape).join("|")})\\b`, "i");
  return pattern.test(text);
}

/** True for an abbreviation of one of the 32 teams. */
export function isTeamAbbr(value: string): boolean {
  return findTeam(value) !== null;
}

/** Options for a team dropdown, with a first choice for "no team". */
export const TEAM_OPTIONS = [
  { value: "", label: "No team yet" },
  ...NFL_TEAMS.map((team) => ({ value: team.abbr, label: team.name })),
];
