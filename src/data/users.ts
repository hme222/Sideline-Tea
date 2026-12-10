import "server-only";
import { query } from "./db";

export type User = {
  id: string;
  email: string;
  displayName: string;
};

type UserRow = { id: string; email: string; display_name: string };

function toUser(row: UserRow): User {
  return { id: row.id, email: row.email, displayName: row.display_name };
}

export async function findUserById(id: string): Promise<User | null> {
  const rows = await query<UserRow>(
    "SELECT id, email, display_name FROM users WHERE id = $1",
    [id],
  );
  return rows[0] ? toUser(rows[0]) : null;
}

/** Only for sign-in: returns the password hash so it can be checked. */
export async function findUserWithPasswordByEmail(
  email: string,
): Promise<(User & { passwordHash: string }) | null> {
  const rows = await query<UserRow & { password_hash: string }>(
    "SELECT id, email, display_name, password_hash FROM users WHERE email = $1",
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
}): Promise<User | null> {
  const rows = await query<UserRow>(
    `INSERT INTO users (email, password_hash, display_name)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING
     RETURNING id, email, display_name`,
    [input.email.toLowerCase(), input.passwordHash, input.displayName],
  );
  return rows[0] ? toUser(rows[0]) : null;
}
