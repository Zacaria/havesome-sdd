# Feature Specification: Export finished runs as CSV (Run control — Ticket 12)

**Feature Branch**: `012-export-runs-csv`

**Created**: 2026-12-13

**Status**: Clarified

**Input**: User description: "Ticket 12 — Export the results. I want to work on the numbers in a spreadsheet. Add an "Export" button on the list that downloads the finished runs as a CSV file."

## Clarifications

### Session 2026-12-13

- Q: Which runs count as "finished"? → A: Done and Failed runs (anything that has stopped); Queued, Building, In session and Verifying runs are left out.
- Q: Which columns, order, header names? → A: Exactly, header row verbatim: `id,label,case,harness,approach,model,status,tests_passed,tests_total,input_tokens,output_tokens,cached_tokens,duration_s,cost_usd`. Ids (not display names) for case/harness/approach/model; raw numbers without separators; `cost_usd` with four decimals; a failed run leaves `tests_passed` and `tests_total` empty; values with a comma or quote are quoted per RFC 4180. No Created, Attempt, Retry of or Failure reason columns. Example row: `r-0008,Brownfield spec-kit,brownfield,claude-code,spec-kit,claude-opus,done,29,30,198010,31727,1260737,2035,7.2408`.
- Q: File name? → A: Always `runs.csv`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Download finished runs as a spreadsheet file (Priority: P1)

From the runs list, the user clicks "Export" and their browser downloads a CSV file holding one row per finished run, with a header row, that opens directly in a spreadsheet application with every value in its own column.

**Why this priority**: This is the whole ticket: getting the run results out of the app to work on the numbers elsewhere.

**Independent Test**: With a mix of finished and unfinished runs on the list, click "Export", open the downloaded file in a spreadsheet, and check it has exactly the finished runs with the agreed columns.

**Acceptance Scenarios**:

1. **Given** the runs list shows finished and still-running runs, **When** the user clicks "Export", **Then** a CSV file downloads containing a header row and one row per finished run, and no row for queued or in-progress runs.
2. **Given** a finished run whose label contains a comma, a double quote or a line break, **When** it is exported, **Then** the spreadsheet shows the label unchanged in a single cell.
3. **Given** a finished run with no known cost or no result numbers, **When** it is exported, **Then** those cells are empty (not "—", not 0).
4. **Given** a failed run, **When** it is exported, **Then** its `tests_passed` and `tests_total` cells are empty and its status cell reads `failed`.
5. **Given** run r-0008 (done, Claude Opus, 29/30 tests, 198010 input, 31727 output, 1260737 cached tokens, 2035 s), **When** it is exported, **Then** its row reads exactly `r-0008,Brownfield spec-kit,brownfield,claude-code,spec-kit,claude-opus,done,29,30,198010,31727,1260737,2035,7.2408`.
6. **Given** there are no finished runs, **When** the user clicks "Export", **Then** the file downloads with only the header row.

### Edge Cases

- The runner is unavailable when Export is clicked: no file (or a broken file) is downloaded; the user is told the export failed.
- Non-ASCII characters in labels (accents, emoji) are written as UTF-8 unchanged.
- A run finishes between the list refresh and the click: the export reflects the runner's state at click time.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The runs list MUST show an "Export" button.
- **FR-002**: Clicking "Export" MUST download a CSV file without leaving the list page.
- **FR-003**: The file MUST contain one row per finished run, where finished means status Done or Failed; runs in any other status MUST NOT appear.
- **FR-004**: The file MUST start with exactly this header row: `id,label,case,harness,approach,model,status,tests_passed,tests_total,input_tokens,output_tokens,cached_tokens,duration_s,cost_usd`, and each data row MUST have these 14 values in that order.
- **FR-004a**: `case`, `harness`, `approach` and `model` MUST be the runner's ids (e.g. `claude-opus`), not display names; `status` MUST be the runner's status id (`done` or `failed`).
- **FR-004b**: `cost_usd` MUST be the run's cost (input × input price + output × output price + cached × cached-input price, per million tokens, using the model's catalogue prices) rounded half up to four decimals and always written with four decimals (e.g. `7.2408`, `0.5000`); empty when the cost is unknown.
- **FR-004c**: For a failed run, `tests_passed` and `tests_total` MUST be empty; its token, duration and cost cells are filled when known, empty otherwise.
- **FR-005**: Numbers MUST be written as raw values (no currency symbols, no thousands separators, `.` as decimal point).
- **FR-006**: Values containing a comma, double quote, CR or LF MUST be enclosed in double quotes with inner double quotes doubled (RFC 4180); other values MUST be written unquoted.
- **FR-007**: Unknown values MUST be written as empty cells.
- **FR-008**: The downloaded file MUST be named `runs.csv`.
- **FR-009**: Rows MUST be in the same order as the list (newest first).
- **FR-010**: If the export cannot be produced (runner unavailable), the user MUST see an error message and no partial file is downloaded.

### Key Entities

- **Exported run row**: one Done/Failed run as 14 cells: id, label, config ids (case, harness, approach, model), status, test counts, token counts, session duration, cost.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From the runs list, the user gets the file in one click.
- **SC-002**: The file opens in common spreadsheet applications with 100% of values in their correct column and no manual import settings.
- **SC-003**: Every numeric column can be summed or averaged in the spreadsheet without editing any cell.
- **SC-004**: The exported row count equals the number of finished runs known to the runner at click time.

## Assumptions

- The export covers all finished runs known to the runner, not only the ones ticked for comparison.
- No access control: anyone who can see the list can export it (same as the rest of the app).
- UTF-8 encoding without byte-order mark, so the header row is byte-for-byte as specified; lines end with CRLF (RFC 4180).
- No formula neutralisation: values are written exactly as stored (PO asked for RFC 4180 quoting only).
- `cost_usd` in the export has four decimals while the list's Cost column stays rounded to the cent (Ticket 10).
