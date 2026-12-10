-- Sideline Tea database schema.
-- Run with: npm run db:setup   (safe to run more than once)

CREATE TABLE IF NOT EXISTS users (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name  TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- An NFL game on a user's schedule. Pulled from the schedule feed, or added by hand.
CREATE TABLE IF NOT EXISTS games (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  external_id TEXT,                    -- the feed's id for this game; NULL when added by hand
  week        INTEGER NOT NULL CHECK (week BETWEEN 1 AND 18),
  away_team   TEXT NOT NULL,
  away_abbr   TEXT NOT NULL,
  home_team   TEXT NOT NULL,
  home_abbr   TEXT NOT NULL,
  kickoff     TIMESTAMPTZ NOT NULL,
  winner      TEXT CHECK (winner IN ('away', 'home', 'tie')),  -- NULL until the game is final
  away_score  INTEGER CHECK (away_score >= 0),   -- final score, when the feed provides it
  home_score  INTEGER CHECK (home_score >= 0),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (away_abbr <> home_abbr),
  UNIQUE (user_id, external_id)
);

-- A user's pick for one game. This is the app's main item.
-- Whether a pick was right is never stored: it is worked out from games.winner on every read.
CREATE TABLE IF NOT EXISTS picks (
  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_id    BIGINT NOT NULL UNIQUE REFERENCES games(id) ON DELETE CASCADE,
  picked     TEXT NOT NULL CHECK (picked IN ('away', 'home')),
  confidence INTEGER NOT NULL CHECK (confidence BETWEEN 1 AND 5),
  note       TEXT CHECK (char_length(note) <= 280),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- A dated log of every pick she makes, changes or removes (the activity history).
-- Each row is written by the same statement that changes the pick, so the two cannot disagree.
-- The matchup and detail are kept as text so the log still reads correctly after a pick is removed.
CREATE TABLE IF NOT EXISTS activity (
  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pick_id    BIGINT REFERENCES picks(id) ON DELETE SET NULL,  -- NULL once the pick is gone
  action     TEXT NOT NULL CHECK (action IN ('made', 'changed', 'removed')),
  week       INTEGER NOT NULL,
  matchup    TEXT NOT NULL,
  detail     TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Added after the first version. Safe to run on a database that already has the table.
ALTER TABLE games ADD COLUMN IF NOT EXISTS away_score INTEGER CHECK (away_score >= 0);
ALTER TABLE games ADD COLUMN IF NOT EXISTS home_score INTEGER CHECK (home_score >= 0);

-- Marks picks made by the test-data script (npm run db:seed), so they can be removed again.
ALTER TABLE picks ADD COLUMN IF NOT EXISTS seeded BOOLEAN NOT NULL DEFAULT false;

-- The NFL team whose games are on at her place (an abbreviation like 'KC'). Optional.
ALTER TABLE users ADD COLUMN IF NOT EXISTS favorite_team TEXT;

CREATE INDEX IF NOT EXISTS games_user_week_idx ON games (user_id, week);
CREATE INDEX IF NOT EXISTS picks_user_id_idx ON picks (user_id);
CREATE INDEX IF NOT EXISTS activity_user_time_idx ON activity (user_id, created_at DESC);
