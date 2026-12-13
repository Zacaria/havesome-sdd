# Spec Delta

## Purpose
A page for a single run at `/runs/<id>`. It shows the run's label, its configuration, its status and when it was created.

## ADDED Requirements

### Requirement: Run page address
Run control SHALL serve a run page at `/runs/<id>` for any run id, and it SHALL show the header navigation shared by every page ("Runs" and "New run"). `/runs/new` SHALL remain the New run page.

#### Scenario: Direct address
- **GIVEN** the runner holds run r-0012
- **WHEN** the user opens `/runs/r-0012` directly
- **THEN** the run page for r-0012 is shown with the "Runs" and "New run" navigation links

#### Scenario: New run page unaffected
- **WHEN** the user opens `/runs/new`
- **THEN** the New run page is shown, not a run page

### Requirement: Run page content
The run page SHALL show the run's label as its heading, as literal text. Below it, the page SHALL show these named fields in this order: Run (the run id), Case, Harness, Approach, Model, Status, Created. Status and Created SHALL use the run list's labels and `YYYY-MM-DD HH:MM UTC` format. The page SHALL NOT show attempt, retry links, phases, failure or results.

#### Scenario: Fields shown
- **GIVEN** run r-0012 labelled "openspec after the prompt fix", config `toy` / `codex` / `openspec` / `gpt-codex`, status `session`, created at `2026-12-14T09:00:00Z`
- **WHEN** the user opens `/runs/r-0012`
- **THEN** the heading reads "openspec after the prompt fix"
- **AND** the fields read Run "r-0012", Case "Bill splitter", Harness "Codex", Approach "OpenSpec", Model "GPT Codex", Status "In session", Created "2026-12-14 09:00 UTC", in that order

#### Scenario: Label shown as text
- **GIVEN** a run labelled `<b>fix</b> & retry`
- **WHEN** its page is shown
- **THEN** the heading shows the literal text `<b>fix</b> & retry`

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
While the run page is open, it SHALL refresh the run from the runner on its own at least every 5 seconds, so status changes appear without a reload.

#### Scenario: Status change appears
- **GIVEN** the page for r-0012 is open and shows Status "Queued"
- **WHEN** the runner moves r-0012 to `build`
- **THEN** within 5 seconds Status reads "Building" without the user reloading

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
