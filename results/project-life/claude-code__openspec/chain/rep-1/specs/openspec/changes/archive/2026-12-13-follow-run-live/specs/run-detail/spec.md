# Spec Delta

## MODIFIED Requirements

### Requirement: Run page content
The run page SHALL show the run's label as its heading, as literal text. Below it, the page SHALL show these named fields in this order: Run (the run id), Case, Harness, Approach, Model, Status, Created. Status and Created SHALL use the run list's labels and `YYYY-MM-DD HH:MM UTC` format. Below the fields, the page SHALL show the run's phase timeline and, on a failed run, its failure reason (see run-timeline). The page SHALL NOT show attempt, retry links or results.

#### Scenario: Fields shown
- **GIVEN** run r-0012 labelled "openspec after the prompt fix", config `toy` / `codex` / `openspec` / `gpt-codex`, status `session`, created at `2026-12-14T09:00:00Z`
- **WHEN** the user opens `/runs/r-0012`
- **THEN** the heading reads "openspec after the prompt fix"
- **AND** the fields read Run "r-0012", Case "Bill splitter", Harness "Codex", Approach "OpenSpec", Model "GPT Codex", Status "In session", Created "2026-12-14 09:00 UTC", in that order

#### Scenario: Label shown as text
- **GIVEN** a run labelled `<b>fix</b> & retry`
- **WHEN** its page is shown
- **THEN** the heading shows the literal text `<b>fix</b> & retry`

#### Scenario: Timeline below the fields
- **GIVEN** run r-0012 with status `session`
- **WHEN** the user opens `/runs/r-0012`
- **THEN** the phase timeline appears below the Created field

#### Scenario: No results or retry links
- **GIVEN** a done run with a result and a failed run that was retried
- **WHEN** their pages are shown
- **THEN** neither page shows test counts, token costs, the attempt number or retry links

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
