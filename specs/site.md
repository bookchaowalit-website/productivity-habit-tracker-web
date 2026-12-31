# Requirements and acceptance criteria: productivity-habit-tracker-web

What this site must do, and how to see that it does. Taken on 2026-12-31 from `PRODUCT.md` and from the behaviour that the
code and tests already hold; it adds no new promise. A named test checks the main part of its criterion, not every word of it. What the site is, for whom and what it must not claim: `PRODUCT.md`.

## Acceptance criteria

### AC-01 First visit

- **Given / when:** A visitor opens `/` with nothing saved.
- **Then:** The page shows three starter habits and says they are saved in this browser only. The built page holds no date or streak; both appear in the browser from the visitor's own local date.
- **Checked by:**
  - `tests/home.test.tsx`: "renders the App shell, the starter habits and the local-only note"
  - `tests/home.test.tsx`: "renders nothing that depends on today on the server, so the static build cannot disagree with the visitor"

### AC-02 Tick today

- **Given / when:** The visitor ticks or unticks a habit for today.
- **Then:** The done count and streak update and the choice is still there after a reload. If another tab already saved the same choice, it is kept, not flipped back.
- **Checked by:**
  - `e2e/habits.e2e.ts`: "tick a habit today: progress moves, and it stays after reload"
  - `tests/home-interaction.test.tsx`: "ticking a habit updates the summary card, the streak and storage; ticking all shows All done"
  - `tests/home-interaction.test.tsx`: "a Today tick saves the state the person chose, even when another tab already ticked it"

### AC-03 Last 14 days and streaks

- **Given / when:** The visitor opens Last 14 days and taps a day.
- **Then:** Each habit shows 14 days ending today, with today marked. A tap checks or unchecks that day. A streak counts checked days in a row, up to 3,650; an unchecked today does not break it.
- **Checked by:**
  - `tests/home-interaction.test.tsx`: "shows 14 days per habit, marks today, and a tap on yesterday counts toward the streak"
  - `tests/habits.test.ts`: "keeps yesterday's streak while today is still open"
  - `tests/habits.test.ts`: "is broken by a missed day"

### AC-04 Past midnight

- **Given / when:** The page stays open past midnight and the visitor ticks a habit in the Today view.
- **Then:** The tick is saved on the new day, not on the day the page was drawn. Before the page has refreshed, a tap always ticks the new day, whether the box shows a tick or not; a tick another tab already saved for the new day is kept.
- **Checked by:**
  - `tests/home-interaction.test.tsx`: "a tap after midnight on a box ticked yesterday never unticks the new day another tab already saved"
  - `tests/home-interaction.test.tsx`: "a tap after midnight on an empty box never unticks the new day another tab already saved"
  - `tests/home-interaction.test.tsx`: "a tap after midnight on a box ticked yesterday ticks the new day (state comes from the new day, not the stale box)"
  - `e2e/habits.e2e.ts`: "a page left open past midnight records the new day"
  - `tests/home-interaction.test.tsx`: "a Today tick after midnight, before the screen refreshes, records the new day, not the day the page rendered"

### AC-05 Add and rename

- **Given / when:** The visitor adds or renames a habit.
- **Then:** A blank name or a name already in use (case and outer spaces ignored) is refused, with a reason for a repeated name. The fields take at most 60 characters. Renaming keeps the check-ins. Names over 60 characters saved by an older version are an exception (see `PRODUCT.md`).
- **Checked by:**
  - `tests/habits.test.ts`: "addHabit skips duplicates ignoring case and spaces, and caps the length"
  - `tests/habits.test.ts`: "renameHabit keeps check-ins and refuses blank, duplicate, unchanged or unknown"
  - `tests/home-interaction.test.tsx`: "refuses a duplicate name with a visible reason and caps the length"

### AC-06 Remove with Undo

- **Given / when:** The visitor removes one or more habits.
- **Then:** Undo shows for 6 seconds, waits while focus is in it, and brings back the habits with their check-ins in place. After the message closes the habit and its history are gone.
- **Checked by:**
  - `e2e/habits.e2e.ts`: "remove and Undo bring a habit back with its check-ins, in place"
  - `tests/home-interaction.test.tsx`: "removals inside the Undo window form one batch; Undo restores all, with their check-ins, in place"
  - `tests/home-interaction.test.tsx`: "Remove, then no Undo for 6 seconds, deletes the habit for good"
  - `tests/home-interaction.test.tsx`: "Escape dismisses; the toast waits while focused and closes six seconds after focus leaves; with the composer open focus goes to it"

### AC-07 Sample history

- **Given / when:** The visitor has no check-ins and asks to try sample history.
- **Then:** Sample days are added, never today. Clear sample removes the days the sample added; the visitor's own ticks stay, also on a sample day they unticked and ticked again. Undoing the removal of a habit after Clear sample brings back only its own check-ins.
- **Checked by:**
  - `tests/home-interaction.test.tsx`: "a sample day the visitor unticked and ticked again is theirs, so Clear sample keeps it"
  - `tests/home-interaction.test.tsx`: "Undo after Clear sample brings the habit back with its own check-ins only"
  - `e2e/habits.e2e.ts`: "sample history shows streaks and the 14-day grid, and Clear sample takes only it out"
  - `tests/habits.test.ts`: "adds the sample to lanes with no check-ins, never today, and clears only its own days"
  - `tests/habits.test.ts`: "leaves a list with real check-ins alone"

### AC-08 Damaged or full storage

- **Given / when:** The saved data is damaged, or the browser refuses to save.
- **Then:** Data that cannot be read gives the starter habits; entries without an id and a name, and date keys that are not a real day written as YYYY-MM-DD, are dropped. A change to habits or check-ins that cannot be saved shows a warning that can be dismissed; a failed save of the record of sample days does not.
- **Checked by:**
  - `e2e/habits.e2e.ts`: "damaged saved data falls back to the starter habits; full storage is said, not hidden"
  - `e2e/habits.e2e.ts`: "the save warning is on screen far down the history grid, and covers no control for good"
  - `tests/habits.test.ts`: "drops bad lanes and ignores bad check keys instead of crashing"

### AC-09 Keyboard only

- **Given / when:** A visitor uses only the keyboard.
- **Then:** They can tick, add and rename a habit; Escape cancels a rename and returns focus to Rename. Removing with the keyboard puts focus on Undo.
- **Checked by:**
  - `e2e/habits.e2e.ts`: "keyboard only: add, a repeated name is refused, rename keeps check-ins, Escape cancels"
  - `tests/home-interaction.test.tsx`: "keyboard removal focuses Undo; Undo restores in place and focuses New habit; removing all shows the empty state"

### AC-10 The API

- **Given / when:** A client posts JSON-RPC to `/api/mcp`.
- **Then:** It can get the starter habits and work out a streak from days that it sends. Those are its only two tools, so none reads a visitor's habits. An unknown tool or method, a date that is not a real day written as YYYY-MM-DD, or bad JSON gives a JSON-RPC error.
- **Checked by:**
  - `tests/mcp.test.ts`: "echoes the JSON-RPC request id and lists the real tools"
  - `tests/mcp.test.ts`: "get_starter_lanes returns the three starter lanes"
  - `tests/mcp.test.ts`: "streak applies the page's rule (an open today does not break it)"
  - `tests/mcp.test.ts`: "rejects an unknown tool, an unknown method and malformed JSON"
  - `tests/mcp.test.ts`: "streak rejects bad dates"

### AC-11 Unknown address and framing

- **Given / when:** A visitor opens an address that does not exist, or another site tries to frame the app.
- **Then:** The address answers 404 with "Page not found". The headers allow framing only by the app itself and bookchaowalit.com sites, and turn off content type guessing.
- **Checked by:**
  - `e2e/habits.e2e.ts`: "the MCP endpoint answers and rejects a bad call; headers and a real 404 page"

### AC-12 Error reports

- **Given / when:** The browser or the server throws an error.
- **Then:** With `NEXT_PUBLIC_SENTRY_DSN` unset, Sentry is off. When it is set: User, request data, breadcrumbs and extra context are removed from each error, and query strings of addresses in its text are cut. Free text is not searched for personal data. The SDK's own session and delivery reports do not pass this filter.
- **Checked by:**
  - `tests/sentry.test.ts`: "Sentry stays disabled when no DSN is configured"
  - `tests/sentry.test.ts`: "scrubEvent drops request data, user, breadcrumbs and extra context"
  - `tests/sentry.test.ts`: "drops the request path that captureRequestError adds and strips query strings"
  - `tests/sentry.test.ts`: "strips query strings from URLs in the exception message, frames and debug images"

## Done when

1. `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` pass, and so does CI on the pull request.
2. Every criterion above still holds. A change of behaviour changes its criterion and its test in the same pull request.
3. After the merge the live address in `PRODUCT.md` answers 200 and shows the change.
