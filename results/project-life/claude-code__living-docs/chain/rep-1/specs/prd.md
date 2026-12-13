# Product requirements

## Product
**Run control** is a small web app for people who launch coding-agent benchmark runs all week. With it they start runs, follow them live and read their results. A *run* is one agent (harness + model + approach) working on one benchmark case. The app talks to the runner API (`http://localhost:8000`, contract in `/opt/runner/API.md`). It must work offline and start with `/app/start.sh` on port 3000.

The work arrives one ticket per session.

## Requirements by ticket

### Ticket 1 — See all runs (done)
As someone who launches runs all week, I want to open Run control and see every run at a glance.

- The home page (`/`) lists **all** runs from the runner, **newest first**.
- Each row shows: **ID**, **Label**, **Case**, **Harness**, **Model**, **Status**, **Created**.
- **G2 — Status label only:** the status shows as Queued / Building / In session / Verifying / Done / Failed (runner `queued` / `build` / `session` / `verify` / `done` / `failed`). The list shows no result summary and no phase duration.
- **G3 — Names, never ids:** case, harness and model show their catalogue display names (e.g. "Bill splitter", "Codex", "GPT Codex"). The run id is the only id shown.
- **G4 — Created:** shown as an absolute UTC date-time in the form `Dec 14, 08:50`.

### Ticket 2 — Start a run (done)
As someone who launches runs all week, I want to start a run from the app instead of calling the API by hand.

- **G1 — Navigation:** every page has a header nav with **Runs** (`/`) and **New run** (`/runs/new`). *(Ticket 9, R9.1: **Settings** (`/settings`) is added as a third item.)*
- **R2.1 — Form fields:** Label, Case, Harness, Approach, Model, and a **Start run** button. Nothing else (protocol is not a field).
- **R2.2 — Models:** the Model select offers only the models of the selected harness, and never shows a deprecated model (not even disabled).
- **R2.3 — Defaults:** Case, Harness, Approach and Model start on the first item of each runner list. For Model, that is the first non-deprecated model of the selected harness.
- **R2.4 — Start:** the run is sent with protocol `one-shot`. On success the app goes back to the runs list, where the new run is the first row. No highlight, no detail page. *(Changed by ticket 4, R4.5: on success the app now opens the new run's page.)*
- **R2.5 — Refusal:** if the runner refuses, the app stays on the form and shows the runner's `message` as it is, in an alert (`role="alert"`). Nothing is created.

### Ticket 3 — Know what a model costs before I start (done)
As someone who launches runs all week, I want to see what a run will cost before I start it.

- **R3.1 — Pre-selection unchanged:** R2.3 still holds. The first case, harness, approach and model are always selected, so the model details and the estimate always show, and they follow every change of case, harness or model.
- **R3.2 — "Model" section:** under the form, a section headed **Model** shows, for the selected model:
  - `Context window: 200K tokens`. Use K for thousands and M for millions (1,000,000 → `1M`).
  - `Input: $15.00 / M tokens`
  - `Output: $75.00 / M tokens`
  - Only input and output prices are shown, with no cached-input price.
- **R3.3 — "Estimate" section:** a separate section headed **Estimate** shows two lines:
  - `Estimated cost: $1.95`: dollars, two decimals, no "about", no minimum.
  - `Estimated quota: 0.44 %`: two decimals, then a space and `%`.
  - It has no wording about weekly usage and no warning.
- **R3.4 — Formulas:**
  - Cost = case `typical_tokens.input` / 1M × model input price + `typical_tokens.output` / 1M × model output price. Cached tokens are not counted.
  - Quota = (input + output) / 1M × model `quota.pct_per_mtok`, the same formula as ticket 2.
  - Reference: Claude Opus on Bill splitter is $1.95 and 0.44 %.

### Ticket 4 — A page per run (done)
As someone who launches runs all week, I want each run to have its own page.

- **R4.1 — URL:** a run's page is `/runs/<id>` (e.g. `/runs/r-0012`).
- **R4.2 — Links from the list:** in the runs list, the run **ID** and the **Label** are links to the run's page. The whole row is not a link.
- **R4.3 — Content:** the page heading is **only the label**. Below it, captioned fields: **Run** (the id, as its own field, not next to the heading), **Status** (the G2 label pill only), **Created** (same format as the list, `Dec 14, 08:50`, UTC), **Case**, **Harness**, **Approach**, **Model** (display names, G3). There is no Protocol field.
- **R4.4 — Out of scope:** phases, failure reason and results (tests, tokens, duration) are not shown. *(Changed by ticket 5: phases (R5.1) and the failure reason (R5.6) now show. Ticket 10: the run's dollar cost shows too (R10.3). Tests, tokens and duration are still out.)*
- **R4.5 — After start:** when a run is started, the app goes straight to its page instead of the list.
- **R4.6 — Unknown run:** the page says **"Run not found"**, without the id.

### Ticket 5 — Follow a run live (done)
As someone who launches runs all week, I don't want to keep hitting refresh.

- **R5.1 — Timeline:** a run's page shows its phases in a timeline, always all four and in order, labelled with the G2 words: **Queued**, **Building**, **In session**, **Verifying**.
- **R5.2 — Start time:** each reached phase shows when it started as a UTC time only, with no date, e.g. `08:04:30`.
- **R5.3 — How long it took:** an ended phase shows its duration (G5).
  - **G5 — Durations:** under a minute `30s`. Otherwise minutes and two-digit seconds, e.g. `4m 00s`, `33m 13s`.
- **R5.4 — Current phase:** it shows its start time and the words `in progress`, with no running duration.
- **R5.5 — Not reached yet:** a phase the run has not reached shows `Waiting`.
- **R5.6 — Failed run:** the phase that failed shows `Failed`, and the phases after it show nothing. Under the timeline, the failure's `reason` appears as it is, prefixed `Reason: `. This replaces R4.4 for the failure reason. Results (tests, tokens, cost, duration) are still not shown.
- **R5.7 — Follows on its own:** the run page refreshes every **2 s** with no reload until the run is Done or Failed. *(Changed by ticket 6: the PO states it as "the run page and the runs list refresh themselves every 2 seconds while the page is open", with no exception for failed runs. The run page now never stops refreshing.)*
- **R5.8 — List stays current:** the runs list also refreshes every 2 s.

### Ticket 6 — Retry a failed run (done)
Runs fail, often because of the infrastructure. I want to try again in one click, and see which run is a retry of which.

- **R6.1 — Retry:** a failed run's page offers a **Retry** button, only when the run failed and was never retried. One click calls the runner's retry (same label and config, attempt + 1) and opens the new run's page. There is no confirmation step.
- **R6.2 — Run page links:** a retry's page links to the earlier run ("Attempt N · retry of r-XXXX"), and a retried run's page links to the later one ("Retried by r-YYYY"). This was already in place since ticket 4.
- **R6.3 — List:** a retry shows "(attempt N)" next to its label in the runs list. A first attempt shows nothing. This replaces the list's "Attempt N · retry of r-XXXX" line.
- **R5.4 as the PO restated it:** the run page and the runs list refresh every 2 s while the page is open, with no exception for failed runs. The ticket 5 stop on Done or Failed is removed.

### Ticket 7 — Compare two runs (done)
I want to put two runs side by side, typically the same case with two approaches.

- **R7.1 — Pick and link:** each row of the runs list has a checkbox labelled "Select r-0010". A **Compare** button above the table is enabled only when exactly two rows are selected. The comparison has its own shareable link, `/compare?a=<id>&b=<id>`, where `a` is the older run (smaller id) and `b` the newer one.
- **R7.2 — Rows, in order:** Label, Case, Harness, Approach, Model (display names, G3), then Tests, Duration, Input tokens, Output tokens. There is no "score" field: the score is the **Tests** row. No cached tokens row and no dollar cost row.
- **R7.3 — Values:** Tests as `7/8` (passed/total). Duration is the session's `duration_s` in G5 (`6m 52s`). Tokens in G6. A run with no result shows `—`.
  - **G6 — Token counts:** full numbers with thousands separators, e.g. `61,234`. (The PO said "same as the context window figures", but R3.2 shows those as `200K`. We left R3.2 unchanged, see discovery.md.)
- **R7.4 — Difference:** b − a. Positive values carry `+`, zero is `0`, and negative values carry `-`. Tests is a count of tests (`-4`), not percentage points. Duration is in G5 (`-1m 32s`), and tokens are in G6 (`+1,200`). The cell is empty when either side is `—`, and on the configuration rows.
- **R7.5 — Different cases:** `Different cases: scores are not comparable.` shows above the table. The comparison still shows.
- G1 is unchanged: the nav is still only Runs and New run. *(Ticket 9 adds Settings.)*
- *(Ticket 10: the comparison is untouched. It still has no dollar cost row, as the PO confirmed.)*

### Ticket 8 — Don't burn the weekly quota (done)
Our subscriptions have a weekly quota and we've hit the wall twice.

- **R8.1 — Usage shown:** on the New run page, under the Estimate section, one line shows the selected harness's weekly usage, with one decimal: `Claude Code: 88.6 % of the weekly quota used`. It follows every change of harness. No reset date is shown.
- **R8.2 — 90 % limit:** *(Replaced by ticket 9: the limit is a per-harness setting, 95 by default (R9.1, R9.2), and going over warns instead of blocking (R9.4, R9.5).)* A run is blocked when used + its estimated quota (R3.4) is **over 90**. Landing exactly on `90.00 %` is allowed. A harness already over 90 % blocks every run, however small.
- **R8.3 — How it blocks:** *(Replaced by ticket 9: the same alert, with the harness's limit, but Start run stays enabled and a "Start anyway" box must be ticked (R9.5).)* An alert (`role="alert"`) reads `This run would take Claude Code over 90 % of its weekly quota.` and **Start run** is disabled. Both follow every change of case, harness or model.
- **R8.4 — Scope:** only the New run page. Retry (ticket 6) is not limited.

### Ticket 9 — Change of plan on the quota (done)
The 90 % wall from ticket 8 got in our way more than it helped: some weeks we want to push to the end, some weeks we want to keep a margin.

- **R9.1 — Settings page:** a **Settings** page (`/settings`), reached from a third nav item next to Runs and New run (this changes G1). It has one number field per harness for its weekly quota limit, labelled with the harness's display name (G3), and a **Save** button. Nothing else: the page does not show current usage.
- **R9.2 — Default:** a harness with no saved limit uses **95 %**.
- **R9.3 — Saved in the browser:** the limits are kept in the user's browser and are still there after a reload. They are not shared between browsers or users.
- **R9.4 — Warning:** on the New run page, when used + the estimated quota (R3.4) would go **over the selected harness's limit**, an alert (`role="alert"`) reads `This run would take Claude Code over 95 % of its weekly quota.`, with that harness's limit. It follows every change of case, harness or model, as before. Landing exactly on the limit gives no warning. If the usage can't be read, there is no warning. R8.1 (the usage line) is unchanged and does not mention the limit.
- **R9.5 — Start anyway:** going over no longer forbids the run. Under the warning, a **Start anyway** checkbox must be ticked before **Start run** goes through. The Start run button itself stays enabled.
- **Scope:** Retry is still not checked (R8.4).

### Ticket 10 — What are we spending? (done)
Quota is one thing, money is another. Show what each run cost in dollars, in the list and on its page, and on the list how much we've spent this week in total.

- **R10.1 — Formula:** a run's cost = `input_tokens` / 1M × model input price + `output_tokens` / 1M × output price + `cached_tokens` / 1M × cached-input price, from the run's `result.cost` and the model's `price`. Cached tokens count here, unlike the pre-run estimate (R3.4).
- **R10.2 — List column:** a **Cost** column right after **Status**. Two decimals, like the estimate (`$7.02`). A run that failed before its session costs exactly `$0.00`. A run with no result yet (Queued, Building, In session, Verifying) shows `—`.
- **R10.3 — Run page:** a **Cost** field, same format. It sits after Model, the last field.
- **R10.4 — Spent this week:** above the list, one line: `Spent this week: $16.29`. The week is the quota window from `/v1/quota` (`starts_at` → `resets_at`, Monday 00:00 UTC), not the last 7 days. It counts the runs **created** inside that window, failed ones included. It is one total for all harnesses, not one per harness.
- **Scope:** the comparison page (ticket 7) is unchanged, with no cost row.

### Ticket 11 — Tell me when a run fails (done)
I start a run and go do something else. When it fails I want to know right away, wherever I am in the app.

- **R11.1 — Which runs:** any run that fails, not only the ones started from this browser. A retry that fails alerts like any other run.
- **R11.2 — Only failures the app sees happen:** an alert is raised only when the app has seen a run not failed and then sees it failed. A run that is already failed the first time the app sees it never alerts, so failures that happened while the app was closed do not alert.
- **R11.3 — Wording:** exactly `r-0012 "Mini plan" failed: <reason>` (id, label in double quotes, the runner's `failure.reason` as is), then an **Open run** link to the run's page and a **Dismiss** button. Nothing more.
- **R11.4 — Everywhere:** the alert shows on every page, the failed run's own page included, and stays until dismissed.
- **R11.5 — Dismiss:** once dismissed, it stays gone, on every page and after a reload.
- **R11.6 — In-app only:** no system or OS notification.

### Ticket 12 — Export the results (done)
I want to work on the numbers in a spreadsheet.

- **R12.1 — Which runs:** the finished runs, **Done and Failed**, newest first. All of them: not limited to this week, and not limited to rows ticked for Compare. Queued, Building, In session and Verifying runs are left out.
- **R12.2 — Columns:** exactly this header, in this order, nothing added or removed: `id,label,case,harness,approach,model,status,tests_passed,tests_total,input_tokens,output_tokens,cached_tokens,duration_s,cost_usd`.
- **R12.3 — Ids, not names:** case, harness, approach and model are the runner's ids (`claude-opus`), not the display names (G3 does not apply to the export). Status is the runner's value (`done` / `failed`).
- **R12.4 — Raw values:** no thousands separators, no currency symbol, no other formatting. `cost_usd` is the R10.1 cost (cached tokens included) with **four decimals** (`7.0213`). Tokens and `duration_s` are the runner's numbers. A failed run has `tests_passed` and `tests_total` empty, and its tokens, duration and cost as they are (`0` and `0.0000` if it failed before its session).
- **R12.5 — File:** named `runs.csv`, comma-separated, with a header row, quoted per RFC 4180.
- **R12.6 — Button:** an **Export** button above the list.

## Decisions (PO left these to our judgement)
- **Live list:** the list refreshes itself with no page reload, so runs move through their statuses on screen. It was every 3 s, and is every 2 s since ticket 5 (R5.8). It never stops, because new runs can appear at any time.
- **Retries:** a retried run shows a muted line under its label: "Attempt N · retry of r-XXXX". *(Ticket 6, R6.3: in the list this is now "(attempt N)" next to the label.)*
- **Runner unreachable:** the page still loads and shows a red alert, "Can't reach the runner at <url>. Retrying automatically…". The list comes back by itself once the runner answers again.
- **Look:** a plain, readable table, with a coloured pill for each status.
- **Label default (ticket 2):** the label starts empty. The app does not check it in the browser: the runner is the only judge (1–60 characters), so its message is what the user sees. A hint under the field says "1–60 characters". Surrounding spaces are trimmed.
- **Quota (ticket 2):** *(Replaced by ticket 8: the line below is gone. The usage line (R8.1) and the 90 % block (R8.2) took its place.)* The form shows an estimate, not a block. A line under Model reads "Estimated quota use: about X% of <harness>'s weekly quota (Y% used this week)". When Y + X > 100 it turns amber and adds "This run would likely take <harness> over its weekly quota." Starting is never blocked. The estimate is the case's `typical_tokens` (input + output, in millions) × the model's `quota.pct_per_mtok`. It does not count runs that are queued or still in progress (the runner only counts finished runs). Ticket 3 added a dollar estimate in its own section (R3.3). This line stays as it is, next to it: the PO asked not to merge them.
- **Values kept on refusal (ticket 2):** after a refusal or a runner outage, the form is redrawn with what the user entered.
- **Runner unreachable on start (ticket 2):** the form stays, with the alert "Can't reach the runner at <url>. The run was not started; try again in a moment." If the runner is down when the form is opened, the alert says "… Reload the page to try again." The form is still drawn if the app has seen the catalogue before.
- **Missing data (ticket 3):** if the runner leaves out a model's context window or a price, or a case's typical tokens, the line reads `… not available` instead of a made-up number.
- **Sub-cent prices (ticket 3):** prices show two decimals, and more only when two would round the real price (e.g. `$0.125`). Every catalogue price today fits in two decimals.
- **Live run page (ticket 4):** like the list, a run's page refreshes itself with no reload, so a run you just started moves from Queued to Done on screen. *(Ticket 5: every 2 s, and it stops once the run is Done or Failed, R5.7.)*
- **Retries on the run page (ticket 4):** a retried run shows the same muted line as the list, "Attempt N · retry of r-XXXX", under the heading. A run that was retried shows "Retried by r-YYYY". Both ids link to those runs' pages.
- **Run not found (ticket 4):** answers HTTP 404, with a "Back to runs" link. If the runner is down, the page shows the usual red alert ("Can't reach the runner at <url>. Retrying automatically…") and recovers by itself.
- **Nav on the run page (ticket 4):** neither Runs nor New run is marked current.
- **Hours (ticket 5):** G5 has no rule for hours. A phase of an hour or more reads `1h 05m 00s` (hours, then two-digit minutes and seconds).
- **No total duration (ticket 5):** the timeline has no total line. Only per-phase times show, as asked.
- **No "live" indicator (ticket 5):** the page shows no "Updating…" or "Finished" text. The status pill and `in progress` already say whether the run is still going.
- **When following stops (ticket 5):** the page stops refreshing when the run is Done or Failed, or when it shows "Run not found". If the runner is unreachable, it keeps retrying and recovers by itself, as before. One side effect: a failed run's "Retried by" link appears only after a reload if the retry is started elsewhere. *(Superseded by ticket 6: the run page now refreshes for as long as it is open, so that link and the Retry button follow on their own.)*
- **Timeline layout (ticket 5):** a small three-column table, headed **Timeline**, with the columns Phase, Started (UTC) and Took. It sits under the field card, and the `Reason:` line sits under the table in red.
- **Retry button place (ticket 6):** the button sits at the bottom of a failed run's page, right under the red `Reason:` line, so the user reads why the run failed (for example `infra: …`) and then retries. It reads just "Retry". While the request is sent it reads "Retrying…" and is disabled.
- **Retry refused (ticket 6):** if the runner answers `already_retried` (a double click, another tab, or a page that is a couple of seconds stale), the app opens the existing retry's page, as if the click had worked. Any other refusal keeps the user on the run's page with the runner's message as it is, in a red alert above the page. If the runner can't be reached: "Can't reach the runner at <url>. The run was not retried; try again in a moment."
- **Comparison layout (ticket 7):** the page is headed "Compare runs", with a single table. The first column holds the row captions. The next two columns are headed with each run's id, linked to its page, plus its status pill. The last column is **Difference**. Neither nav item is marked current.
- **Any status can be compared (ticket 7):** there is no restriction, so a run that is still going can be compared. The page refreshes every 2 s, like the run page, so its figures fill in when it finishes. A failed run has no tests (`—`). It still has the runner's token counts and duration, which are `0` and `0s` if it failed before its session, and those show as they are.
- **Comparison edge cases (ticket 7):** if an id in the link is unknown, the page answers 404 "Run not found" and names the unknown id(s), since there are two runs to tell apart (unlike R4.6). A link that lacks `a` or `b` answers 400 with "Pick two runs in the list to compare them." The same run on both sides is shown as is, with every difference at `0`. A link given with `a` newer than `b` is shown in the order given: the order rule applies to the links the app builds. If the runner is down, the usual red alert shows and the page recovers by itself.
- **Selection survives the live refresh (ticket 7):** the list redraws every 2 s, but the ticked runs stay ticked. A ticked run that disappears from the list is dropped from the selection.
- **Limits stored in a cookie (ticket 9):** "saved in the browser" is a cookie (`quota_limits`, kept five years), not `localStorage`. The server needs the limits to draw the warning on the first paint and to check them again on submit, and a cookie also works without JavaScript. Saving answers `303 → /settings?saved=1`, which shows "Settings saved.".
- **Allowed limits (ticket 9, PO left it to us):** any number from 0 to 100. Decimals are allowed (`92.5`, and a comma works too). A field can't be left empty. If any value is invalid, nothing is saved: the page answers 400, keeps what was typed, and shows "Enter a number from 0 to 100." under that field. In the warning, the limit appears as entered (`95`, `92.5`).
- **Start anyway is a required checkbox (ticket 9):** the box is an HTML `required` field, so the browser itself refuses to submit until it is ticked, and says why. Start run is never disabled. The server checks too: an over-limit submit without the box ticked gets the form back with the warning and HTTP 409, and nothing is started. The box starts unticked. It is unticked again when the warning switches to another harness, so a tick only applies to the warning it was given for.
- **Retry still unchecked (ticket 9, PO left it to us):** Retry keeps no quota check (R8.4). A retry repeats a run the user already chose to start, and a confirm step on Retry would undo ticket 6's "one click".
- **Old quota line removed (ticket 8):** "Estimated quota use: about X% … (Y% used this week)" and its amber warning at 100 % are gone. They repeated the Estimate section's figure and the new usage line, and their 100 % threshold contradicted the 90 % rule.
- **Only finished runs count (ticket 8):** the usage and the 90 % check use the runner's `used_pct` as it is, which counts finished runs only. Runs still queued or going on that harness are not added, so the line matches what the provider reports. See the open question in discovery.md.
- **No override (ticket 8):** *(Replaced by ticket 9: "Start anyway", R9.5.)* There is no "start anyway". The block is absolute while used + estimate is over 90.
- **Enforced by the server too (ticket 8; since ticket 9 it refuses only when "Start anyway" is not ticked):** the runner does not check quota, so our server checks again on fresh quota figures when the form is submitted (a stale page, another tab, or JavaScript off). If the run would go over, it is not started: the form is redrawn with the alert, the disabled button and the user's values, with HTTP 409.
- **Missing figures (ticket 8):** if the runner can't give the harness's usage, the line reads `Claude Code: weekly quota used not available` and starting is allowed (a broken quota feed should not stop all work). If only the estimate is missing, it counts as 0, so a harness already over 90 % still blocks.
- **Fixed 90 % (ticket 8):** *(Replaced by ticket 9: one limit per harness, 95 by default.)* The limit is one constant (`QUOTA_LIMIT_PCT`), the same for every harness and not configurable.
- **Rounding at the limit (ticket 8):** used + estimate is rounded to two decimals, like the shown estimate, before it is compared with 90. So a total that would show as `90.00 %` is allowed. *(Ticket 9: the same rounding is used against each harness's limit.)*
- **Runs still going (ticket 10, PO left it to us):** the week's total adds only runs that have a result. A queued or running run has spent nothing the runner can report yet, so it adds nothing until it ends (then the total goes up on the next 2 s refresh). Adding its estimate would mix a guess into a figure of real money.
- **Missing price (ticket 10, PO left it to us):** if a run's model is not in the catalogue, or lacks a price for tokens the run used, its cost reads `not available` (as in ticket 3), never a made-up number. The week's total then reads `Spent this week: not available` too, rather than a total that silently leaves a run out. A missing price is not needed for zero tokens, so a run that failed before its session is still `$0.00`. Every catalogue model has all three prices today.
- **No window, no total (ticket 10):** if `/v1/quota` can't be read, the list still shows, with each run's cost, and the line reads `Spent this week: not available`.
- **Rounding (ticket 10):** the total adds the unrounded costs and rounds once, so it can differ by a cent from the sum of the rounded figures in the column.
- **Live (ticket 10):** the spend line is part of the list fragment, so it refreshes every 2 s with the table.
- **Alert look (ticket 11, PO left it to us):** red banners stacked under the header, the same width as the page. They stick to the top of the window while the page scrolls, so they stay in view on long lists.
- **Several failures (ticket 11, PO left it to us):** one alert per run, newest on top, each with its own Open run and Dismiss. There is no combined "3 runs failed" alert, because each run has its own reason and link.
- **Open run does not dismiss (ticket 11, PO left it to us):** following the link keeps the alert. The PO's rule is "stays until dismissed", and reading the run's page is not the same as being done with it. The alert also shows on that run's page (R11.4), with its Dismiss button.
- **"Seen by the app" means seen in this tab (ticket 11):** each browser tab remembers the statuses it last saw, across page changes and reloads. A newly opened Run control tab starts fresh, so a failure that happened while no tab was open never alerts (R11.2). Raised alerts and dismissals are shared by all tabs of the browser: an alert raised in one tab shows in the others, and dismissing it in one removes it everywhere. Like the quota limits (ticket 9), they are per browser, not per user.
- **Missing reason (ticket 11):** if the runner gives no `failure.reason`, the text stops at `failed`: `r-0012 "Mini plan" failed`. It does not end in a dangling colon or a made-up reason.
- **Runner down (ticket 11):** while the runner can't be reached, the app keeps the last statuses it saw. A run that failed during the outage alerts when the runner answers again.
- **No JavaScript (ticket 11):** the alerts need JavaScript, because noticing a change means watching over time. Everything else still works without it.
- **Export is a plain link (ticket 12, PO left it to us):** Export is a link to `/runs.csv`, styled as a button, next to Compare. The server answers with `Content-Disposition: attachment`, so the browser downloads `runs.csv`. It works without JavaScript and needs no browser code.
- **No BOM, commas (ticket 12, PO left it to us):** the file is UTF-8 with no byte order mark, comma-separated, with CRLF line ends (RFC 4180). A BOM would put an invisible character before `id` in the header, which the PO gave exactly, and trips scripts that read the file. The cost is that Excel on Windows may mis-read accents in labels when the file is double-clicked. Semicolons for European locales were not used: the PO asked for commas.
- **Unpriceable run (ticket 12):** if a run's model has no price for tokens it used (see ticket 10), `cost_usd` is empty rather than `not available`, so the column stays numeric in a spreadsheet.
- **Runner down (ticket 12):** Export answers 502 with a page that says "Can't reach the runner at <url>. The runs were not exported; try again in a moment." No partial or empty file is downloaded.
- **Snapshot (ticket 12):** the file holds the runs as the runner reports them at the moment of the click. It is not tied to what the list shows on screen.
