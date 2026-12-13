# run-list Specification

## Purpose

Lets people who launch benchmark runs open Run control and see every run the runner knows at a glance: what it is and where it stands.

## Requirements

### Requirement: Home page lists all runs newest first
Run control's home page (`/` on port 3000) SHALL list every run returned by the runner, one row per run, ordered newest first by creation time.

#### Scenario: All runs listed in order
- **GIVEN** the runner holds runs r-0001 to r-0011, r-0011 created last
- **WHEN** the user opens the home page
- **THEN** the page shows 11 rows, the first being r-0011 and the last r-0001

### Requirement: Run list columns
The run list SHALL show exactly eight columns, in this order: Run, Label, Case, Harness, Model, Status, Cost, Created. Run shows the run id and Label shows the run's label verbatim; for a run whose attempt is 2 or more, the label SHALL be followed by " (attempt N)". Cost shows the run's cost (see run-cost). The run id and the label SHALL each be a link to that run's page (`/runs/<id>`). No other cell SHALL be a link, and clicking elsewhere in the row SHALL NOT open the run page.

#### Scenario: Column headers
- **WHEN** the user opens the home page
- **THEN** the table headers read Run, Label, Case, Harness, Model, Status, Cost, Created, and no other column is shown

#### Scenario: Cost cells
- **GIVEN** done run r-0008 costing $7.2407805, failed run r-0004 whose result counts zero tokens, and run r-0011 still in session
- **WHEN** the list is shown
- **THEN** their Cost cells read "$7.24", "$0.00" and "—"

#### Scenario: Label shown as text
- **GIVEN** a run labelled `<b>fix</b> & retry`
- **WHEN** the list is shown
- **THEN** the Label cell shows the literal text `<b>fix</b> & retry`, not formatted markup

#### Scenario: Open a run from its id
- **GIVEN** the list shows run r-0012
- **WHEN** the user clicks "r-0012" in the Run column
- **THEN** the browser shows the run page at `/runs/r-0012`

#### Scenario: Open a run from its label
- **GIVEN** the list shows run r-0012 labelled "openspec after the prompt fix"
- **WHEN** the user clicks that label
- **THEN** the browser shows the run page at `/runs/r-0012`

#### Scenario: Other cells are not links
- **WHEN** the list is shown
- **THEN** the Case, Harness, Model, Status, Cost and Created cells contain no link

#### Scenario: Retry shows its attempt
- **GIVEN** run r-0007 labelled "Living docs first try" with attempt 2
- **WHEN** the list is shown
- **THEN** its Label cell reads "Living docs first try (attempt 2)"

#### Scenario: First attempt has no suffix
- **GIVEN** a run labelled "Living docs first try" with attempt 1, or with no attempt
- **WHEN** the list is shown
- **THEN** its Label cell reads "Living docs first try"

### Requirement: Catalogue names instead of ids
Case, Harness and Model SHALL show the display name the runner's catalogue gives for the run's case, harness and model id, including deprecated models. They SHALL never show a catalogue id. When an id is not in the catalogue, or the run has no value for that field, the cell SHALL show an em dash "—" (missing value).

#### Scenario: Names resolved
- **GIVEN** a run with case `toy`, harness `claude-code`, model `claude-sonnet`
- **WHEN** the list is shown
- **THEN** its Case, Harness and Model cells read "Bill splitter", "Claude Code", "Claude Sonnet"

#### Scenario: Unknown id
- **GIVEN** a run whose model id `mystery-model` is not in the catalogue
- **WHEN** the list is shown
- **THEN** its Model cell reads "—" and the text "mystery-model" appears nowhere in the list

### Requirement: Status labels
The Status column SHALL show the run's current status as a label: `queued` → Queued, `build` → Building, `session` → In session, `verify` → Verifying, `done` → Done, `failed` → Failed. Any other status SHALL be shown as received.

#### Scenario: Running run
- **GIVEN** a run with status `session`
- **WHEN** the list is shown
- **THEN** its Status cell reads "In session"

#### Scenario: Failed run
- **GIVEN** a run with status `failed`
- **WHEN** the list is shown
- **THEN** its Status cell reads "Failed"

### Requirement: Created time
The Created column SHALL show the run's creation time in UTC as `YYYY-MM-DD HH:MM UTC`.

#### Scenario: Created formatting
- **GIVEN** a run created at `2026-12-14T08:50:00Z`
- **WHEN** the list is shown
- **THEN** its Created cell reads "2026-12-14 08:50 UTC"

### Requirement: List stays current
While the home page is open, the list SHALL refresh from the runner on its own every 2 seconds, showing new runs and status changes without a page reload.

#### Scenario: Status change appears
- **GIVEN** the home page is open and run r-0012 shows "Queued"
- **WHEN** the runner moves r-0012 to `build`
- **THEN** at the list's next refresh (within 3 seconds) its Status cell reads "Building" without the user reloading

#### Scenario: New run appears
- **GIVEN** the home page is open
- **WHEN** a new run is created on the runner
- **THEN** at the list's next refresh (within 3 seconds) it appears as the first row

### Requirement: Empty and unreachable states
When the runner returns no runs, the page SHALL say "No runs yet." When the runner cannot be reached, the page SHALL say the runner is unreachable; if a list was already shown, it SHALL stay visible alongside that message, and the message SHALL clear once the runner answers again.

#### Scenario: No runs
- **GIVEN** the runner returns an empty run list
- **WHEN** the user opens the home page
- **THEN** the page shows "No runs yet."

#### Scenario: Runner down on open
- **GIVEN** the runner is not reachable
- **WHEN** the user opens the home page
- **THEN** the page shows a message that the runner cannot be reached

#### Scenario: Runner drops while open
- **GIVEN** the home page shows the list
- **WHEN** the runner stops answering
- **THEN** the last list stays visible with a message that the runner cannot be reached, and the message disappears after the runner answers again

### Requirement: Select runs on the list
Each row SHALL have a checkbox whose accessible label is "Select <run id>" (for example "Select r-0010"), placed in the Run cell before the run id. The run list keeps its eight columns. Checking the box SHALL NOT open the run page. Selected runs SHALL stay selected when the list refreshes. A selected run that no longer appears in the list SHALL be dropped from the selection.

#### Scenario: Checkbox label
- **WHEN** the list shows run r-0010
- **THEN** its row has a checkbox labelled "Select r-0010"

#### Scenario: Selection survives refresh
- **GIVEN** the user has checked r-0006 and r-0012
- **WHEN** the list refreshes
- **THEN** both boxes are still checked

### Requirement: Compare button
A "Compare" button SHALL appear above the run table. It SHALL be enabled only when exactly two runs are selected, and disabled otherwise. Clicking it SHALL open `/compare?a=<older id>&b=<newer id>`, where the older run is the one with the smaller id (ids compared by their number, so r-0009 is smaller than r-0010).

#### Scenario: Enabled with exactly two
- **GIVEN** no run is selected, so the Compare button is disabled
- **WHEN** the user checks r-0012 and then r-0006
- **THEN** the button is enabled

#### Scenario: Disabled otherwise
- **GIVEN** r-0006 and r-0012 are selected
- **WHEN** the user checks r-0010 as well
- **THEN** the button is disabled

#### Scenario: Older run first
- **GIVEN** the user checked r-0012 and then r-0006
- **WHEN** the user clicks "Compare"
- **THEN** the browser opens `/compare?a=r-0006&b=r-0012`

### Requirement: Spent this week
Above the run table, the home page SHALL show a line reading "Spent this week: <amount>". The amount is the week's spend as defined in run-cost. The line SHALL refresh with the list. When the quota window can't be read, the amount SHALL be "—" and the list SHALL still be shown.

#### Scenario: Weekly total shown
- **GIVEN** the runs created in the current quota window cost $16.2921 in total
- **WHEN** the user opens the home page
- **THEN** the line above the table reads "Spent this week: $16.29"

#### Scenario: Total follows a finishing run
- **GIVEN** the home page shows "Spent this week: $16.29" while r-0011, created this week, is in session
- **WHEN** r-0011 finishes with a cost of $7.021257
- **THEN** after the next refresh the line reads "Spent this week: $23.31"

#### Scenario: Quota window unavailable
- **GIVEN** the runner answers the run list but `GET /v1/quota` fails
- **WHEN** the home page refreshes
- **THEN** the list is shown and the line reads "Spent this week: —"
