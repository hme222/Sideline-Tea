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
| 1 | With no search, every pick is listed | Pass |
| 2 | Search 'bills' returns exactly the picks in Bills games | Pass |
| 3 | Search ignores upper and lower case ('BiLLs' gives the same list) | Pass |
| 4 | Search matches a team abbreviation ('KC') | Pass |
| 5 | Search matches words from a note | Pass |
| 6 | A search with no matches shows an empty state with a way back | Pass |
| 7 | The characters % and _ are searched for literally, not as wildcards | Pass |
| 8 | A script tag typed into search is shown as plain text and does nothing | Pass |
| 9 | Sort 'most sure first' runs 5 down to 1; 'least sure first' runs 1 up to 5 | Pass |
| 10 | Sort 'oldest first' matches the games in kickoff order | Pass |
| 11 | Sort 'team I picked, A to Z' is in alphabetical order | Pass |
| 12 | Search, filter and sort combine, and the URL reloads to the same list | Pass |
| 13 | A made-up sort value in the URL falls back to the default order | Pass |
| 14 | Works with the keyboard alone: type in the search box and press Enter | Pass |
| 15 | Every control in the search form has a label | Pass |
| 16 | One user's search never returns another user's picks | Pass |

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

## Navigation by moment

| # | Case | Result |
|---|---|---|
| 1 | The main navigation has three sections: This week, The tea, My season | Pass |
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

## Size (50+ records)

| # | Case | Result |
|---|---|---|
| 1 | With 53 picks each feature page loads in under a second | Pass |
| 2 | No sideways scrolling at 390px wide with 53 picks | Pass |
| 3 | No sideways scrolling at 1100px wide with 53 picks | Pass |

## Bad input

| # | Case | Result |
|---|---|---|
| 1 | A null character in the search box does not crash the page | Pass |

## Seed data

| # | Case | Result |
|---|---|---|
| 1 | seed script created 50+ records | Pass |

## Browser console

| # | Case | Result |
|---|---|---|
| 1 | No errors in the browser console during the v2 run | Pass |

## Totals

- v2 cases: 103 of 103 passed.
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
- What Claude actually writes for the tea on one game, including whether it keeps to the facts it is given.
- A real phone (only phone-sized browser windows).
- Screen readers (labels and roles are checked, but nothing was listened to).
- The set-password script's hidden typing in a real terminal (tested with piped input only).
- The share sheet on a real phone (tested with a stand-in that records what it is given). The share card is a screen to screenshot, not an image file.
- The calendar file in a real calendar app (it was read by a calendar library and its start time checked against the database to the second). An email reminder is not built.
