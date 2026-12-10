import "server-only";
import type { GameInput } from "@/data/games";
import { MAX_WEEK } from "./params";

// Pulls the NFL regular-season schedule and final results from API Ninjas.
// Docs: https://api-ninjas.com/api/american-football
// The free plan covers the current season and is for non-commercial use.

const FEED_URL =
  process.env.SPORTS_API_URL ??
  "https://api.api-ninjas.com/v1/americanfootballgames";
const PAGE_SIZE = 50; // fixed on the free plan
const MAX_PAGES = 8; // a regular season is 272 games

type FeedTeam = { team_id?: string; name?: string; abbreviation?: string };
type FeedGame = {
  game_id?: string;
  week?: number | null;
  start_time?: string;
  status?: string;
  home_team?: FeedTeam;
  away_team?: FeedTeam;
  winner?: string | null;
  home_score?: number | string | null;
  away_score?: number | string | null;
};

export class ScheduleFeedError extends Error {}

const NOT_CONNECTED =
  "The schedule is not connected yet. You can still add games by hand.";

export type FeedResult = GameInput & {
  externalId: string;
  awayScore: number | null;
  homeScore: number | null;
};

/** A whole, non-negative score, or null (the free plan sends a text notice for live games). */
function toScore(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 0
    ? value
    : null;
}

export async function fetchRegularSeason(): Promise<FeedResult[]> {
  const apiKey = process.env.SPORTS_API_KEY;
  if (!apiKey) {
    // The fix is for whoever runs the site, so the detail goes to the server log, not the page.
    console.error(
      "Schedule pull is off: SPORTS_API_KEY is not set (add it to .env.local or the host's settings).",
    );
    throw new ScheduleFeedError(NOT_CONNECTED);
  }

  // The service sends nothing unless a season is named.
  const season = currentSeason(new Date());
  const games: FeedResult[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const url = `${FEED_URL}?season=${season}&season_type=regular&offset=${page * PAGE_SIZE}`;
    let response: Response;
    try {
      response = await fetch(url, {
        headers: { "X-Api-Key": apiKey },
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      });
    } catch {
      throw new ScheduleFeedError(
        "Could not reach the schedule service. Try again in a minute.",
      );
    }
    if (response.status === 401 || response.status === 403) {
      console.error(
        `Schedule pull failed: the service rejected SPORTS_API_KEY (${response.status}).`,
      );
      throw new ScheduleFeedError(NOT_CONNECTED);
    }
    if (!response.ok) {
      // The service explains itself in the body (bad key, plan limit, bad parameter).
      const reason = await readErrorReason(response);
      console.error(
        `Schedule pull failed: ${response.status}${reason ? ` ${reason}` : ""}`,
      );
      // A wrong key comes back as a 400 with this reason, not as a 401.
      if (/api key/i.test(reason)) throw new ScheduleFeedError(NOT_CONNECTED);
      throw new ScheduleFeedError(
        "The schedule service had a problem. Try again later, or add games by hand.",
      );
    }

    const pageOfGames = (await response.json()) as unknown;
    if (!Array.isArray(pageOfGames)) {
      throw new ScheduleFeedError(
        "The schedule service sent something unexpected.",
      );
    }
    for (const raw of pageOfGames as FeedGame[]) {
      const game = toGameInput(raw);
      if (game) games.push(game);
    }
    if (pageOfGames.length < PAGE_SIZE) break;
  }
  return games;
}

/** The NFL season a date belongs to. A season is named for the year it starts in and runs
 *  into the next February, so January and February belong to the year before. */
export function currentSeason(now: Date): number {
  const year = now.getUTCFullYear();
  return now.getUTCMonth() < 2 ? year - 1 : year;
}

/** The service's own short explanation of an error, if it sent one. Never includes our key. */
async function readErrorReason(response: Response): Promise<string> {
  try {
    const text = (await response.text()).trim();
    const parsed = JSON.parse(text) as { error?: unknown; message?: unknown };
    const reason =
      typeof parsed.error === "string" ? parsed.error : parsed.message;
    return typeof reason === "string"
      ? reason.slice(0, 160).replace(/\.$/, "")
      : "";
  } catch {
    return "";
  }
}

/** Turns one feed game into our shape, or null when it is unusable. */
function toGameInput(raw: FeedGame): FeedResult | null {
  const kickoff = raw.start_time ? new Date(raw.start_time) : null;
  const week = raw.week;
  if (
    !raw.game_id ||
    !kickoff ||
    Number.isNaN(kickoff.getTime()) ||
    typeof week !== "number" ||
    week < 1 ||
    week > MAX_WEEK ||
    !raw.home_team?.name ||
    !raw.home_team.abbreviation ||
    !raw.away_team?.name ||
    !raw.away_team.abbreviation ||
    raw.home_team.abbreviation === raw.away_team.abbreviation ||
    raw.status === "canceled"
  ) {
    return null;
  }

  let winner: GameInput["winner"] = null;
  if (raw.status === "final") {
    if (raw.winner && raw.winner === raw.home_team.team_id) winner = "home";
    else if (raw.winner && raw.winner === raw.away_team.team_id)
      winner = "away";
    else winner = "tie";
  }

  return {
    externalId: raw.game_id,
    week,
    awayTeam: raw.away_team.name,
    awayAbbr: raw.away_team.abbreviation,
    homeTeam: raw.home_team.name,
    homeAbbr: raw.home_team.abbreviation,
    kickoff,
    winner,
    awayScore: winner ? toScore(raw.away_score) : null,
    homeScore: winner ? toScore(raw.home_score) : null,
  };
}
