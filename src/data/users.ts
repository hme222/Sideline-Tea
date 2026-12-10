import "server-only";
import { query } from "./db";

export type User = {
  id: string;
  email: string;
  displayName: string;
  /** The abbreviation of the team that is on at her place, like "KC". Null until she says. */
  favoriteTeam: string | null;
};

type UserRow = {
  id: string;
  email: string;
  display_name: string;
  favorite_team: string | null;
};

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    favoriteTeam: row.favorite_team,
  };
}

export async function findUserById(id: string): Promise<User | null> {
  const rows = await query<UserRow>(
    "SELECT id, email, display_name, favorite_team FROM users WHERE id = $1",
    [id],
  );
  return rows[0] ? toUser(rows[0]) : null;
}

/** Only for sign-in: returns the password hash so it can be checked. */
export async function findUserWithPasswordByEmail(
  email: string,
): Promise<(User & { passwordHash: string }) | null> {
  const rows = await query<UserRow & { password_hash: string }>(
    "SELECT id, email, display_name, favorite_team, password_hash FROM users WHERE email = $1",
    [email.toLowerCase()],
  );
  return rows[0]
    ? { ...toUser(rows[0]), passwordHash: rows[0].password_hash }
    : null;
}

/** Returns null when the email is already taken. */
export async function createUser(input: {
  email: string;
  passwordHash: string;
  displayName: string;
  favoriteTeam?: string | null;
}): Promise<User | null> {
  const rows = await query<UserRow>(
    `INSERT INTO users (email, password_hash, display_name, favorite_team)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO NOTHING
     RETURNING id, email, display_name, favorite_team`,
    [
      input.email.toLowerCase(),
      input.passwordHash,
      input.displayName,
      input.favoriteTeam ?? null,
    ],
  );
  return rows[0] ? toUser(rows[0]) : null;
}

/** Saves her team, or clears it when given null. Only ever changes her own row. */
export async function setFavoriteTeam(
  userId: string,
  abbr: string | null,
): Promise<void> {
  await query("UPDATE users SET favorite_team = $2 WHERE id = $1", [
    userId,
    abbr,
  ]);
}
