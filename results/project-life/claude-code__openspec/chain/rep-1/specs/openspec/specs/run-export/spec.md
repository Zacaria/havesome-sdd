# run-export Specification

## Purpose

Lets people take the finished runs' numbers into a spreadsheet by downloading them as a CSV file from the run list.

## Requirements

### Requirement: Export button
The home page SHALL show an "Export" button above the run table, next to the "Compare" button. The button SHALL always be enabled. Clicking it SHALL download a file named `runs.csv` built from the runner's current list of runs (`GET /v1/runs`, read when the button is clicked). The export SHALL NOT depend on the "Select" checkboxes.

#### Scenario: Download the file
- **WHEN** the user clicks "Export" on the home page
- **THEN** the browser downloads a file named `runs.csv`

#### Scenario: Selection is ignored
- **GIVEN** only r-0012 is checked on the list
- **WHEN** the user clicks "Export"
- **THEN** the file contains every finished run, not only r-0012

#### Scenario: Runner unreachable
- **GIVEN** the runner cannot be reached
- **WHEN** the user clicks "Export"
- **THEN** no file is downloaded
- **AND** the page shows "Cannot export: the runner is unreachable."

### Requirement: Exported runs
The file SHALL contain one row per finished run, meaning a run whose status is `done` or `failed`. It SHALL contain no other runs. Rows SHALL be ordered newest first by `created_at`, with ties broken by id descending, as on the list. When no run is finished, the file SHALL contain only the header line.

#### Scenario: Only finished runs
- **GIVEN** r-0010 is done, r-0011 failed and r-0012 is in session
- **WHEN** the user exports
- **THEN** the file has rows for r-0011 and r-0010, in that order, and none for r-0012

#### Scenario: Nothing finished
- **GIVEN** no run is done or failed
- **WHEN** the user exports
- **THEN** the file contains only the header line

### Requirement: CSV columns
The first line SHALL be exactly `id,label,case,harness,approach,model,status,tests_passed,tests_total,input_tokens,output_tokens,cached_tokens,duration_s,cost_usd`. Each row SHALL give the run's id, label, config ids (not display names), status, `result.tests` passed and total, `result.cost` tokens and `duration_s`, and its US dollar cost. There SHALL be no date column and no failure-reason column.

#### Scenario: Header line
- **WHEN** the user exports
- **THEN** the file's first line is `id,label,case,harness,approach,model,status,tests_passed,tests_total,input_tokens,output_tokens,cached_tokens,duration_s,cost_usd`

### Requirement: Exported cost
`cost_usd` SHALL be computed like the list's Cost column: tokens × the model's current catalogue prices per million, cached tokens included. It SHALL be written with exactly four decimals.

#### Scenario: Cost with four decimals
- **GIVEN** a finished run on `claude-sonnet` ($3 / $15 / $0.30 per million) with 61234 input, 15120 output and 480000 cached tokens
- **WHEN** the user exports
- **THEN** its `cost_usd` cell reads `0.5545`

#### Scenario: Done run row
- **GIVEN** done run r-0010, labelled "Baseline", on case `toy` with harness `claude-code`, approach `openspec` and model `claude-sonnet`, with 7 of 8 tests passed and 61234 input, 15120 output and 480000 cached tokens over 412 s
- **WHEN** the user exports
- **THEN** its row reads `r-0010,Baseline,toy,claude-code,openspec,claude-sonnet,done,7,8,61234,15120,480000,412,0.5545`

### Requirement: Value formats
Numbers SHALL be written as plain digits, with no thousands separators, currency sign or unit. A value that is missing or unknown SHALL leave its cell empty. This covers `tests_passed` and `tests_total` of a failed run, and `cost_usd` when the model or its price is unknown. A failed run with zero tokens and a known price SHALL show cost `0.0000`.

#### Scenario: Failed run
- **GIVEN** run r-0011 failed in its build phase, so it has no tests and zero tokens
- **WHEN** the user exports
- **THEN** its `tests_passed` and `tests_total` cells are empty
- **AND** its token and duration cells read `0`, and its `cost_usd` reads `0.0000`

#### Scenario: Unknown price
- **GIVEN** a finished run whose model is not in the catalogue
- **WHEN** the user exports
- **THEN** its `cost_usd` cell is empty

### Requirement: CSV encoding
The file SHALL be UTF-8 text without a byte order mark. Fields SHALL be separated by commas and lines SHALL end with CRLF, as in RFC 4180. A value containing a comma, a double quote, a carriage return or a line feed SHALL be enclosed in double quotes, with each double quote inside it doubled. Other values SHALL NOT be quoted.

#### Scenario: Label with a comma and quotes
- **GIVEN** a finished run labelled `Plan, then "fix"`
- **WHEN** the user exports
- **THEN** its label cell reads `"Plan, then ""fix"""`
