"use server";

import { getGame } from "@/data/games";
import { getMatchupFacts } from "@/data/matchup";
import { requireUser } from "@/lib/auth";
import { readText } from "@/lib/form-state";
import { writeGameTea, type GameTea } from "@/lib/game-tea";
import { fetchHeadlines, NewsFeedError, type Headline } from "@/lib/news";
import { isId } from "@/lib/params";
import { TeaError } from "@/lib/tea";

export type GameTeaState = { tea: GameTea | null; message: string };

export async function pourGameTea(
  _previous: GameTeaState,
  formData: FormData,
): Promise<GameTeaState> {
  const user = await requireUser();
  const gameId = readText(formData, "gameId");
  const game = isId(gameId) ? await getGame(user.id, gameId) : null;
  if (!game)
    return { tea: null, message: "That game is no longer on your schedule." };

  try {
    const facts = await getMatchupFacts(user.id, game);
    // The news is a bonus. If the feed is down, the tea is still written from the facts.
    let headlines: Headline[] = [];
    try {
      headlines = await fetchHeadlines();
    } catch (error) {
      if (!(error instanceof NewsFeedError)) throw error;
    }
    return { tea: await writeGameTea(facts, headlines), message: "" };
  } catch (error) {
    if (error instanceof TeaError) return { tea: null, message: error.message };
    throw error;
  }
}
