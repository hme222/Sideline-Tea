"use server";

import { revalidatePath } from "next/cache";
import { setFavoriteTeam } from "@/data/users";
import { requireUser } from "@/lib/auth";
import { readText } from "@/lib/form-state";
import { findTeam } from "@/lib/nfl-teams";
import { isTeamAbbr } from "@/lib/team-match";

export type TeamState = {
  /** The team to show as chosen: what she just saved, or what she tried to save. */
  team: string | null;
  error: string;
  message: string;
};

export async function saveTeam(
  previous: TeamState,
  formData: FormData,
): Promise<TeamState> {
  const user = await requireUser();
  const team = readText(formData, "team");

  // Empty means "no team". Anything else has to be one of the 32.
  if (team !== "" && !isTeamAbbr(team)) {
    return {
      team: previous.team,
      error: "Choose a team from the list.",
      message: "",
    };
  }

  await setFavoriteTeam(user.id, team === "" ? null : team);
  revalidatePath("/tea");
  revalidatePath("/games");
  return {
    team: team === "" ? null : team,
    error: "",
    message:
      team === ""
        ? "Done. The tea will not lead with a team."
        : `Saved. The tea will lead with the ${findTeam(team)?.name}.`,
  };
}
