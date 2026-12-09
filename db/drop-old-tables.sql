-- Removes the tables from the first (leagues and rosters) version of the app.
-- Only needed if you ran db:setup before the switch to pick'em.
-- This deletes any leagues you entered. Run with: npm run db:drop-old
DROP TABLE IF EXISTS players;
DROP TABLE IF EXISTS teams;
DROP TABLE IF EXISTS leagues;
