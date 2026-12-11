# Test results for v2

These cases were run on 10 December 2026 with an automated browser (Playwright driving Chrome) against a local copy of the app and a local Postgres database, signed in as the seeded demo account (53 picks). Claude and the news feed were stand-ins that return fixed text, so these cases check what the app sends and shows, not what Claude writes. They have not been repeated on the live site.

"Counted" and "manual count" mean the number on the page was compared with a separate count made directly in the database.

## Dashboard

| # | Case | Result |
|---|---|---|
| 1 | Record tile matches a manual count of right, wrong and tied picks | Pass |
| 2 | 'Picked right' percentage matches right / (right + wrong) | Pass |
| 3 | 'Picks made' matches the number of picks in the database | Pass |
| 4 | Every row of the confidence table matches a manual count for that level | Pass |
| 5 | Every row of the week table matches a manual count, and the weeks add up to the total | Pass |
| 6 | Most-picked team and home/away counts match manual counts | Pass |
| 7 | Current streak matches a count back from the latest result | Pass |
| 8 | Numbers use live data: 'Picks made' goes up by one after a new pick | Pass |
| 9 | Reached from the main navigation (My season, then My stats) with the keyboard alone | Pass |
| 10 | A new account with no picks sees an empty state, not zeros | Pass |

## Search and sorting

| # | Case | Result |
|---|---|---|
| 1 | With no search, a page shows 20 picks and the pages together list every pick once | Pass |
| 2 | The list says where she is: 'Page 1 of 3' and 'Showing 1–20 of N picks' | Pass |
| 3 | The last page has no 'Next' link, and a page number past the end shows the last page instead of an error | Pass |
| 4 | A page number that is nonsense ('abc', '-1', '0') shows page 1 | Pass |
| 5 | Page links keep the search, filter and sort ('sort=sure' stays when she goes back) | Pass |
| 6 | Search 'bills' returns exactly the picks in Bills games | Pass |
| 7 | Search ignores upper and lower case ('BiLLs' gives the same list) | Pass |
| 8 | Search matches a team abbreviation ('KC') | Pass |
| 9 | Search matches words from a note | Pass |
| 10 | A search with no matches shows an empty state with a way back | Pass |
| 11 | The characters % and _ are searched for literally, not as wildcards | Pass |
| 12 | A script tag typed into search is shown as plain text and does nothing | Pass |
| 13 | Sort 'most sure first' runs 5 down to 1; 'least sure first' runs 1 up to 5 | Pass |
| 14 | Sort 'oldest first' matches the games in kickoff order | Pass |
| 15 | Sort 'team I picked, A to Z' is in alphabetical order | Pass |
| 16 | Search, filter and sort combine, and the URL reloads to the same list | Pass |
| 17 | A made-up sort value in the URL falls back to the default order | Pass |
| 18 | Works with the keyboard alone: type in the search box and press Enter | Pass |
| 19 | Every control in the search form has a label | Pass |
| 20 | One user's search never returns another user's picks | Pass |

## Activity history

| # | Case | Result |
|---|---|---|
| 1 | Making a pick adds a 'Made' entry at the top with the matchup and the time | Pass |
| 2 | Changing a pick adds a 'Changed' entry that says what it was before and after | Pass |
| 3 | Removing a pick adds a 'Removed' entry, kept after the pick is gone, with no dead link | Pass |
| 4 | Entries are newest first, and every entry carries a time | Pass |
| 5 | A change that is refused (the game is locked) adds no entry | Pass |
| 6 | History is split into pages of 25: page 3 holds the remainder, and the pages add up | Pass |
| 7 | A page number that is too high, or not a number, still shows a real page | Pass |
| 8 | Reached from My picks and paged with the keyboard alone | Pass |
| 9 | A new account sees an empty history and none of another user's entries | Pass |

## Weekly recap (own idea)

| # | Case | Result |
|---|---|---|
| 1 | Opens on the latest week that has a result for one of her picks | Pass |
| 2 | The record for every one of the 13 recap weeks matches a manual count | Pass |
| 3 | 'So sure' lists exactly the wrong picks made with confidence 4 or 5, in every week | Pass |
| 4 | 'Called it' is always a pick she got right, and says 'better record' only when the records back it up | Pass |
| 5 | 'The one you skipped' is always a finished game with no pick, and the skipped count is right | Pass |
| 6 | The Monday line carries that week's real record, in every week | Pass |
| 7 | A week that does not exist, has no results yet, or is not a number falls back to the latest recap | Pass |
| 8 | 'Copy this line' works with the keyboard, says it copied, and the clipboard holds the line | Pass |
| 9 | Reached from the Games page with the keyboard alone | Pass |
| 10 | A new account sees "No recap yet" and none of another user's weeks | Pass |

## Before you pick: facts and the tea on one game (own idea)

| # | Case | Result |
|---|---|---|
| 1 | Each team's record on the briefing matches a manual count (4 games checked) | Pass |
| 2 | The latest three results per team match the schedule: outcome, score and opponent | Pass |
| 3 | A winning or losing streak is mentioned exactly when there is one of two or more | Pass |
| 4 | The home and road records in the notes match a manual count | Pass |
| 5 | An earlier meeting is mentioned exactly when the two teams have already played | Pass |
| 6 | 'Get the tea on this game' works with the keyboard and shows the read | Pass |
| 7 | Claude is sent only this game's facts, and is told never to name a winner or mention betting | Pass |
| 8 | With no headline about either team, no 'In the news' line is shown, whatever the reply says | Pass |
| 9 | With a headline about one of the teams, the news line appears with a link to the source | Pass |
| 10 | Claude is asked not to think first, so a short reply is not cut off before it starts | Pass |
| 11 | If the model refuses that setting, the request is sent again with room to think, and still works | Pass |
| 12 | If the news feed is down, the tea is still written from the facts | Pass |
| 13 | The briefing sits on the 'Who wins?' card when there is a game left to pick | Pass |

## Whose team is on at your place? (own idea)

| # | Case | Result |
|---|---|---|
| 1 | The tea page asks 'Whose team is on at your place?' with all 32 teams plus 'No team yet' | Pass |
| 2 | Saving a team says so and stores it for this account only | Pass |
| 3 | With the Bears chosen, the Bears story comes first and carries a 'Your team' badge | Pass |
| 4 | A team no story is about gets no badge, and the stories stay in the feed's order (no false matches on 'New York') | Pass |
| 5 | A team that is not one of the 32 is rejected with a clear message and nothing is saved | Pass |
| 6 | This week's games mark the ones her team is in, and only those | Pass |
| 7 | Choosing 'No team yet' clears it | Pass |
| 8 | The team chosen at sign-up is saved, and it is not another user's team | Pass |

## Share card (own idea)

| # | Case | Result |
|---|---|---|
| 1 | Reached from My season with the keyboard alone | Pass |
| 2 | The card's record matches a manual count of that week's picks | Pass |
| 3 | The line on the card is the same line as on the recap page | Pass |
| 4 | The week lives in the URL: another week shows its own record | Pass |
| 5 | A week that does not exist or is not a number falls back to the latest card | Pass |
| 6 | Reached from the recap page with the keyboard alone, on the same week | Pass |
| 7 | 'Copy this line' copies the line plus the app's name | Pass |
| 8 | Without a share sheet in the browser there is no dead 'Share' button | Pass |
| 9 | With a share sheet, the button hands it the line and says it worked | Pass |
| 10 | No sideways scrolling at 390px, and the card fits the screen | Pass |
| 11 | A new account sees 'No card yet' and none of another user's weeks | Pass |

## Kickoff reminder as a calendar file (own idea)

| # | Case | Result |
|---|---|---|
| 1 | The games page counts down to the week's first kickoff, matching the time in the database | Pass |
| 2 | 'Add it to my calendar' downloads a .ics file with the week in its name, with the keyboard alone | Pass |
| 3 | The file is a calendar file: right type, CRLF lines, and an alert an hour before | Pass |
| 4 | A calendar library reads the file, and the start time is the week's first kickoff to the second | Pass |
| 5 | Signed out gets 401, a bad week 400, and a week with no kickoff still to come 404 with a plain message | Pass |
| 6 | The event id is stable for the user and week, so adding it twice updates one event | Pass |
| 7 | A week with no kickoff left shows no reminder line | Pass |

## Tea accuracy (no invented streaks, no opinion on serious stories, no advice)

| # | Case | Result |
|---|---|---|
| 1 | Game tea: the rules forbid streaks, momentum and 'coming off', and say which result is the latest | Pass |
| 2 | Game tea: each team's results are sent one per line, labelled from 'Most recent game', never more than three | Pass |
| 3 | Game tea: a reply that says 'streak' or 'coming off' is sent back once, and the corrected reply is the one shown | Pass |
| 4 | Game tea: if the reply still breaks the rules after one retry, nothing wrong is shown, only a plain message | Pass |
| 5 | Serious story: an explanation that carries opinion ('a notable choice', 'presenting it as growth') is not shown | Pass |
| 6 | Serious story: a plain explanation of a term or process is still shown | Pass |
| 7 | Tea prompt: 'betweenTheLines' for serious stories may only explain a process or a term, with no opinion or guessing | Pass |
| 8 | 'For your pick': a line that reads as advice ('belong in your pick', 'go with them') is dropped, and a plain one stays | Pass |
| 9 | Tea prompt: 'For your pick' must state what the news changes, never say a team belongs in a pick or tell her what to pick | Pass |

## Undo after a pick, and the lock countdown (own idea)

| # | Case | Result |
|---|---|---|
| 1 | A signed-in account with picks does not see the first-run primer card | Pass |
| 2 | The question card says how long until the pick locks, and it matches the kickoff in the database | Pass |
| 3 | Every open game card shows 'Locks in', and no finished or kicked-off card does | Pass |
| 4 | A past week shows no lock countdown at all | Pass |
| 5 | In the last three hours the countdown is marked as urgent; a day or more away it is not | Pass |
| 6 | A one-tap pick saves, confirms the team, and offers Undo | Pass |
| 7 | Undo works with the keyboard alone: the pick is gone, the game is open again, and a clear message says so | Pass |
| 8 | The undo is written to the activity history as a removal, with a time | Pass |
| 9 | After the two-minute window, Undo is refused with a plain explanation, and the pick stays | Pass |
| 10 | Opening the confirmation again after the window shows no Undo button | Pass |
| 11 | A pick that was changed after it was made cannot be undone this way | Pass |
| 12 | Once the game has kicked off, Undo is refused and the pick is untouched | Pass |
| 13 | Another account cannot undo your pick, even with a copy of your undo button | Pass |

## First-run primer: Football in 60 seconds (own idea)

| # | Case | Result |
|---|---|---|
| 1 | A brand-new account sees the 'New to football?' card, with a link to the primer and a 'Not now' button | Pass |
| 2 | The primer opens from the card with the keyboard: four numbered steps, using the same wording as the in-place explanations | Pass |
| 3 | 'Not now' hides the card, and it stays hidden after a reload | Pass |
| 4 | The primer is still one link away after it is dismissed, from the games page | Pass |
| 5 | The primer can be read without signing in (it holds no one's data) | Pass |
| 6 | The primer fits a phone: no sideways scrolling at 390px | Pass |

## Small wins on My season (own idea)

| # | Case | Result |
|---|---|---|
| 1 | The small wins on My season are exactly the ones a manual count of the picks earns, in order | Pass |
| 2 | Each small win's detail (team, week, counts) matches the manual count | Pass |
| 3 | A win she has not earned is never shown: no locked or greyed-out placeholders | Pass |
| 4 | A tie neither extends nor breaks a run of right picks | Pass |
| 5 | A wrong pick breaks the run | Pass |
| 6 | A perfect week needs at least three picks, all decided, none wrong | Pass |
| 7 | 'Ten picks made' appears at ten and not at nine | Pass |
| 8 | Picks are taken in kickoff order, not the order they arrive in, and 'Sure, and right' needs confidence 5 | Pass |
| 9 | A new account with only pending picks sees the 'Small wins' empty state, and none of another account's wins | Pass |

## Settings, and the phone-first layout (tab bar, week strip, picks pages)

| # | Case | Result |
|---|---|---|
| 1 | Settings shows her name and email, and has the Sign out button | Pass |
| 2 | The design system is linked once, from Settings, and not from the header or a footer | Pass |
| 3 | The style guide itself is still there at /design-system | Pass |
| 4 | Settings needs a sign-in: signed out, it goes to the sign-in page | Pass |
| 5 | Hiding the welcome card is reversible: Settings offers it back only after it was hidden, and bringing it back clears the choice | Pass |
| 6 | The stylesheet is written phone first: no max-width media queries, only min-width ones | Pass |
| 7 | The 'Whose team is on at your place?' card is as wide as the page's other cards, not a narrow column | Pass |
| 8 | On a wide screen the sections sit in the header, with Settings pushed to the right | Pass |
| 9 | On a phone the sections are a tab bar fixed to the bottom of the screen | Pass |
| 10 | Every tab is at least 44px tall and about a quarter of the width, so a thumb can hit it | Pass |
| 11 | The top bar on a phone is one slim row (name and light/dark), not two | Pass |
| 12 | The last line of the page is not hidden behind the tab bar | Pass |
| 13 | No page scrolls sideways at 390px wide | Pass |
| 14 | The 18 weeks are one strip that scrolls sideways, and it opens with the week being shown in view | Pass |
| 15 | On the games page the 'Who wins?' question comes before the recap and the week strip, and starts on the first screen | Pass |
| 16 | The three '?' explainers sit below the games, not between the title and the question | Pass |
| 17 | The picks list is a screen-friendly length on a phone (20 picks a page, under 7,000px tall) | Pass |

## Navigation by moment

| # | Case | Result |
|---|---|---|
| 1 | The main navigation is a tab bar with four places: This week, The tea, My season, Settings | Pass |
| 2 | 'My season' stays marked on picks, stats, recap and history | Pass |
| 3 | My season shows the same record and pick count as a manual count | Pass |
| 4 | My season links to the recap, the share card, all picks, stats and history | Pass |
| 5 | This week leads with the latest recap once one is ready | Pass |
| 6 | The photo credit is no longer in the footer of every page | Pass |

## Messages

| # | Case | Result |
|---|---|---|
| 1 | Saving a pick shows 'Pick saved.' | Pass |
| 2 | Changing a pick shows 'Pick updated.' | Pass |
| 3 | Removing a pick shows 'Pick removed.' | Pass |
| 4 | Adding a game shows 'Game added.' | Pass |
| 5 | Removing a game shows 'Game removed' | Pass |

## Confirmations

| # | Case | Result |
|---|---|---|
| 1 | Removing a pick asks for confirmation first (nothing is removed by the first press) | Pass |
| 2 | Removing a game asks for confirmation first | Pass |

## Loading and error states, forced

| # | Case | Result |
|---|---|---|
| 1 | /picks: while the data is slow, a loading message and placeholders show, then the real content replaces them | Pass |
| 2 | /stats: while the data is slow, a loading message and placeholders show, then the real content replaces them | Pass |
| 3 | /history: while the data is slow, a loading message and placeholders show, then the real content replaces them | Pass |
| 4 | /season: while the data is slow, a loading message and placeholders show, then the real content replaces them | Pass |
| 5 | /games: while the data is slow, a loading message and placeholders show, then the real content replaces them | Pass |
| 6 | If the database fails, the page shows a plain error state with a way to try again, and no technical detail | Pass |
| 7 | 'Try again' recovers once the problem is fixed | Pass |
| 8 | An id that cannot exist shows the not-found page, not the error page | Pass |

## Every field has a label

| # | Case | Result |
|---|---|---|
| 1 | Every field on the pick form, the game forms, the schedule page, search and the tea page has a label | Pass |

## Size (50+ records)

| # | Case | Result |
|---|---|---|
| 1 | With 53 picks each feature page loads in under a second | Pass |
| 2 | No sideways scrolling at 390px wide with 53 picks | Pass |
| 3 | No sideways scrolling at 1100px wide with 53 picks | Pass |

## Trying to break it: bad and unexpected input

| # | Case | Result |
|---|---|---|
| 1 | A null character in the search box does not crash the page | Pass |
| 2 | A 281-character note is refused with a message that says how long it is, and nothing is saved | Pass |
| 3 | A confidence of 9, forced into the form, is refused and the saved value stays | Pass |
| 4 | A search for SQL ('; DROP TABLE picks;--) is plain text: no matches, and the table is intact | Pass |
| 5 | Nonsense in the address (words for numbers, huge numbers, negatives, 400 emoji) never produces an error page | Pass |
| 6 | An id that cannot exist (letters, 20 digits, zero, negative) shows the plain not-found page, never an error page | Pass |
| 7 | A game that has kicked off cannot be picked: no form, and the page says why | Pass |
| 8 | Submitting the same one-tap pick twice (a double tap or a stale page) makes one pick, with no error page | Pass |

## Seed data

| # | Case | Result |
|---|---|---|
| 1 | seed script created 50+ records | Pass |

## Browser console

| # | Case | Result |
|---|---|---|
| 1 | No errors in the browser console during the v2 run | Pass |

## Totals

- v2 cases: 177 of 177 passed.
- Unused code scan (knip 6.55): no unused files, exports or dependencies. It was checked to detect an unused file when one is planted.
- Page sweep (axe-core, WCAG 2.1 A and AA plus best practices): the main pages, the edit pages, the primer and the 404 page, each in light and dark at 390px and 1100px. After fixes: no contrast, label, heading, landmark or definition-list findings, no sideways scrolling, and no console errors (the only console line is the 404 page's own 404, on purpose).
- v1 still works: the 66 earlier end-to-end checks (sign-up, picks, games, filters, schedule pull, tea, data isolation) were rerun after v2 and all pass.
- The reader for Claude's tea reply was checked separately with 7 cases (clean, wrapped in code fences, cut off part-way, not JSON, one bad item): all pass.

## Found and fixed while testing

- **Null character in search crashed the page.** Typing or pasting a null character into the search box (`/picks?q=%00`) caused a database error and the error page. Search text and form text now have control characters removed before they reach the database. Covered by the "Bad input" case above.
- **The live schedule service returned nothing without a season.** Found on the first real pull; the request now names the current season.
- **The tea failed on the live site ("came back garbled").** The current Claude model thinks before it answers, and that thinking counts against the reply's length limit, so the reply was cut off before it started. Thinking is now switched off for these short jobs, with a fallback if a model refuses that; the limit is higher; and a reply that is cut off still shows every item that finished.
- **The recap said "never looked back" about a pick made as a coin flip.** The wording now follows the confidence she gave at the time.
- **"1 losses."** Team records now say "1 win" and "1 loss".

## Not covered

- The live site on Vercel.
- What Claude actually writes for the tea, on one game or in the daily stories. The new tea rules and the phrase checks (streaks, "coming off", advice, opinion on serious stories) are tested against fixed replies, so they show the rules are sent and the checks work. Whether the real model follows them has to be checked on the live site.
- A real phone (only phone-sized browser windows).
- Screen readers (labels and roles are checked, but nothing was listened to).
- The set-password script's hidden typing in a real terminal (tested with piped input only).
- The share sheet on a real phone (tested with a stand-in that records what it is given). The share card is a screen to screenshot, not an image file.
- The calendar file in a real calendar app (it was read by a calendar library and its start time checked against the database to the second). An email reminder is not built.
- An address for a game or pick that does not exist shows the plain not-found page, but the page's HTTP status is 200, not 404 (the page streams in, so the status is sent before the lookup finishes). People see the right page; a search engine or a link checker would not know it is missing.
- The first-run primer is dismissed with a cookie, so it comes back on a new phone or a cleared browser until she makes a pick. The Undo button is shown only after a one-tap pick, and the server refuses an undo after 2 minutes, after the game locks, or once the pick has been changed.
- Small wins are counted from the picks that have results. They understate on purpose (a tie is never a win, and nothing is shown for a pick without a result).
