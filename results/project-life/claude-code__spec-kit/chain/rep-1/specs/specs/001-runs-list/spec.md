# Feature Specification: See all runs (Run control — Ticket 1)

**Feature Branch**: `001-runs-list`
**Created**: 2026-12-13
**Status**: Draft
**Input**: User description: "Run control — Ticket 1: See all runs. As someone who launches runs all week, I want to open Run control and see every run at a glance. The home page lists all runs from the runner, newest first. For each run show its id, label, case, harness, model and where it stands."

## Clarifications

### Session 2026-12-13

- Q: Are case, harness and model shown by name or by id? → A: By name, never by id (PO rule G3; applies to cases, harnesses, approaches and models).
- Q: Should the list refresh itself while open? → A: PO has no preference; decided: yes, it refreshes automatically every few seconds without a page reload.
- Q: What does "where it stands" show? → A: Status only, with labels Queued / Building / In session / Verifying / Done / Failed (PO rule G2). No test counts or phase detail.
- Q: Which other columns? → A: A "Created" column showing when the run was created (PO R1.2 / G4). Attempt/retry info: PO has no preference; decided: not shown in this ticket.
- Q: What if the runner is unreachable? → A: PO has no preference; decided: show a "runner unavailable" message and keep retrying automatically; if runs were already shown, keep showing them with the warning.
- Q: How is the Created time formatted? → A: PO rule G4: `Dec 14, 08:50` (short English month, day, 24-hour time), in UTC.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See every run at a glance (Priority: P1)

Someone who launches benchmark runs all week opens Run control and, on the home page, sees one list containing every run the runner knows about, newest first. Each row tells them the run's id, label, case, harness, model, when it was created and where the run stands.

**Why this priority**: It is the whole ticket: without it people lose track of their runs.

**Independent Test**: Start the runner with its starting history, open the home page, and compare the list against the runner's list of runs (same runs, same order, same values).

**Acceptance Scenarios**:

1. **Given** the runner holds 11 runs, **When** the user opens the home page, **Then** 11 rows are shown, ordered from the most recently created to the oldest.
2. **Given** a run `r-0011` labelled "Security plan" on case Advisory audit with Claude Code / Claude Opus that is done, **When** the home page is shown, **Then** its row shows `r-0011`, "Security plan", "Advisory audit", "Claude Code", "Claude Opus", its creation time and "Done".
3. **Given** a run that is currently in its session phase, **When** the home page is shown, **Then** its row says "In session".
4. **Given** a run that failed, **When** the home page is shown, **Then** its row reads "Failed", visually distinguishable from done and in-progress runs.
5. **Given** the page is open and a run moves from build to session on the runner, **When** a few seconds pass, **Then** its row changes from "Building" to "In session" without a reload, and newly created runs appear at the top.

### Edge Cases

- The runner holds no runs: the page shows an explicit "no runs yet" message instead of an empty table.
- The runner cannot be reached or answers with an error: the page says the runner is unavailable instead of a blank page or a crash, and recovers when the runner is back.
- A label is long (up to 60 characters): it is shown in full or wrapped without breaking the layout.
- A run references a case, harness or model the catalogue does not list: the row falls back to the raw id rather than showing nothing (deprecated models are still listed in the catalogue, so their name is shown).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The home page (`/`) MUST list every run the runner returns, with no paging or filtering in this ticket.
- **FR-002**: Runs MUST be shown newest first (by creation time), matching the runner's order.
- **FR-003**: Each run MUST show: id, label, case, harness, model, created time and status.
- **FR-004**: Status MUST be shown with these labels: queued → "Queued", build → "Building", session → "In session", verify → "Verifying", done → "Done", failed → "Failed". Done, failed and in-progress MUST be visually distinguishable (not by colour alone: the label text is always present).
- **FR-005**: Case, harness and model MUST be shown by their catalogue name (e.g. "Advisory audit", "Claude Code", "Claude Opus"), never by id.
- **FR-006**: The list MUST refresh itself while the page is open (at most 5 seconds between refreshes), so statuses advance and new runs appear without reloading.
- **FR-007**: When the runner is unreachable or errors, the page MUST show a clear message saying so, keep retrying automatically, keep any runs already shown, and clear the message once the runner answers again.
- **FR-008**: When there are no runs, the page MUST say so.
- **FR-009**: The app MUST work with no internet access (no externally hosted assets).
- **FR-010**: The "Created" column MUST show each run's creation time in UTC as `MMM D, HH:mm` with a short English month and 24-hour clock (e.g. `2026-12-14T08:50:00Z` → `Dec 14, 08:50`; `2026-12-09T09:00:00Z` → `Dec 9, 09:00`), regardless of the viewer's time zone.

### Key Entities

- **Run**: one agent (harness + model + approach) working on one benchmark case. Attributes used here: id, label, case, harness, model, creation time, status. Status moves queued → build → session → verify → done or failed.
- **Catalogue entries** (case, harness, model): id plus human-readable name.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With the starting history, 100% of the runner's runs appear on the home page in the same order with the same values.
- **SC-002**: Status changes on the runner show on the open page within 5 seconds.
- **SC-003**: A user can tell whether any given run is done, failed or still going within 5 seconds of opening the page.
- **SC-004**: The home page shows the list within 2 seconds of opening it when the runner is up.
- **SC-005**: With the runner down, the page shows an explanatory message, never a blank page.

## Assumptions

- Single team, internal tool: no login or permissions.
- The runner is the only source of truth; Run control stores nothing of its own in this ticket.
- Starting a run, run details, results and retries are later tickets and out of scope here.
- The list shows status only; results, failure reasons, attempts and retries belong to later tickets.
