# Feature Specification: Compare two runs (Run control — Ticket 7)

**Feature Branch**: `007-compare-runs`

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "Ticket 7 — Compare two runs. I want to put two runs side by side, typically the same case with two approaches. Let me pick two runs from the list and compare them: configuration, score, duration and tokens, with the difference between them. The comparison should have its own link so I can share it."

## Clarifications

### Session 2026-12-13

- Q: How are two runs picked in the list? → A: A checkbox at the start of each row, labelled "Select r-0010" (the row's id), and a "Compare" button above the table, enabled only when exactly two runs are selected (PO). Ticks survive the list's 2 s refresh (PO no preference; decided).
- Q: Which runs can be picked? → A: PO no preference; decided: any run, whatever its status (a run without a result shows "—").
- Q: Which run is `a`, which is `b`? → A: `a` = the older run (smaller id), `b` = the newer (PO). No swap action (PO no preference; decided: none).
- Q: What is the comparison's address? → A: `/compare?a=<id>&b=<id>`, e.g. `/compare?a=r-0003&b=r-0007` (PO). A shared link is shown in the order it names.
- Q: What does the comparison show? → A: One table. Header row: an empty cell, the two ids, then "Difference". Rows in this order: Label, Case, Harness, Approach, Model, Tests, Duration, Input tokens, Output tokens. No Run, Status, Score, Cached tokens, Protocol or cost row (PO).
- Q: How are values and differences written? → A: Tests "7/8", difference in passed tests ("-4"). Duration = the session's `duration_s` in the duration rule G5 ("30s", "4m 00s"). Tokens comma-formatted ("36,452"). Difference = b − a; positive values carry "+", negatives "-", zero is "0"; no percentage (PO). No colour-coding, no highlight of differing configuration (PO no preference; decided: none).
- Q: What if a value is missing? → A: A run without a result shows "—"; the Difference cell is empty for Label/Case/Harness/Approach/Model and whenever one side is "—" (PO).
- Q: Missing/duplicate/unknown ids, live refresh, entry from the run page? → A: PO no preference; decided: missing `a`/`b` or the same id twice → page "Pick two different runs to compare." (400); unknown id → "Run not found" page (404, as the run page); runner unreachable → "Can't reach the runner. Retrying…" (as the run page). The page refreshes every 2 s until both runs are done or failed, like the run page. The list is the only entry point.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Pick two runs from the list and compare them (Priority: P1)

From the runs list, the user ticks two runs and presses "Compare"; the comparison table shows the two runs side by side with the difference.

**Why this priority**: It is the core of the ticket.

**Independent Test**: With the runner on its starting history, tick two finished runs, press "Compare", land on `/compare?a=<older>&b=<newer>` and check each cell against the runner's data.

**Acceptance Scenarios**:

1. **Given** the runs list, **When** it shows, **Then** each row starts with a checkbox labelled "Select <id>" and a "Compare" button sits above the table, disabled.
2. **Given** exactly two runs ticked, **When** the user looks, **Then** "Compare" is enabled; with 0, 1 or 3+ ticked it is disabled.
3. **Given** r-0007 and r-0003 ticked (in any order), **When** the user presses "Compare", **Then** the browser opens `/compare?a=r-0003&b=r-0007`.
4. **Given** two ticked runs, **When** the list refreshes, **Then** they stay ticked.
5. **Given** the comparison of two done runs, **When** it shows, **Then** the header reads "", a's id, b's id, "Difference" (ids linked to the run pages) and the rows are Label, Case, Harness, Approach, Model, Tests, Duration, Input tokens, Output tokens, in that order.
6. **Given** a with 7/8 tests and b with 3/8, **Then** the Tests difference reads "-4"; **given** a 240 s and b 412 s, **Then** Duration reads "4m 00s", "6m 52s", difference "+2m 52s"; **given** equal values, **Then** the difference reads "0".
7. **Given** input tokens 36452 and 61234, **Then** they read "36,452" and "61,234", difference "+24,782".
8. **Given** Label/Case/Harness/Approach/Model rows, **Then** their Difference cell is empty.

### User Story 2 - Share the comparison by its link (Priority: P2)

**Independent Test**: Open `/compare?a=r-0003&b=r-0007` directly in a fresh browser; the same table shows.

**Acceptance Scenarios**:

1. **Given** a comparison address, **When** someone opens it, **Then** the same two runs are compared, `a` in the first column.
2. **Given** an address with an unknown id, **Then** the "Run not found" page shows (404).
3. **Given** an address missing `a` or `b`, or with the same id twice, **Then** "Pick two different runs to compare." shows (400).

### User Story 3 - Compare runs that are not finished or failed (Priority: P3)

**Acceptance Scenarios**:

1. **Given** a run without a result (not finished), **Then** its Tests, Duration, Input tokens and Output tokens read "—" and their Difference cells are empty.
2. **Given** a failed run (result with no tests), **Then** its Tests reads "—", Tests difference is empty, and its Duration and tokens show from its result.
3. **Given** one run not finished, **When** the page is open, **Then** it refreshes every 2 s until both runs are done or failed.

### Edge Cases

- Same id twice, or a missing parameter → "Pick two different runs to compare."
- Runner unreachable → "Can't reach the runner. Retrying…".
- A ticked run that disappears from the list is unticked.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each runs-list row MUST start with a checkbox labelled "Select <id>"; a "Compare" button above the table MUST be enabled only when exactly two runs are selected.
- **FR-002**: "Compare" MUST open `/compare?a=<older id>&b=<newer id>` (older = smaller id). Ticks MUST survive the list refresh.
- **FR-003**: `/compare?a=<id>&b=<id>` MUST show one table: header (empty cell, a's id, b's id, "Difference"; ids linked to run pages), rows Label, Case, Harness, Approach, Model, Tests, Duration, Input tokens, Output tokens.
- **FR-004**: Tests MUST read "passed/total"; Duration MUST be the result's `duration_s` in rule G5; tokens MUST be comma-formatted.
- **FR-005**: Difference MUST be b − a for Tests (passed), Duration and tokens, signed "+"/"-", "0" when equal, no percentage; empty for Label/Case/Harness/Approach/Model and when either side is "—".
- **FR-006**: A missing value MUST read "—".
- **FR-007**: Missing/duplicate ids → 400 "Pick two different runs to compare."; unknown id → 404 "Run not found"; runner unreachable → "Can't reach the runner. Retrying…".
- **FR-008**: The comparison MUST refresh every 2 s until both runs are done or failed.

### Key Entities

- **Comparison**: ordered pair (a, b) of runs, from the address.
- **Comparison row**: caption, a's value, b's value, difference.

## Success Criteria *(mandatory)*

- **SC-001**: From the list, two ticks and one press open the comparison.
- **SC-002**: A comparison address opened in a fresh browser shows the same table, every time.
- **SC-003**: Every value and difference matches the runner's data and the formats above.

## Assumptions

- Data comes from the runner's run objects (`label`, `config`, `result.tests`, `result.cost`); no new runner route.
- No accounts: anyone with the link can open it, like the other pages.
- Run ids sort by age (`r-0003` older than `r-0007`).
