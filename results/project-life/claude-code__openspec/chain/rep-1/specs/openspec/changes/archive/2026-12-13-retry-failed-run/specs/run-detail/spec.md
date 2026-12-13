# Spec Delta

## MODIFIED Requirements

### Requirement: Run page content
The run page SHALL show the run's label as its heading, as literal text. Below it, the page SHALL show these named fields in this order: Run (the run id), Case, Harness, Approach, Model, Status, Created. Status and Created SHALL use the run list's labels and `YYYY-MM-DD HH:MM UTC` format. Below the fields, the page SHALL show the run's phase timeline and, on a failed run, its failure reason (see run-timeline). Retry links and button follow run-retry; the page SHALL NOT show attempt or results.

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
- **GIVEN** a done run with a result and a run with attempt 2 that is a retry
- **WHEN** their pages are shown
- **THEN** neither page shows test counts, token costs or the attempt number (retry links are allowed, see run-retry)
