"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createGame,
  deleteGame,
  saveGamesFromFeed,
  updateGame,
  type Winner,
} from "@/data/games";
import { requireUser } from "@/lib/auth";
import { type FormState, readText } from "@/lib/form-state";
import { findTeam } from "@/lib/nfl-teams";
import { isId, parseWeek } from "@/lib/params";
import { fetchRegularSeason, ScheduleFeedError } from "@/lib/schedule-feed";
import { parseEasternDateTime } from "@/lib/time";

const WINNERS = ["away", "home", "tie"];

export async function saveGame(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  const id = readText(formData, "id");
  const values = {
    id,
    week: readText(formData, "week"),
    away: readText(formData, "away"),
    home: readText(formData, "home"),
    kickoff: readText(formData, "kickoff"),
    winner: readText(formData, "winner"),
  };

  const week = parseWeek(values.week);
  const away = findTeam(values.away);
  const home = findTeam(values.home);
  const kickoff = parseEasternDateTime(values.kickoff);

  const errors: Record<string, string> = {};
  if (!values.week) errors.week = "Enter the week number.";
  else if (!week) errors.week = "Enter a week from 1 to 18.";
  if (!away) errors.away = "Choose the away team.";
  if (!home) errors.home = "Choose the home team.";
  else if (away && away.abbr === home.abbr) {
    errors.home = "Choose a different team. A team cannot play itself.";
  }
  if (!values.kickoff) errors.kickoff = "Enter the kickoff date and time.";
  else if (!kickoff) errors.kickoff = "Enter a real date and time.";
  if (values.winner && !WINNERS.includes(values.winner))
    errors.winner = "Choose a result.";
  else if (values.winner && kickoff && kickoff > new Date()) {
    errors.winner =
      "This game has not kicked off yet, so it cannot have a result.";
  }

  if (Object.keys(errors).length > 0 || !week || !away || !home || !kickoff) {
    return { errors, values };
  }

  const input = {
    week,
    awayTeam: away.name,
    awayAbbr: away.abbr,
    homeTeam: home.name,
    homeAbbr: home.abbr,
    kickoff,
    winner: (values.winner || null) as Winner | null,
  };

  if (id) {
    if (!isId(id) || !(await updateGame(user.id, id, input))) {
      return { errors: {}, values, message: "This game no longer exists." };
    }
  } else {
    await createGame(user.id, input);
  }

  revalidatePath("/games");
  revalidatePath("/picks");
  redirect(`/games/manage?week=${week}&done=${id ? "changed" : "added"}`);
}

export async function removeGame(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = readText(formData, "id");
  const removed = isId(id) ? await deleteGame(user.id, id) : false;
  revalidatePath("/games");
  revalidatePath("/picks");
  redirect(`/games/manage?done=${removed ? "removed" : "missing"}`);
}

export type SyncState = { message: string; ok: boolean };

export async function pullSchedule(): Promise<SyncState> {
  const user = await requireUser();
  try {
    const games = await fetchRegularSeason();
    const saved = await saveGamesFromFeed(user.id, games);
    revalidatePath("/games");
    revalidatePath("/picks");
    return {
      ok: true,
      message:
        saved === 0
          ? "The schedule service had no games to send."
          : `Schedule updated: ${saved} games, with results for the ones already played.`,
    };
  } catch (error) {
    if (error instanceof ScheduleFeedError)
      return { ok: false, message: error.message };
    throw error;
  }
}
