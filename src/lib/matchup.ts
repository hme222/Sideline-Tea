// The facts shown before a pick: how each team has been doing, worked out from the
// finished games on the schedule. No AI is involved, so every line can be checked by hand.

import type { TeamRecord, Winner } from "@/data/games";

/** A finished game, as much of it as the facts need. */
export type PlayedGame = {
  week: number;
  awayTeam: string;
  awayAbbr: string;
  homeTeam: string;
  homeAbbr: string;
  winner: Winner;
  awayScore: number | null;
  homeScore: number | null;
};

export type PastResult = {
  outcome: "Won" | "Lost" | "Tied";
  /** "27-20", her team's score first, or "" when the schedule has no score. */
  score: string;
  /** "at Detroit Lions" or "vs Detroit Lions". */
  opponent: string;
  week: number;
};

export type TeamForm = {
  name: string;
  abbr: string;
  side: "away" | "home";
  record: TeamRecord;
  /** Her most recent games, latest first, at most three. */
  lastThree: PastResult[];
  /** Wins or losses in a row counting back from the latest game. Null with no games, or after a tie. */
  streak: { kind: "Won" | "Lost"; length: number } | null;
  /** Record in the setting of this game: at home for the home team, on the road for the away team. */
  venue: TeamRecord;
};

export type MatchupFacts = {
  away: TeamForm;
  home: TeamForm;
  /** The last time these two played each other this season, if they have. */
  earlier: PastResult | null;
  /** Plain sentences that sum the facts up. */
  notes: string[];
};

const EMPTY: TeamRecord = { wins: 0, losses: 0, ties: 0 };

export function recordText(record: TeamRecord): string {
  return record.ties > 0
    ? `${record.wins}-${record.losses}-${record.ties}`
    : `${record.wins}-${record.losses}`;
}

function resultFor(game: PlayedGame, abbr: string): PastResult {
  const isAway = game.awayAbbr === abbr;
  const outcome =
    game.winner === "tie"
      ? "Tied"
      : (game.winner === "away") === isAway
        ? "Won"
        : "Lost";
  const mine = isAway ? game.awayScore : game.homeScore;
  const theirs = isAway ? game.homeScore : game.awayScore;
  return {
    outcome,
    score: mine === null || theirs === null ? "" : `${mine}-${theirs}`,
    opponent: isAway ? `at ${game.homeTeam}` : `vs ${game.awayTeam}`,
    week: game.week,
  };
}

function formFor(
  name: string,
  abbr: string,
  side: "away" | "home",
  played: PlayedGame[],
): TeamForm {
  const mine = played.filter(
    (game) => game.awayAbbr === abbr || game.homeAbbr === abbr,
  );
  const results = mine.map((game) => resultFor(game, abbr));
  const tally = (list: PastResult[]): TeamRecord =>
    list.reduce(
      (total, result) => ({
        wins: total.wins + (result.outcome === "Won" ? 1 : 0),
        losses: total.losses + (result.outcome === "Lost" ? 1 : 0),
        ties: total.ties + (result.outcome === "Tied" ? 1 : 0),
      }),
      EMPTY,
    );

  let streak: TeamForm["streak"] = null;
  if (results[0] && results[0].outcome !== "Tied") {
    const kind = results[0].outcome;
    const firstBreak = results.findIndex((result) => result.outcome !== kind);
    streak = { kind, length: firstBreak === -1 ? results.length : firstBreak };
  }

  const inThisSetting = mine
    .filter(
      (game) => (side === "home" ? game.homeAbbr : game.awayAbbr) === abbr,
    )
    .map((game) => resultFor(game, abbr));

  return {
    name,
    abbr,
    side,
    record: tally(results),
    lastThree: results.slice(0, 3),
    streak,
    venue: tally(inThisSetting),
  };
}

/**
 * @param played Finished games involving either team, latest first, not including this game.
 */
export function buildMatchupFacts(
  game: {
    awayTeam: string;
    awayAbbr: string;
    homeTeam: string;
    homeAbbr: string;
  },
  played: PlayedGame[],
): MatchupFacts {
  const away = formFor(game.awayTeam, game.awayAbbr, "away", played);
  const home = formFor(game.homeTeam, game.homeAbbr, "home", played);

  const meeting = played.find(
    (past) =>
      [past.awayAbbr, past.homeAbbr].includes(game.awayAbbr) &&
      [past.awayAbbr, past.homeAbbr].includes(game.homeAbbr),
  );
  const earlier = meeting ? resultFor(meeting, game.homeAbbr) : null;

  const notes: string[] = [];
  for (const team of [away, home]) {
    if (team.streak && team.streak.length >= 2) {
      notes.push(
        `The ${team.name} have ${team.streak.kind === "Won" ? "won" : "lost"} ${team.streak.length} in a row.`,
      );
    }
  }
  const homeGames = home.venue.wins + home.venue.losses + home.venue.ties;
  const roadGames = away.venue.wins + away.venue.losses + away.venue.ties;
  if (homeGames > 0 && roadGames > 0) {
    notes.push(
      `The ${home.name} are ${recordText(home.venue)} at home. The ${away.name} are ${recordText(away.venue)} on the road.`,
    );
  }
  if (earlier) {
    const who =
      earlier.outcome === "Tied"
        ? "they tied"
        : `the ${earlier.outcome === "Won" ? home.name : away.name} won`;
    notes.push(
      `These two already met in week ${earlier.week}: ${who}${earlier.score ? ` ${earlier.outcome === "Lost" ? earlier.score.split("-").reverse().join("-") : earlier.score}` : ""}.`,
    );
  }
  if (played.length === 0)
    notes.push("Neither team has a result yet this season.");

  return { away, home, earlier, notes };
}
