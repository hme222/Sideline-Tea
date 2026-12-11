"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/** "Not now" on the first-run card. Remembered on this device for a year; the primer stays one link away. */
export async function dismissPrimer(): Promise<void> {
  (await cookies()).set("primer", "seen", {
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
  });
  redirect("/games");
}
