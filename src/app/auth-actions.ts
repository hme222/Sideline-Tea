"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { saveGamesFromFeed } from "@/data/games";
import { createUser, findUserWithPasswordByEmail } from "@/data/users";
import { type FormState, readText } from "@/lib/form-state";
import { isTeamAbbr } from "@/lib/team-match";
import { fetchRegularSeason } from "@/lib/schedule-feed";
import { endSession, startSession } from "@/lib/session";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signUp(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const displayName = readText(formData, "displayName");
  const email = readText(formData, "email");
  const password = String(formData.get("password") ?? "");
  const team = readText(formData, "team");

  const errors: Record<string, string> = {};
  if (team !== "" && !isTeamAbbr(team))
    errors.team = "Choose a team from the list.";
  if (!displayName) errors.displayName = "Enter the name you want to go by.";
  else if (displayName.length > 40)
    errors.displayName = "Keep your name to 40 characters or fewer.";
  if (!email) errors.email = "Enter your email address.";
  else if (!EMAIL_PATTERN.test(email))
    errors.email = "Enter an email address like name@example.com.";
  if (!password) errors.password = "Create a password.";
  else if (password.length < 8) errors.password = "Use at least 8 characters.";
  else if (password.length > 72)
    errors.password = "Use 72 characters or fewer.";

  // Never send the password back to the browser.
  const values = { displayName, email, team };
  if (Object.keys(errors).length > 0) return { errors, values };

  const user = await createUser({
    email,
    displayName,
    favoriteTeam: team === "" ? null : team,
    passwordHash: await bcrypt.hash(password, 12),
  });
  if (!user) {
    return {
      errors: {
        email: "An account with this email already exists. Sign in instead.",
      },
      values,
    };
  }

  // Have this week's games waiting for her, so her first step is a pick, not a chore.
  // If the schedule service is down or has no key, sign-up still works and the
  // games page offers the pull instead.
  try {
    await saveGamesFromFeed(user.id, await fetchRegularSeason());
  } catch (error) {
    console.warn(
      "Schedule not pulled at sign-up:",
      error instanceof Error ? error.message : error,
    );
  }

  await startSession(user.id);
  redirect("/games");
}

export async function signIn(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = readText(formData, "email");
  const password = String(formData.get("password") ?? "");

  const errors: Record<string, string> = {};
  if (!email) errors.email = "Enter your email address.";
  if (!password) errors.password = "Enter your password.";
  const values = { email };
  if (Object.keys(errors).length > 0) return { errors, values };

  const user = await findUserWithPasswordByEmail(email);
  const passwordMatches = user
    ? await bcrypt.compare(password, user.passwordHash)
    : false;
  if (!user || !passwordMatches) {
    // Same message either way, so nobody can test which emails have accounts.
    return {
      errors: {},
      values,
      message: "That email and password do not match. Try again.",
    };
  }

  await startSession(user.id);
  redirect("/games");
}

export async function signOut(): Promise<void> {
  await endSession();
  redirect("/sign-in");
}
