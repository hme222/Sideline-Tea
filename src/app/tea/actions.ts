"use server";

import { getCurrentWeek, listGames } from "@/data/games";
import { requireUser } from "@/lib/auth";
import { fetchHeadlines, NewsFeedError } from "@/lib/news";
import { TeaError, writeTea, type TeaItem } from "@/lib/tea";

export type TeaState = { items: TeaItem[]; message: string };

export async function pourTea(): Promise<TeaState> {
  const user = await requireUser();

  try {
    const headlines = await fetchHeadlines();

    // Her picks on games that have not been decided, so the tea can say what the news means for them.
    const week = await getCurrentWeek(user.id);
    const games = week ? await listGames(user.id, week) : [];
    const openPicks = games
      .filter((game) => game.pick && !game.winner)
      .map((game) => {
        const picked =
          game.pick?.picked === "away" ? game.awayTeam : game.homeTeam;
        return `${game.awayTeam} at ${game.homeTeam}: she picked ${picked}`;
      });

    return {
      items: await writeTea(headlines, openPicks, user.favoriteTeam),
      message: "",
    };
  } catch (error) {
    if (error instanceof NewsFeedError || error instanceof TeaError) {
      return { items: [], message: error.message };
    }
    throw error;
  }
}
