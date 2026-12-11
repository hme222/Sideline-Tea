// Sets a new password for one account, for when you are locked out. The app has no "forgot password" page.
//
//   npm run db:set-password -- you@email.com
//
// You type the new password here, in your own terminal. It is never shown, saved to a file or
// put in a command, and only its scrambled form (a hash) goes into the database.
import bcrypt from "bcryptjs";
import pg from "pg";

const MIN_LENGTH = 8; // the same rule as the sign-up form

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error(
    "Say which account, for example: npm run db:set-password -- you@email.com",
  );
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error(
    "DATABASE_URL is missing. Copy .env.example to .env.local and fill it in.",
  );
  process.exit(1);
}

// Typed characters wait here until a prompt reads them, so nothing is lost between two prompts.
let waiting = "";
let inputEnded = false;

/** Asks a question and reads one line of the answer without showing what is typed. */
function askHidden(question) {
  return new Promise((resolve, reject) => {
    process.stdout.write(question);
    const input = process.stdin;
    const hidden = Boolean(input.isTTY);
    if (hidden) input.setRawMode(true);
    input.setEncoding("utf8");

    const finish = (answer) => {
      if (hidden) input.setRawMode(false);
      input.pause();
      input.off("data", onData);
      input.off("end", onEnd);
      process.stdout.write("\n");
      resolve(answer);
    };
    // Takes a whole line out of what has been typed so far, if there is one yet.
    const tryLine = () => {
      const end = waiting.search(/[\r\n]/);
      if (end === -1) return false;
      let line = waiting.slice(0, end);
      waiting = waiting.slice(end + 1).replace(/^\n/, "");
      // Apply backspaces the way a terminal would.
      while (/[^\u007f\b][\u007f\b]/.test(line))
        line = line.replace(/[^\u007f\b][\u007f\b]/, "");
      finish(line.replace(/[\u007f\b]/g, ""));
      return true;
    };
    const onData = (chunk) => {
      if (chunk.includes("\u0003")) process.exit(1); // Ctrl+C
      waiting += chunk;
      tryLine();
    };
    const onEnd = () => {
      inputEnded = true;
      if (!tryLine()) reject(new Error("No password was typed."));
    };

    if (tryLine()) return;
    if (inputEnded) return reject(new Error("No password was typed."));
    input.on("data", onData);
    input.on("end", onEnd);
    input.resume();
  });
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
try {
  await client.connect();
  const found = await client.query(
    "SELECT id FROM users WHERE lower(email) = $1",
    [email],
  );
  if (found.rows.length === 0)
    throw new Error(`No account with the email ${email}.`);

  const password = await askHidden("New password (typing is hidden): ");
  if (password.length < MIN_LENGTH)
    throw new Error(`Use at least ${MIN_LENGTH} characters.`);
  const again = await askHidden("Type it once more: ");
  if (again !== password) throw new Error("Those did not match.");

  await client.query("UPDATE users SET password_hash = $2 WHERE id = $1", [
    found.rows[0].id,
    await bcrypt.hash(password, 10),
  ]);
  console.log(`Password changed for ${email}. Sign in with the new one.`);
} catch (error) {
  console.error("The password was not changed:", error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
