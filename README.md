# Sideline Tea

A weekly NFL pick'em game for people who did not grow up watching football. Pick the winner of each game, keep a record, and get the day's real NFL news rewritten in plain language with a gossip-column voice.

Working name. Change it in `src/lib/terms.ts`.

## Positioning

**Be in on it by Sunday.** Pick who wins. Get the football news in plain language. About a minute a day.

- **Sell what she gains:** a pick, an opinion, and one thing to say out loud on Sunday.
- **Never sell the gap:** it is not "football for girls who know nothing". Women are close to half of NFL fans; this is for the ones who are around football and have been sitting it out.
- **Proof points:** no betting or odds, no homework, private by default.
- **How to tell it is working:** a first pick in the first session, a return visit in week two, and (once sharing exists) shares per tea.

## Who it is for

**Fill this in with a real person.** Working assumption: a woman in her twenties or thirties who is around football socially (a partner, an office, a group chat, a Sunday watch party) and sits it out. She is smart and new to football, and wants to join the conversation without studying for it.

## What it does (MVP)

- **Front door:** signed-out visitors see the promise, the way in, three steps and a sample of the tea, in about one phone screen.
- **One question at a time:** signed in, the games page asks "Who wins?" with two large team buttons. One tap saves the pick; confidence and a note can be added after. The schedule is pulled at sign-up, so the first question is waiting.
- **Games:** the NFL regular-season schedule by week, pulled from a schedule service or added by hand. Each game shows both teams' win-loss records and, once played, the final score. A count shows how many of the week's games you have picked.
- **Picks:** choose a winner for each game with a confidence level and a note. Change or remove a pick until kickoff; after that it is locked.
- **Record:** right, wrong and win percentage, worked out from the results on every page load and never stored. Team records are calculated the same way.
- **Filters:** by week and by result, kept in the URL (for example `/picks?week=14&result=right`).
- **Today's tea:** Claude rewrites the day's real headlines: what happened, what it means between the lines, and whether it touches one of your picks. Every item links to the original story.
- **Sign-in:** each user sees only her own games and picks.

## Design principles: built for women without talking down

These are the rules the app holds itself to. Use them to explain design choices at share-outs.

1. **New to football, not new to thinking.** The app uses the real terms and explains each one where it appears. Explanations are closed by default, so nobody is told something she already knows.
2. **The gossip is about the game.** The tea has a columnist's voice about football. It never comments on anyone's looks, body, partner or family.
3. **Serious stories are told straight.** News about violence, abuse, arrests, deaths or serious injuries drops the jokes, keeps the exact status words (accused, charged, suspended, convicted) and is never turned into advice about a pick.
4. **Private by default.** Nothing she picks or writes is visible to anyone else.
5. **Her own judgment is the point.** Confidence levels and notes exist so she can see her own track record, instead of being told who to pick.
6. **Not pink by default.** The design system should be chosen on purpose and checked for contrast, not inferred from the audience.

## Design system

The design system is called **Pixie Collage**. `/design-system` is its style guide: palette, contrast ratios, type scale, spacing, radius and shadow tokens, and every component in each state, in light and dark.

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
| Next (v1) | Finish v1 checks on real data: every screen on a phone and a desktop, light and dark, with the keyboard only. |
| v2 candidates | Playoff games through the Super Bowl (the one football event non-fans attend, so the best moment to win new users) |
| v2 candidates | A share card for the group chat; asking "whose team is on at your place?" so the tea can lead with it |
| v2 candidates | A dashboard of her own record (for example how often "certain" picks are right), CSV export, search, activity history |
| Future version | Leagues: playing against friends, with shared standings. Invite-only, no public profiles, with block and mute from day one. |
| Future version | Player conduct information, from a sourced public record with links. Never written by AI from memory, and league discipline or court outcomes rather than arrests alone. |
| Long-term vision | A full fantasy football app that replaces the ESPN app: drafts, rosters, live scoring |

Known limits: regular season only (weeks 1 to 18), no playoffs. Results arrive when you pull the schedule, not live. The tea is written fresh each time and is not saved.

## Run it

1. Install packages: `npm install`
2. Copy `.env.example` to `.env.local` and fill in:
   - `DATABASE_URL`: Neon dashboard > your project > Connect > pooled connection string
   - `SESSION_SECRET`: run `openssl rand -base64 32` and paste the result
   - `SPORTS_API_KEY`: free key from api-ninjas.com, for "Pull the schedule" (optional; you can add games by hand)
   - `ANTHROPIC_API_KEY`: from console.anthropic.com, for "Today's tea"
3. Create the tables: `npm run db:setup`
4. Start the app: `npm run dev`, then open http://localhost:3000

If you ran `db:setup` on the earlier leagues version, `npm run db:drop-old` removes its three unused tables (and any leagues you entered).

`.env.local` is ignored by git. Never commit it.

## Where things live

| Folder | What it holds |
|---|---|
| `src/data/` | Every database read and write. Pages never query the database directly. |
| `src/lib/schedule-feed.ts` | Pulls the schedule and results from API Ninjas |
| `src/lib/news.ts`, `src/lib/tea.ts` | Reads the news feed; asks Claude to write the tea (server only) |
| `src/lib/terms.ts` | Plain-language explanations for each football term |
| `src/lib/session.ts`, `src/lib/auth.ts` | The sign-in cookie and the "who is signed in" check |
| `src/lib/time.ts` | Kickoff times: entered and shown in US Eastern, stored as exact moments |
| `src/app/` | Pages and form actions |
| `src/components/` | Shared pieces: header, form fields, term explainer, confirm-before-delete |
| `db/schema.sql` | Table definitions |

## Outside services and their terms

- **API Ninjas** (schedule and results): the free plan is for non-commercial use and covers the current season.
- **ESPN RSS feed** (headlines): the app takes the headline and the feed's one-line summary, rewrites them, and links back. Check the feed's terms before any commercial use.
- **Claude API** (the tea): each "pour" is one paid API call.
