// Fills an account with enough picks to test the app at a realistic size (the syllabus asks for 50+).
//
//   npm run db:seed                    A separate demo account: its own schedule, 60 picks, a history.
//   npm run db:seed -- you@email.com   An existing account: adds a pick to every game that has none.
//
// Nothing is ever deleted from an existing account. The demo account is rebuilt on every run.
// The picks are made up. The same run always produces the same picks.
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import pg from "pg";

const DEMO_EMAIL = "demo@sideline-tea.example";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Copy .env.example to .env.local and fill it in.");
  process.exit(1);
}

// A small repeatable number generator, so every run makes the same choices.
let state = 20261210;
function next() {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
}
const pickFrom = (list) => list[Math.floor(next() * list.length)];

const TEAMS = [
  ["Arizona Cardinals", "ARI"], ["Atlanta Falcons", "ATL"], ["Baltimore Ravens", "BAL"],
  ["Buffalo Bills", "BUF"], ["Carolina Panthers", "CAR"], ["Chicago Bears", "CHI"],
  ["Cincinnati Bengals", "CIN"], ["Cleveland Browns", "CLE"], ["Dallas Cowboys", "DAL"],
  ["Denver Broncos", "DEN"], ["Detroit Lions", "DET"], ["Green Bay Packers", "GB"],
  ["Houston Texans", "HOU"], ["Indianapolis Colts", "IND"], ["Jacksonville Jaguars", "JAX"],
  ["Kansas City Chiefs", "KC"],
];
const NOTES = [
  "", "", "", "Home crowd will matter.", "Gut feeling.", "They looked rough last week.",
  "Everyone at work is picking the other team.", "Quarterback is back from injury.",
];

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

try {
  await client.query("BEGIN");
  const targetEmail = process.argv[2]?.trim().toLowerCase();
  let userId;
  let password = null;

  if (targetEmail) {
    const found = await client.query("SELECT id FROM users WHERE lower(email) = $1", [targetEmail]);
    if (found.rows.length === 0) throw new Error(`No account with the email ${targetEmail}.`);
    userId = found.rows[0].id;
  } else {
    // The demo account: removed and rebuilt, so the result is the same every time.
    await client.query("DELETE FROM users WHERE email = $1", [DEMO_EMAIL]);
    password = randomBytes(9).toString("base64url");
    const made = await client.query(
      "INSERT INTO users (email, password_hash, display_name) VALUES ($1, $2, 'Demo') RETURNING id",
      [DEMO_EMAIL, await bcrypt.hash(password, 10)],
    );
    userId = made.rows[0].id;

    // 72 games: 4 a week for 18 weeks, with week 14 falling on the coming weekend.
    const now = Date.now();
    const week = 7 * 24 * 60 * 60 * 1000;
    for (let w = 1; w <= 18; w++) {
      for (let slot = 0; slot < 4; slot++) {
        const away = TEAMS[(w * 3 + slot * 4) % 16];
        const home = TEAMS[(w * 3 + slot * 4 + 5 + slot) % 16];
        const kickoff = new Date(now + (w - 14) * week + (3 + slot * 0.1) * 24 * 60 * 60 * 1000);
        const played = kickoff.getTime() < now;
        const roll = next();
        const winner = !played ? null : roll < 0.03 ? "tie" : roll < 0.45 ? "away" : "home";
        const high = 17 + Math.floor(next() * 21);
        const low = winner === "tie" ? high : high - 1 - Math.floor(next() * 14);
        await client.query(
          `INSERT INTO games (user_id, week, away_team, away_abbr, home_team, home_abbr, kickoff, winner, away_score, home_score)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [userId, w, away[0], away[1], home[0], home[1], kickoff, winner,
           winner === null ? null : winner === "home" ? low : high,
           winner === null ? null : winner === "home" ? high : low],
        );
      }
    }
  }

  // A pick for every game that has none. For the demo account that is weeks 1 to 15: 60 picks.
  const games = await client.query(
    `SELECT g.id, g.week, g.away_team, g.home_team, g.kickoff
     FROM games g LEFT JOIN picks p ON p.game_id = g.id
     WHERE g.user_id = $1 AND p.id IS NULL AND ($2 OR g.week <= 15)
     ORDER BY g.kickoff, g.id`,
    [userId, Boolean(targetEmail)],
  );
  let added = 0;
  for (const game of games.rows) {
    const picked = next() < 0.58 ? "home" : "away";
    const confidence = 1 + Math.floor(next() * 5);
    const note = pickFrom(NOTES) || null;
    const team = picked === "home" ? game.home_team : game.away_team;
    // Dated the day before kickoff, the way a real pick would be, but never in the future.
    const madeAt = new Date(Math.min(new Date(game.kickoff).getTime() - 26 * 60 * 60 * 1000, Date.now()));
    const pick = await client.query(
      `INSERT INTO picks (user_id, game_id, picked, confidence, note, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $6) RETURNING id`,
      [userId, game.id, picked, confidence, note, madeAt],
    );
    await client.query(
      `INSERT INTO activity (user_id, pick_id, action, week, matchup, detail, created_at)
       VALUES ($1, $2, 'made', $3, $4, $5, $6)`,
      [userId, pick.rows[0].id, game.week, `${game.away_team} at ${game.home_team}`,
       `Picked the ${team}, confidence ${confidence}`, madeAt],
    );
    added += 1;
  }

  await client.query("COMMIT");
  const totals = await client.query(
    `SELECT (SELECT COUNT(*) FROM games WHERE user_id = $1)::int AS games,
            (SELECT COUNT(*) FROM picks WHERE user_id = $1)::int AS picks,
            (SELECT COUNT(*) FROM activity WHERE user_id = $1)::int AS history`,
    [userId],
  );
  const t = totals.rows[0];
  console.log(`Added ${added} picks. This account now has ${t.games} games, ${t.picks} picks and ${t.history} history entries.`);
  if (password) {
    console.log(`\nDemo account, shown once:\n  Email:    ${DEMO_EMAIL}\n  Password: ${password}\nRun this command again to rebuild the demo account with a new password.`);
  }
} catch (error) {
  await client.query("ROLLBACK");
  console.error("Seeding failed, and nothing was changed:", error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
