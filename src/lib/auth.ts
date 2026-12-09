import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { findUserById, type User } from "@/data/users";
import { getSessionUserId } from "./session";

/** The signed-in user, or null. Looked up once per request. */
export const getOptionalUser = cache(async (): Promise<User | null> => {
  const userId = await getSessionUserId();
  return userId ? findUserById(userId) : null;
});

/** Use on any page or action that needs a signed-in user. */
export async function requireUser(): Promise<User> {
  const user = await getOptionalUser();
  if (!user) redirect("/sign-in");
  return user;
}
