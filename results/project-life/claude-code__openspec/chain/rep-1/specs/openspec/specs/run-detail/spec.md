# run-detail Specification

## Purpose
A page for a single run at `/runs/<id>`. It shows the run's label, its configuration, its status and when it was created.

## Requirements

### Requirement: Run page address
Run control SHALL serve a run page at `/runs/<id>` for any run id, and it SHALL show the header navigation shared by every page ("Runs", "New run" and "Settings"). `/runs/new` and `/settings` SHALL NOT be run pages.

#### Scenario: Direct address
- **GIVEN** the runner holds run r-0012
- **WHEN** the user opens `/runs/r-0012` directly
- **THEN** the run page for r-0012 is shown with the "Runs", "New run" and "Settings" navigation links

#### Scenario: New run page unaffected
- **WHEN** the user opens `/runs/new`
- **THEN** the New run page is shown, not a run page

### Requirement: Run page content
The run page SHALL show the run's label as its heading, as literal text. Below it, the page SHALL show these fields in this order: Run (the run id), Case, Harness, Approach, Model, Status, Created, Cost. Status and Created SHALL use the run list's labels and `YYYY-MM-DD HH:MM UTC` format. Below the fields, the page SHALL show the run's phase timeline and, on a failed run, its failure reason (see run-timeline). Retry links and button follow run-retry; it SHALL NOT show attempt, tests or tokens.

#### Scenario: Fields shown
- **GIVEN** run r-0012 labelled "openspec after the prompt fix", config `toy` / `codex` / `openspec` / `gpt-codex`, status `session`, created at `2026-12-14T09:00:00Z`
- **WHEN** the user opens `/runs/r-0012`
- **THEN** the heading reads "openspec after the prompt fix"
- **AND** the fields read Run "r-0012", Case "Bill splitter", Harness "Codex", Approach "OpenSpec", Model "GPT Codex", Status "In session", Created "2026-12-14 09:00 UTC", Cost "—", in that order

#### Scenario: Label shown as text
- **GIVEN** a run labelled `<b>fix</b> & retry`
- **WHEN** its page is shown
- **THEN** the heading shows the literal text `<b>fix</b> & retry`

#### Scenario: Timeline below the fields
- **GIVEN** run r-0012 with status `session`
- **WHEN** the user opens `/runs/r-0012`
- **THEN** the phase timeline appears below the Cost field

#### Scenario: No results or retry links
- **GIVEN** a done run with a result and a run with attempt 2 that is a retry
- **WHEN** their pages are shown
- **THEN** neither page shows test counts, token counts or the attempt number (the Cost field and retry links are allowed, see run-cost and run-retry)

### Requirement: Catalogue names on the run page
Case, Harness, Approach and Model SHALL show the display name the runner's catalogue gives for the run's ids, including deprecated models. They SHALL never show a catalogue id, neither next to the name nor in its place. When an id is not in the catalogue, or the run has no value for that field, the field SHALL show an em dash "—" (missing value).

#### Scenario: Names only
- **GIVEN** a run with case `toy` and approach `plan`
- **WHEN** its page is shown
- **THEN** Case reads "Bill splitter" and Approach reads "Native plan mode", with no id shown

#### Scenario: Unknown id
- **GIVEN** a run whose model id `mystery-model` is not in the catalogue
- **WHEN** its page is shown
- **THEN** Model reads "—" and the text "mystery-model" appears nowhere on the page

#### Scenario: Catalogue entry missing for an approach
- **GIVEN** a run whose approach id `legacy` is not in the catalogue
- **WHEN** its page is shown
- **THEN** Approach reads "—"

### Requirement: Run page stays current
While the run page is open and the run is neither done nor failed, the page SHALL refresh the run from the runner on its own every 2 seconds, so status and phase changes appear without a reload. Once the page has shown the run as done or failed, it SHALL stop refreshing. While the runner cannot be reached, it SHALL keep retrying every 2 seconds.

#### Scenario: Status change appears
- **GIVEN** the page for r-0012 is open and shows Status "Queued"
- **WHEN** the runner moves r-0012 to `build`
- **THEN** at the page's next refresh (within 3 seconds) Status reads "Building" without the user reloading

#### Scenario: Run finishes while watching
- **GIVEN** the page for r-0012 is open and shows Status "Verifying"
- **WHEN** the runner moves r-0012 to `done`
- **THEN** within 3 seconds Status reads "Done" and every timeline row shows a duration
- **AND** after that the page makes no further requests for the run

#### Scenario: Finished run opened
- **GIVEN** run r-0011 is done
- **WHEN** the user opens `/runs/r-0011`
- **THEN** the page shows the run once and does not keep requesting it

### Requirement: Run not found
When the runner answers that the run does not exist, the page SHALL say "Run not found" and offer a link to the Runs list (`/`). It SHALL NOT echo the requested id.

#### Scenario: Unknown run id
- **GIVEN** the runner has no run r-9999
- **WHEN** the user opens `/runs/r-9999`
- **THEN** the page shows "Run not found" and a link labelled "Runs" to the home page

### Requirement: Runner unreachable on the run page
When the runner cannot be reached, the run page SHALL say that the runner cannot be reached and keep retrying. If the run was already shown, it SHALL stay visible next to that message. The message SHALL clear once the runner answers again.

#### Scenario: Runner down on open
- **GIVEN** the runner is not reachable
- **WHEN** the user opens `/runs/r-0012`
- **THEN** the page shows a message that the runner cannot be reached

#### Scenario: Runner drops while open
- **GIVEN** the page for r-0012 shows the run
- **WHEN** the runner stops answering
- **THEN** the run stays visible with a message that the runner cannot be reached, and the message disappears after the runner answers again

### Requirement: Cost on the run page
The run page's Cost field SHALL show the run's cost as defined in run-cost, and "—" while the run has no result or its price is not known. It SHALL follow the page's refreshes.

#### Scenario: Cost of a finished run
- **GIVEN** done run r-0008 on Claude Opus with 198,010 input, 31,727 output and 1,260,737 cached tokens
- **WHEN** the user opens `/runs/r-0008`
- **THEN** the Cost field reads "$7.24"

#### Scenario: Cost appears when the run finishes
- **GIVEN** the page of a run in session shows Cost "—"
- **WHEN** the run finishes with a result
- **THEN** after the next refresh the Cost field shows its dollar cost
