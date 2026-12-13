# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
