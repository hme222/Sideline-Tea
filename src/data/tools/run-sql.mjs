// Runs one SQL file against the database in DATABASE_URL.
// Usage: node --env-file=.env.local src/data/tools/run-sql.mjs db/schema.sql
import { readFile } from "node:fs/promises";
import pg from "pg";

const file = process.argv[2];
if (!file) {
  console.error("Say which SQL file to run, for example: db/schema.sql");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error(
    "DATABASE_URL is missing. Copy .env.example to .env.local and fill it in.",
  );
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
try {
  await client.connect();
  await client.query(await readFile(file, "utf8"));
  const { rows } = await client.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name",
  );
  console.log(
    `Ran ${file}. Tables now:`,
    rows.map((r) => r.table_name).join(", "),
  );
} catch (error) {
  console.error(`Running ${file} failed:`, error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
