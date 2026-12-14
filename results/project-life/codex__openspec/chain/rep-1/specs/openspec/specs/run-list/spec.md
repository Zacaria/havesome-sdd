# Run list

## Purpose

Give benchmark operators a single view of their run history and the current state of each run.

## Requirements

### Requirement: View all runs
The Run control home page SHALL display every run returned by the runner, newest first, with its ID, label, case, harness, model, and current status.

#### Scenario: History is available
- **WHEN** the operator opens or reloads the home page and the runner returns runs
- **THEN** the page shows one row per run in the runner's newest-first order
- **AND** each row shows all six required fields

#### Scenario: History is empty
- **WHEN** the runner returns an empty list
- **THEN** the page indicates that there are no runs yet

#### Scenario: History is unavailable
- **WHEN** the runner's run list request fails
- **THEN** the page indicates that runs could not be loaded and offers a retry

### Requirement: Open a run from history
The app SHALL let operators open each run's dedicated page from its history row.

#### Scenario: Select a listed run
- **WHEN** an operator clicks a run row or activates its link with the keyboard
- **THEN** the app opens the page for that row's run ID

### Requirement: Keep run history current
The run history SHALL refresh automatically while it is open.

#### Scenario: History changes
- **WHEN** the runner adds a run or changes a run's status
- **THEN** the history and its run count update without operator action
- **AND** the list preserves the runner's newest-first order and links to individual runs

#### Scenario: A refresh temporarily fails
- **WHEN** an automatic history update fails
- **THEN** the list keeps its last successful results and retries automatically

### Requirement: Show run cost in history
The history SHALL show a Cost column in USD. Cost uses actual input, output, and cached token counts multiplied by their respective model rates per million tokens.

#### Scenario: Recorded token usage
- **WHEN** a finished run has recorded usage and model prices
- **THEN** the row shows its calculated dollar cost to two decimal places, including $0.00 for zero usage

#### Scenario: Run still in progress
- **WHEN** a run has yet to report usage
- **THEN** the row shows a dash for its cost

### Requirement: Show weekly spend
The history SHALL show the sum of recorded run costs across all harnesses for runs whose creation time is at or after the runner quota window's start and before its reset. The total SHALL be rounded for display after summing the costs.

#### Scenario: Runs inside and outside the window
- **WHEN** run history includes finished runs from inside and outside the current quota window
- **THEN** only finished runs created inside the window contribute, including failures and retry attempts with recorded costs

#### Scenario: No recorded spend
- **WHEN** no run in the current window has reported usage
- **THEN** weekly spend displays $0.00

#### Scenario: Weekly spend cannot be calculated
- **WHEN** the quota window or a required cost for an in-window finished run is unavailable
- **THEN** the weekly spend is shown as unavailable

### Requirement: Export finished runs
Run history SHALL provide an Export action that downloads a UTF-8 CSV of runs with status `done` or `failed` in newest-first order. The header SHALL be `id,label,case,harness,approach,model,status,tests_passed,tests_total,input_tokens,output_tokens,cached_tokens,duration_s,cost_usd`.

#### Scenario: History contains finished and active runs
- **WHEN** the operator selects Export
- **THEN** the browser downloads `runs.csv` with one row per finished run in runner order
- **AND** configuration fields contain the stored IDs
- **AND** numeric cells use raw values without grouping separators, with available USD costs formatted to four decimal places
- **AND** failed runs have empty test counts
- **AND** unavailable metrics are empty and recorded zeros are preserved

#### Scenario: Fields contain CSV delimiters
- **WHEN** a field contains a comma, double quote, carriage return, or line feed
- **THEN** the field is wrapped in double quotes and embedded double quotes are doubled
- **AND** record boundaries use CRLF

#### Scenario: No finished runs
- **WHEN** the operator exports history without any finished runs
- **THEN** the CSV contains the header alone

#### Scenario: History fetch fails
- **WHEN** the runner cannot supply history for the export
- **THEN** the app returns an error instead of an empty CSV
