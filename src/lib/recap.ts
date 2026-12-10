// Turns one week of games and picks into the weekly recap: her record, the pick to brag
// about, the confident picks that went wrong, a game she skipped, and one line to say out loud.
// Everything is worked out from the data. No AI writes any of it, so it can be checked by hand.

import type { RecapGame } from "@/data/recap";
import type { TeamRecord } from "@/data/games";

type Picked = RecapGame & { pick: NonNullable<RecapGame["pick"]> };

export type Recap = {
  right: number;
  wrong: number;
  ties: number;
  pending: number;
  /** A right pick on the team with the worse record; failing that, her most confident right pick. */
  calledIt: {
    game: Picked;
    team: string;
    other: string;
    againstTheRecord: boolean;
  } | null;
  /** Picks she was very sure or certain about (4 or 5) that lost. */
  soSure: { game: Picked; team: string }[];
  /** A finished game she did not pick: the one where the worse record won, else the closest. */
  skipped: { game: RecapGame; winner: string; surprise: boolean } | null;
  skippedCount: number;
  /** One sentence about her week that she can say or send as it is. */
  line: string;
};

const SURE = 4;

function teamName(game: RecapGame, side: "away" | "home"): string {
  return side === "away" ? game.awayTeam : game.homeTeam;
}

/** Share of games won, with this game taken back out so its own result does not tip the scale. */
function strengthBefore(
  game: RecapGame,
  side: "away" | "home",
  records: Map<string, TeamRecord>,
): number {
  const record = records.get(side === "away" ? game.awayAbbr : game.homeAbbr);
  if (!record) return 0.5;
  let { wins, losses, ties } = record;
  if (game.winner === "tie") ties -= 1;
  else if (game.winner === side) wins -= 1;
  else if (game.winner) losses -= 1;
  const played = wins + losses + ties;
  return played <= 0 ? 0.5 : (wins + ties / 2) / played;
}

/** True when the side that won had the worse record of the two. */
function worseRecordWon(
  game: RecapGame,
  records: Map<string, TeamRecord>,
): boolean {
  if (game.winner !== "away" && game.winner !== "home") return false;
  const loser = game.winner === "away" ? "home" : "away";
  return (
    strengthBefore(game, game.winner, records) <
    strengthBefore(game, loser, records)
  );
}

function margin(game: RecapGame): number {
  if (game.awayScore === null || game.homeScore === null)
    return Number.POSITIVE_INFINITY;
  return Math.abs(game.awayScore - game.homeScore);
}

export function buildRecap(
  games: RecapGame[],
  records: Map<string, TeamRecord>,
): Recap {
  const picked = games.filter((game): game is Picked => game.pick !== null);
  const count = (result: string) =>
    picked.filter((game) => game.pick.result === result).length;
  const right = count("right");
  const wrong = count("wrong");

  // Called it: prefer a pick that beat the records, then the one she was least sure of
  // (the bolder call); with none of those, the right pick she was most sure of.
  const rights = picked.filter((game) => game.pick.result === "right");
  const bold = rights
    .filter((game) => worseRecordWon(game, records))
    .sort((a, b) => a.pick.confidence - b.pick.confidence)[0];
  const best =
    bold ??
    [...rights].sort((a, b) => b.pick.confidence - a.pick.confidence)[0];
  const calledIt = best
    ? {
        game: best,
        team: teamName(best, best.pick.picked),
        other: teamName(best, best.pick.picked === "away" ? "home" : "away"),
        againstTheRecord: Boolean(bold),
      }
    : null;

  const soSure = picked
    .filter(
      (game) => game.pick.result === "wrong" && game.pick.confidence >= SURE,
    )
    .sort((a, b) => b.pick.confidence - a.pick.confidence)
    .map((game) => ({ game, team: teamName(game, game.pick.picked) }));

  const unpicked = games.filter(
    (game) => game.pick === null && game.winner !== null,
  );
  const surprise = unpicked.find((game) => worseRecordWon(game, records));
  const closest = [...unpicked]
    .filter((game) => game.winner !== "tie")
    .sort((a, b) => margin(a) - margin(b))[0];
  const skippedGame = surprise ?? closest ?? unpicked[0];
  const skipped = skippedGame
    ? {
        game: skippedGame,
        winner:
          skippedGame.winner === "tie" || skippedGame.winner === null
            ? "Nobody"
            : teamName(skippedGame, skippedGame.winner),
        surprise: Boolean(surprise),
      }
    : null;

  const record = `${right}-${wrong}`;
  let line: string;
  if (right + wrong === 0)
    line = "My picks are in. Ask me again when the games are over.";
  else if (wrong === 0)
    line = `I went ${record} this week. I did not miss a pick.`;
  else if (right < wrong && soSure[0]) {
    line = `Rough week: ${record}. I am blaming the ${soSure[0].team}.`;
  } else if (calledIt?.againstTheRecord) {
    line = `I went ${record} this week, and I had the ${calledIt.team} over the ${calledIt.other} when their record said not to.`;
  } else if (calledIt) {
    // Only claim she never doubted them if she said she was very sure at the time.
    line =
      calledIt.game.pick.confidence >= SURE
        ? `I went ${record} this week. I never doubted the ${calledIt.team}.`
        : `I went ${record} this week. I had the ${calledIt.team}.`;
  } else line = `I went ${record} this week. We do not need to talk about it.`;

  return {
    right,
    wrong,
    ties: count("tie"),
    pending: count("pending"),
    calledIt,
    soSure,
    skipped,
    skippedCount: unpicked.length,
    line,
  };
}
