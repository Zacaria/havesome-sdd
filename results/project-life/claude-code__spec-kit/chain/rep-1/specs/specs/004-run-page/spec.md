# Feature Specification: A page per run (Run control — Ticket 4)

**Feature Branch**: `004-run-page`

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "Ticket 4 — A page per run. Each run gets its own page. Clicking a run in the list opens its page with the label, the full configuration, the status and when it was created. When I start a run, take me straight to its page instead of the list."

## Clarifications

### Session 2026-12-13

- Q: What exactly does the run's page show? → A: Heading = the run label. Then, each with its caption, in this order: 'Run' (the id), 'Case', 'Harness', 'Approach', 'Model', 'Status', 'Created'. Nothing else: no protocol, attempt, phases, failure reason or result (PO).
- Q: Does the run's page follow the status live? → A: PO has no preference; decided: yes, it refreshes like the runs list (every few seconds), keeping the last values and showing the "Can't reach the runner. Retrying…" banner if the runner drops.
- Q: What is the page address? → A: `/runs/<id>` (PO).
- Q: What in the list is clickable? → A: Only the run id and the label are links to the run page, not the whole row (PO).
- Q: What is the page title? → A: The run label (PO).
- Q: Unknown run? → A: 'Run not found' with a link back to 'Runs' (PO).
- Q: Runner down when the page first opens? → A: PO has no preference; decided: the page says "Can't reach the runner. Retrying…" (same banner as the list) and fills in once the runner answers.
- Q: Where do I land after starting a run? → A: On the new run's page (PO). No extra confirmation message (PO: no preference; decided none).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Open a run's page from the list (Priority: P1)

Someone following benchmark runs clicks a run's id or label in the runs list and lands on a page dedicated to that run, showing its label, configuration, status and creation time.

**Why this priority**: It is the core of the ticket: one place to read one run.

**Independent Test**: With the runner on its starting history, open the list, click a run's label, and check the page at `/runs/<id>` shows exactly that run's values.

**Acceptance Scenarios**:

1. **Given** the runs list shows run `r-0012`, **When** the user clicks its id or its label, **Then** the page `/runs/r-0012` opens. Other cells of the row are not links.
2. **Given** the page of a run, **When** it loads, **Then** its title and heading are the run's label, followed by the captions 'Run', 'Case', 'Harness', 'Approach', 'Model', 'Status', 'Created' in that order, with the run id, the case/harness/approach/model names (never ids), the status label (as in the list) and the creation time (as in the list).
3. **Given** the page of a run, **When** the user looks for anything else (protocol, attempt, phases, failure, result), **Then** none of it is shown.
4. **Given** a run's page is open and the run moves to another status, **When** a few seconds pass, **Then** the shown status updates without reloading the page.

### User Story 2 - Land on the new run's page after starting it (Priority: P1)

After pressing "Start run", the user goes straight to the new run's page instead of the runs list.

**Why this priority**: Explicitly requested.

**Independent Test**: Start a run with valid values and check the browser ends on `/runs/<new id>` showing those values and status Queued.

**Acceptance Scenarios**:

1. **Given** a valid New run form, **When** the user presses "Start run", **Then** the user lands on the new run's page, showing the label and choices they entered and status Queued.
2. **Given** the runner refuses or is unreachable, **When** the user presses "Start run", **Then** behaviour is unchanged from Ticket 2 (stay on the form with the message).

### Edge Cases

- Unknown run id at `/runs/<id>`: a 'Run not found' page with a link back to 'Runs' (the list).
- Runner unreachable when the page opens: "Can't reach the runner. Retrying…" is shown instead of empty values; the page fills in once the runner answers.
- Runner drops while the page is open: last values stay, the same banner shows, and it hides when the runner is back.
- A configuration value has no name in the catalogue: its id is shown as a fallback, as in the list.
- Ids or labels containing special characters are shown as text, never interpreted as markup; ids are encoded in links.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each run MUST have its own page at `/runs/<id>`.
- **FR-002**: In the runs list, the run id and the label (only) MUST link to that run's page; this keeps working after the list refreshes live.
- **FR-003**: The run's page title and heading MUST be the run's label.
- **FR-004**: The run's page MUST show, each with its caption and in this order: 'Run' (id), 'Case', 'Harness', 'Approach', 'Model', 'Status', 'Created'; and nothing else about the run.
- **FR-005**: Case, harness, approach and model MUST be shown by name, falling back to the id only when the catalogue has no name; status and creation time use the list's labels and format.
- **FR-006**: The run's page MUST refresh its values every few seconds while open, like the list.
- **FR-007**: After a successful start, the user MUST be taken to the new run's page.
- **FR-008**: An unknown run MUST show 'Run not found' with a link back to 'Runs'; an unreachable runner MUST show "Can't reach the runner. Retrying…" instead of empty values.

### Key Entities

- **Run**: id, label, configuration (case, harness, approach, model), status, creation time — as held by the runner.
- **Catalogue**: the runner's cases, harnesses, approaches and models, used to turn ids into names.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From the runs list, a user reaches any run's page in one click.
- **SC-002**: After starting a run, the user sees that run's page with no extra navigation.
- **SC-003**: Every value on the run's page matches what the runner holds; 100% of configuration values the catalogue knows are shown by name.
- **SC-004**: A status change on the runner shows on an open run page within about 5 seconds.
- **SC-005**: Opening an unknown run address never shows a blank or technical error page.

## Assumptions

- The runner already exposes a single run by id (404 when unknown); nothing new is needed on the runner.
- No authentication, as for the rest of the app.
- Actions on a run (retry) and the run's results are out of scope for this ticket.
