# Product requirements

Run control gives people who launch benchmark runs throughout the week one place to start runs, follow their progress, and read their results. A run is one agent, configured with a harness, model, and approach, working on one benchmark case.

## Ticket 1 — See all runs

- The home page shows every run from the runner, newest first, including completed runs, failed runs, and individual retry attempts.
- Each row displays the run ID, label, case, harness, model, and current status.
- The list refreshes automatically while open and supports manual refresh. It shows an empty state when the runner has no runs and identifies stale data if a refresh fails.
- The app works offline with the local runner and starts on port 3000.

## Ticket 2 — Start a run

- The runs list links to a New run page with a required label (1–60 characters), case, harness, approach, and model.
- The choices come from the runner. The model picker offers active models compatible with the selected harness and clears its selection when the harness changes.
- Start run submits the chosen configuration and opens the new run’s detail page on success.
- If the runner refuses the request, the form displays its reason and retains the entered values.

## Ticket 3 — Know what a model costs before starting

- Selecting a model shows its context window in tokens and its input, output, and cached-input prices in USD per million tokens.
- Selecting both a model and a case shows the estimated USD cost and share of the selected harness’s weekly quota. The estimate uses the case’s typical input and output token counts and updates as selections change.
- Clearing the model selection, including by switching harnesses, hides both the model details and the estimate.

## Ticket 4 — A page per run

- Selecting a run from the list opens its own page, which can also be opened directly by URL.
- The page displays the run label, ID, status, creation time, and full saved configuration, including case, harness, approach, model, and protocol.
- The page links back to the runs list and shows a message if the run is missing or cannot be loaded.

Detailed results are a future ticket.

## Ticket 5 — Follow a run live
- The run page shows each phase reached in order: Queued, Build, Session, and Verification. Each entry shows its start time in UTC and its duration once it ends. The active phase is marked In progress.
- The run page updates automatically until the run is done or failed. If an update fails temporarily, it keeps the last loaded data visible and retries.
- The runs list continues updating automatically while open, including after all visible runs finish.

## Ticket 6 — Retry a failed run

- A failed attempt offers Retry until it has a successor. One click starts a new run with the same label and saved configuration and opens its detail page.
- The previous and next attempts link to each other on their detail pages. Each attempt remains individually visible in the runs list.
- While Retry is being submitted, the button is disabled. A refusal is shown on the current page.

## Ticket 7 — Compare two runs

- Select two distinct runs from the history and open a side-by-side comparison. Any two runs can be compared, including retries, failed runs, and runs still in progress.
- Show each run’s saved configuration, status, test score, agent session duration, and input, output, and cached input tokens. Flag configuration differences and show signed numeric differences as the second selected run minus the first.
- Show scores as the percentage and count of tests passed, with score differences in percentage points. Show missing results and their differences as unavailable, and display recorded zero values.
- The comparison has a shareable URL that opens the same two runs in the same order and links to both run detail pages.

## Ticket 8 — Don't burn the weekly quota
- New run shows the selected harness's reported weekly usage as soon as a harness is selected. Once a case and model are selected, the form also shows estimated usage after the run.
- If weekly usage is unavailable, the form retains the entered values and waits for usage to become available before allowing a start.

## Ticket 9 — Configure weekly quota warnings

- Settings, linked from All runs, lists each harness with a separately saved warning limit. Each defaults to 90% and accepts values from 0% through 100%.
- New run shows the selected harness’s warning limit alongside reported usage and the estimated total. If fresh runner usage plus the estimate exceeds that limit, Start run warns the user and asks whether to proceed. A projection equal to the limit proceeds directly.
- Canceling the warning leaves the form intact. Confirming starts the configured run and opens its detail page on success.

## Ticket 10 — Track run spending

- The runs list and each run’s detail page show its USD cost, calculated from recorded input, output, and cached-input token counts. A zero-cost run shows $0.00. Runs without a calculable cost show Unavailable.
- The runs list shows total spending across harnesses for attempts that finished within the runner’s current weekly window, including failed attempts and retries. The total refreshes with the list and shows Unavailable if the app cannot calculate the full amount.

## Ticket 11 — Tell me when a run fails

- Every app page shows an alert when the app detects a new failed run. The alert names the run and links to that exact attempt.
- Each failure has its own alert. Alerts stay visible across app navigation in the same tab until dismissed. Dismissing an alert keeps it from returning in that tab.
- The first successful check establishes the existing failure history so opening the app does not show alerts for past failures.

## Ticket 12 — Export the results

- Export on the runs list downloads a CSV with one row per done or failed attempt, including retries, in newest-first order.
- The header is `id,label,case,harness,approach,model,status,tests_passed,tests_total,input_tokens,output_tokens,cached_tokens,duration_s,cost_usd`. Configuration columns use saved IDs. Numeric values use no grouping separators, and available USD costs use four decimal places.
- Failed attempts have empty test columns. Unavailable results are empty, and recorded zeroes are preserved. Fields containing commas, quotes, or line breaks use RFC 4180 quoting.
- A loaded list with no finished runs exports only the header.
