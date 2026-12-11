"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createPick, deletePick, getPick, updatePick } from "@/data/picks";
import { requireUser } from "@/lib/auth";
import { type FormState, readText } from "@/lib/form-state";
import { isId } from "@/lib/params";
import { UNDO_WINDOW_MS } from "@/lib/undo";

const LOCKED_MESSAGE =
  "This game has kicked off, so the pick is locked and was not saved.";

export async function savePick(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  const pickId = readText(formData, "pickId");
  const gameId = readText(formData, "gameId");
  const values = {
    picked: readText(formData, "picked"),
    confidence: readText(formData, "confidence"),
    note: readText(formData, "note"),
  };
  const confidence = Number(values.confidence);

  const errors: Record<string, string> = {};
  if (values.picked !== "away" && values.picked !== "home") {
    errors.picked = "Choose the team you think will win.";
  }
  if (!values.confidence) errors.confidence = "Choose how sure you are.";
  else if (!Number.isInteger(confidence) || confidence < 1 || confidence > 5) {
    errors.confidence = "Choose a confidence from 1 to 5.";
  }
  if (values.note.length > 280) {
    errors.note = `Keep your note to 280 characters or fewer. It is ${values.note.length} now.`;
  }
  if (Object.keys(errors).length > 0) return { errors, values };

  const input = {
    picked: values.picked as "away" | "home",
    confidence,
    note: values.note,
  };

  let savedId: string | null = null;
  if (pickId) {
    if (isId(pickId) && (await updatePick(user.id, pickId, input)))
      savedId = pickId;
  } else if (isId(gameId)) {
    savedId = await createPick(user.id, gameId, input);
  }
  if (!savedId) return { errors: {}, values, message: LOCKED_MESSAGE };

  revalidatePath("/games");
  revalidatePath("/picks");
  redirect(`/picks/${savedId}?done=${pickId ? "changed" : "made"}`);
}

/**
 * A one-tap pick from the games page: the team button is the whole form.
 * Confidence starts in the middle; she can change it or add a note afterwards.
 */
export async function quickPick(formData: FormData): Promise<void> {
  const user = await requireUser();
  const gameId = readText(formData, "gameId");
  const picked = readText(formData, "picked");
  if (!isId(gameId) || (picked !== "away" && picked !== "home"))
    redirect("/games");

  const pickId = await createPick(user.id, gameId, {
    picked,
    confidence: 3,
    note: "",
  });
  // Not saved means the game kicked off, or already has a pick. That page explains which.
  if (!pickId) redirect(`/picks/new?game=${gameId}`);

  revalidatePath("/games");
  revalidatePath("/picks");
  const week = readText(formData, "week");
  redirect(`/games?week=${/^\d{1,2}$/.test(week) ? week : ""}&just=${pickId}`);
}

export async function removePick(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = readText(formData, "id");
  const removed = isId(id) ? await deletePick(user.id, id) : false;
  revalidatePath("/games");
  revalidatePath("/picks");
  // If it could not be removed (the game locked in the meantime), go back to the pick.
  if (removed) redirect("/picks?done=removed");
  redirect(isId(id) ? `/picks/${id}?done=locked` : "/picks");
}

/**
 * Takes back a pick she made a moment ago with one tap. Only a pick that is still new
 * (made in the last two minutes, not changed since) and whose game has not kicked off.
 * Anything else goes through the normal remove, which asks first.
 */
export async function undoPick(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = readText(formData, "id");
  const week = readText(formData, "week");
  const back = `/games?week=${/^\d{1,2}$/.test(week) ? week : ""}`;
  const pick = isId(id) ? await getPick(user.id, id) : null;
  const fresh =
    pick !== null &&
    !pick.isLocked &&
    pick.updatedAt.getTime() === pick.createdAt.getTime() &&
    Date.now() - pick.createdAt.getTime() <= UNDO_WINDOW_MS;
  const removed = fresh && isId(id) ? await deletePick(user.id, id) : false;
  revalidatePath("/games");
  revalidatePath("/picks");
  redirect(`${back}&undo=${removed ? "done" : "late"}`);
}
