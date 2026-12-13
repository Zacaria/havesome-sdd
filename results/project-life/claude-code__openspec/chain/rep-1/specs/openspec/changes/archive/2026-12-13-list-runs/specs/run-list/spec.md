# Spec Delta

## Purpose

Lets people who launch benchmark runs open Run control and see every run the runner knows at a glance: what it is and where it stands.

## ADDED Requirements

### Requirement: Home page lists all runs newest first
Run control's home page (`/` on port 3000) SHALL list every run returned by the runner, one row per run, ordered newest first by creation time.

#### Scenario: All runs listed in order
- **GIVEN** the runner holds runs r-0001 to r-0011, r-0011 created last
- **WHEN** the user opens the home page
- **THEN** the page shows 11 rows, the first being r-0011 and the last r-0001

### Requirement: Run list columns
The run list SHALL show exactly seven columns, in this order: Run, Label, Case, Harness, Model, Status, Created. Run shows the run id and Label shows the run's label verbatim.

#### Scenario: Column headers
- **WHEN** the user opens the home page
- **THEN** the table headers read Run, Label, Case, Harness, Model, Status, Created, and no other column is shown

#### Scenario: Label shown as text
- **GIVEN** a run labelled `<b>fix</b> & retry`
- **WHEN** the list is shown
- **THEN** the Label cell shows the literal text `<b>fix</b> & retry`, not formatted markup

### Requirement: Catalogue names instead of ids
Case, Harness and Model SHALL show the display name the runner's catalogue gives for the run's case, harness and model id, including deprecated models. When an id is not in the catalogue, the cell SHALL show the id itself.

#### Scenario: Names resolved
- **GIVEN** a run with case `toy`, harness `claude-code`, model `claude-sonnet`
- **WHEN** the list is shown
- **THEN** its Case, Harness and Model cells read "Bill splitter", "Claude Code", "Claude Sonnet"

#### Scenario: Unknown id
- **GIVEN** a run whose model id `mystery-model` is not in the catalogue
- **WHEN** the list is shown
- **THEN** its Model cell reads "mystery-model"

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
While the home page is open, the list SHALL refresh from the runner on its own at least every 5 seconds, showing new runs and status changes without a page reload.

#### Scenario: Status change appears
- **GIVEN** the home page is open and run r-0012 shows "Queued"
- **WHEN** the runner moves r-0012 to `build`
- **THEN** within 5 seconds its Status cell reads "Building" without the user reloading

#### Scenario: New run appears
- **GIVEN** the home page is open
- **WHEN** a new run is created on the runner
- **THEN** within 5 seconds it appears as the first row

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
