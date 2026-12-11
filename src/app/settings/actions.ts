"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

/** Undoes "Not now" on the first-run card, so hiding it is never a one-way door. */
export async function showPrimerAgain(): Promise<void> {
  await requireUser();
  (await cookies()).delete("primer");
  redirect("/games");
}
