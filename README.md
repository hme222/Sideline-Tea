# Sideline Tea

A weekly NFL pick'em game for people who did not grow up watching football. Pick the winner of each game, keep a record, and get the day's real NFL news rewritten in plain language with a gossip-column voice.

Working name. Change it in `src/lib/terms.ts`.

## Positioning

**Be in on it by Sunday.** Pick who wins. Get the football news in plain language. About a minute a day.

- **Sell what she gains:** a pick, an opinion, and one thing to say out loud on Sunday.
- **Never sell the gap:** it is not "football for girls who know nothing". Women are close to half of NFL fans; this is for the ones who are around football and have been sitting it out.
- **Proof points:** no betting or odds, no homework, private by default.
- **How to tell it is working:** a first pick in the first session, a return visit in week two, and shares of the weekly card.

## Who it is for

Meet **Maya**, a persona (a composite built from the brief, not an interview). She is 29 and works in marketing. Her partner watches every Sunday, her office runs a pick'em pool, and her group chat goes quiet while the game is on. She is smart, and she is tired of nodding along. She does not want a fantasy football draft, a roster to manage or a glossary to study. She wants to say one confident thing about the games before kickoff and one on Monday.

**Her problem:** football talk assumes a vocabulary she was never taught, and the apps built to explain it are made for people who already love it.

**What the app does for her:** one question a game ("Who wins?"), plain-language facts before she picks, real headlines rewritten without jargon, a Monday recap with a line she can send, and a card for the group chat.

*To replace Maya with a real person, interview someone like her, and keep her name out of the repo unless she says it is fine.*

## What it does

- **Front door:** signed-out visitors see the promise, the way in, three steps and a sample of the tea, in about one phone screen.
- **Phone first:** the layout is built for a phone and widened for bigger screens (the stylesheet uses only `min-width` media queries). Signed in, the four places (This week, The tea, My season, Settings) are a tab bar along the bottom where a thumb reaches; on a wide screen they move into the header. The week links are one sideways-scrolling strip, "My picks" shows 20 at a time with Previous and Next, and the "Who wins?" question is the first thing on the games page.
- **Settings:** her name and email, a Sign out button, a way back to the primer (and to the welcome card if she hid it), and the link to the design system style guide.
- **One question at a time:** signed in, the games page asks "Who wins?" with two large team buttons. One tap saves the pick; confidence and a note can be added after. The schedule is pulled at sign-up, so the first question is waiting.
- **Games:** the NFL regular-season schedule by week, pulled from a schedule service or added by hand. Each game shows both teams' win-loss records and, once played, the final score. A count shows how many of the week's games you have picked.
- **Picks:** choose a winner for each game with a confidence level and a note. Change or remove a pick until kickoff; after that it is locked.
- **Record:** right, wrong and win percentage, worked out from the results on every page load and never stored. Team records are calculated the same way.
- **Filters:** by week and by result, kept in the URL (for example `/picks?week=14&result=right`).
- **Today's tea:** Claude rewrites the day's real headlines: what happened, what it means between the lines, and whether it touches one of your picks. Every item links to the original story. The tea only restates facts it was given: no invented streaks or momentum, no opinion on serious stories (they only explain a process or a term), and nothing that reads as advice on who to pick. A code check rejects those phrases even if the model slips.
- **Sign-in:** each user sees only her own games and picks.

### Added in v2

- **My stats (dashboard):** record, percent right, picks made and current streak; how picks turned out at each confidence level; a week-by-week table; the team picked most. Every number is counted from the picks on each page load. In the main navigation.
- **Search and sorting:** on My picks, search by team name, abbreviation or words from a note, and sort five ways. Search and sort live in the URL next to the filters (for example `/picks?q=bills&sort=sure`).
- **Activity history:** a dated log of every pick made, changed or removed, newest first, 25 to a page. Each line is written by the same database statement that changes the pick. Linked from My picks and My stats.
- **Today and the current week:** the games page shows today's date and which NFL week it is, worked out from the schedule.
- **Weekly recap (own idea):** for any week with results: your record, "Called it" (the pick to brag about), "So sure" (confident picks that lost), "The one you skipped", and one line to say on Monday with a copy button. All worked out from your picks; no AI writes it. Linked from Games, My picks and My stats.
- **Before you pick (own idea):** on the "Who wins?" card and the pick form, each game shows both teams' records, latest three results, home and road records and any earlier meeting, counted from the schedule. A button asks Claude for a short read on that one game, from those facts and any of today's headlines about either team. It is told to use nothing else and never to say who will win.
- **Story drawings:** each tea story carries a small original drawing for its kind (injury, roster move, coaching, on the field, money, talk). Serious stories get none. No photos of real players are used anywhere.
- **Whose team is on at your place? (own idea):** an optional question at sign-up, changeable any time on The tea page. Stories whose original headline names that team come first with a "Your team" badge, and her team's games are marked on the games page. The match reads the feed's own words (full name, nickname, or a city only one team plays in); nothing is guessed.
- **Share card (own idea):** a card with your week's record, your line and your best call, for the group chat. Reached from My season and from the recap. Opens the phone's share sheet where there is one, and always offers a copy button. Take a screenshot to send it as a picture; it is not a downloadable image file.
- **Kickoff reminder (own idea):** the games page counts down to the week's first kickoff and offers "Add it to my calendar", a calendar file (.ics) with an alert an hour before. It works with any calendar app and needs no email service. An email reminder would need a mail service account and a verified sending domain, and is not built.
- **Undo and the lock countdown (own idea):** a one-tap pick can be taken back with "Undo" for two minutes, as long as it is unchanged and the game has not kicked off. The undo is logged in the activity history as a removal. Every open game shows "Locks in 2 hours, 10 minutes", marked as urgent in the last three hours.
- **Football in 60 seconds (own idea):** four short steps for someone new to the game, at `/start`. A brand-new account sees a card pointing to it, with "Not now" (remembered on that device). The page stays one link away from the games page and needs no sign-in.
- **Small wins (own idea):** on My season, quiet milestones worked out from your picks: first right pick, three right in a row, a perfect week, "sure, and right", ten picks. A win you have not earned is not shown. Nothing is stored.
- **Three sections, by moment:** This week (decide), The tea (catch up), My season (look back: recap, picks, stats, history).
- **Clear outcomes:** every save, change and removal says whether it worked. Removing a pick or a game asks for confirmation first.

## Design principles: built for women without talking down

These are the rules the app holds itself to. Use them to explain design choices at share-outs.

1. **New to football, not new to thinking.** The app uses the real terms and explains each one where it appears. Explanations are closed by default, so nobody is told something she already knows.
2. **The gossip is about the game.** The tea has a columnist's voice about football. It never comments on anyone's looks, body, partner or family.
3. **Serious stories are told straight.** News about violence, abuse, arrests, deaths or serious injuries drops the jokes, keeps the exact status words (accused, charged, suspended, convicted) and is never turned into advice about a pick.
4. **Private by default.** Nothing she picks or writes is visible to anyone else.
5. **Her own judgment is the point.** Confidence levels and notes exist so she can see her own track record, instead of being told who to pick.
6. **Not pink by default.** The design system should be chosen on purpose and checked for contrast, not inferred from the audience.

## Design system

The design system is called **Pixie Collage**. `/design-system` is its style guide (linked from Settings, and reachable by that address without signing in): palette, contrast ratios, type scale, spacing, radius and shadow tokens, and every component in each state, in light and dark.

- **One tokens file:** `public/tokens.css` holds every color, font, size, space, radius and shadow, with a light and a dark value for every color.
- **One shared stylesheet:** `public/ui.css` holds the components and page layout. It contains no raw colors; it only reads variables from `tokens.css`.
- **Shared by both:** the app (`src/app/layout.tsx`) and the style guide load the same two files, so they cannot drift apart.
- **Light and dark:** the "Light / dark" button in the header sets the mode and remembers it on that device. With no choice made, the device setting decides.
- **Fonts:** two families, Fraunces for headlines and Geist for everything else, served from `public/fonts/`.
- **States:** empty lists, loading and errors each have a designed state (`.empty-state`, the `Loading` component, `error.tsx` and `not-found.tsx`).
- Photos by Dave Adamson and James Hoey on Unsplash, cropped and treated. Fonts are open-licensed (SIL Open Font License): Fraunces and Geist.

## Not built yet

| Later | What |
|---|---|
| v2 candidates | Playoff games through the Super Bowl (the one football event non-fans attend, so the best moment to win new users) |
| v2 candidates | CSV export of picks |
| Future version | Leagues: playing against friends, with shared standings. Invite-only, no public profiles, with block and mute from day one. |
| Future version | Player conduct information, from a sourced public record with links. Never written by AI from memory, and league discipline or court outcomes rather than arrests alone. |
| Long-term vision | A full fantasy football app that replaces the ESPN app: drafts, rosters, live scoring |

Known limits: the activity history covers picks, not edits to the schedule. Regular season only (weeks 1 to 18), no playoffs. Results arrive when you pull the schedule, not live. The tea is written fresh each time and is not saved.

## Run it

1. Install packages: `npm install`
2. Copy `.env.example` to `.env.local` and fill in:
   - `DATABASE_URL`: Neon dashboard > your project > Connect > pooled connection string
   - `SESSION_SECRET`: run `openssl rand -base64 32` and paste the result
   - `SPORTS_API_KEY`: free key from api-ninjas.com, for "Pull the schedule" (optional; you can add games by hand)
   - `ANTHROPIC_API_KEY`: from console.anthropic.com, for "Today's tea"
3. Create the tables: `npm run db:setup`
4. Start the app: `npm run dev`, then open http://localhost:3000

Run `npm run db:setup` again after pulling new code. It is safe to repeat and adds any new tables (v2 added `activity`; the team question added `users.favorite_team`).

### Locked out

The app has no "forgot password" page. `npm run db:set-password -- you@example.com` asks for a new password in your terminal, without showing it, and stores only its hash.

### Test data (50+ records)

- `npm run db:seed` builds a separate demo account with its own 72-game schedule, more than 50 picks and a matching history, and prints its sign-in details once. Running it again rebuilds that account.
- `npm run db:seed -- you@example.com` adds a made-up pick to every game on an existing account that has none.
- `npm run db:seed -- you@example.com --undo` removes the picks the script added to that account, and their history. Picks you made yourself are never touched.
- `npm run db:seed -- --undo` removes the demo account.

`.env.local` is ignored by git. Never commit it.

## Where things live

| Folder | What it holds |
|---|---|
| `src/data/` | Every database read and write, including the stats counts and the activity log. Pages never query the database directly. |
| `src/lib/schedule-feed.ts` | Pulls the schedule and results from API Ninjas |
| `src/lib/news.ts`, `src/lib/tea.ts` | Reads the news feed; asks Claude to write the tea (server only) |
| `src/lib/matchup.ts`, `src/lib/game-tea.ts` | The facts for one game; Claude's short read on it (server only) |
| `src/lib/recap.ts` | Works out the weekly recap from picks and results |
| `src/lib/terms.ts` | Plain-language explanations for each football term |
| `src/lib/milestones.ts`, `src/lib/undo.ts` | The rules for small wins; how long a pick can be undone |
| `src/app/start/` | The "Football in 60 seconds" primer and its "Not now" action |
| `src/app/settings/` | Settings page and the "show the welcome card again" action |
| `src/lib/session.ts`, `src/lib/auth.ts` | The sign-in cookie and the "who is signed in" check |
| `src/lib/time.ts` | Kickoff times: entered and shown in US Eastern, stored as exact moments |
| `src/app/` | Pages and form actions |
| `src/components/` | Shared pieces: header, form fields, term explainer, confirm-before-delete |
| `db/schema.sql` | Table definitions |
| `src/data/tools/` | Command-line tools that use the database: create the tables (`run-sql.mjs`), add test data (`seed.mjs`), set a password (`set-password.mjs`). They live in the data folder so all database code is in one place. |
| `public/tokens.css`, `public/ui.css` | The design tokens, and the shared components that read them |
| `TESTING.md` | The test cases for each v2 feature and their results |

## Outside services and their terms

- **API Ninjas** (schedule and results): the free plan is for non-commercial use and covers the current season.
- **ESPN RSS feed** (headlines): the app takes the headline and the feed's one-line summary, rewrites them, and links back. Check the feed's terms before any commercial use.
- **Claude API** (the tea): each "pour" is one paid API call.
