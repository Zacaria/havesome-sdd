# Feature Specification: Start a run (Run control — Ticket 2)

**Feature Branch**: `002-start-run`

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "Ticket 2 — Start a run. I want to start a run from the app instead of calling the API by hand. Add a "New run" page reachable from the list. I give the run a label and pick the case, the harness, the approach and the model, then press "Start run". The run starts on the runner and shows up in the list. If the runner refuses, tell me why."

## Clarifications

### Session 2026-12-13

- Q: Must the app block or warn when a run would push the harness over its weekly quota? → A: PO has no preference; decided: out of scope for this ticket (no quota check or estimate on the form).
- Q: How are deprecated models shown in the model choice? → A: Not shown at all (PO R2.2).
- Q: Where does the user land after a successful start? → A: Back on the runs list, where the new run is the first row; no highlight or extra confirmation (PO R2.4).
- Q: How are refusals worded? → A: Stay on the form and show the runner's message as is, in an alert; nothing is created (PO R2.5).
- Q: What does the form show when it opens? → A: Defaults already chosen: the first case, harness, approach and model of the runner's lists (PO R2.3). No other rules beyond G2–G4 (names, never ids).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Start a run from a form (Priority: P1)

Someone who launches benchmark runs opens Run control, follows a "New run" link from the runs list, types a label, picks a case, a harness, an approach and a model, and presses "Start run". The run is created on the runner and they see it in the runs list.

**Why this priority**: It is the whole ticket: it replaces hand-written calls to the runner.

**Independent Test**: With the runner on its starting history, open the list, follow "New run", fill the form with valid choices, press "Start run", and check the new run exists on the runner with exactly those values and appears in the list.

**Acceptance Scenarios**:

1. **Given** the runs list is shown, **When** the user looks at the page, **Then** a "New run" link is visible and leads to the New run page.
2. **Given** the New run page, **When** it loads, **Then** it offers a label field and choices of case, harness, approach and model, each listed by name (never by id), taken from the runner's catalogue, with the first case, first harness, first approach and first (active) model of that harness already selected.
3. **Given** a label "openspec after the prompt fix", case Bill splitter, harness Codex, approach OpenSpec, model GPT Codex, **When** the user presses "Start run", **Then** the runner holds a new queued run with that label and config, and the user is back on the runs list with the new run as the first row.
4. **Given** a harness is chosen, **When** the user opens the model choice, **Then** only the active models of that harness are offered; deprecated models (e.g. Claude Sonnet (legacy)) never appear.

### User Story 2 - Understand a refusal (Priority: P1)

When the runner refuses to start the run, the user stays on the form and sees the runner's own message in an alert, without losing their input.

**Why this priority**: Explicitly requested; without it the user is back to reading raw API errors.

**Independent Test**: Submit a request the runner refuses (e.g. a model of another harness or a deprecated model, sent past the page) and check the runner's message is shown in an alert, the form keeps the values entered, and no run is created.

**Acceptance Scenarios**:

1. **Given** the runner refuses the request (e.g. `model_deprecated`), **When** the user presses "Start run", **Then** the New run page is shown again with the runner's message, as is, in an alert, every value entered kept, and no run created.
2. **Given** the runner is unreachable, **When** the user presses "Start run", **Then** the page says the runner could not be reached and the run was not started, keeping the values entered.
3. **Given** the label is empty or longer than 60 characters, **When** the user presses "Start run", **Then** no run is created and the user is told why (the browser's required/length check, or the runner's `invalid_label` message if the request reaches it).

### Edge Cases

- The runner is unreachable when the New run page opens: the page says so instead of showing empty choices, and lets the user retry.
- The user double-clicks "Start run": only one run is created.
- Deprecated models are never offered (R2.2); if one is sent anyway, the runner's refusal is shown as is.
- Weekly quota: the runner does not check it; a quota check/estimate is out of scope for this ticket.
- A harness has no active model: the model choice is empty and the runner's refusal (`invalid_model`) is shown if submitted.
- Changing the harness after picking a model of another harness clears or replaces the model choice so a mismatched pair is never sent.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The runs list MUST show a "New run" link leading to the New run page.
- **FR-002**: The New run page MUST provide a label text field and choices for case, harness, approach and model, filled from the runner's catalogue and shown by name (PO rule G3).
- **FR-003**: The model choice MUST only offer active models belonging to the selected harness; deprecated models MUST never be offered (R2.2).
- **FR-003a**: The form MUST open with the first case, first harness, first approach (in the runner's list order) and the first active model of that harness selected; the label starts empty (R2.3). Changing the harness MUST select the first active model of the new harness.
- **FR-004**: The label field MUST be required and limited to 60 characters.
- **FR-005**: Pressing "Start run" MUST ask the runner to create the run with exactly the entered label and selected case, harness, approach and model.
- **FR-006**: On success, the user MUST be taken back to the runs list, where the new run is the first row (R2.4).
- **FR-007**: When the runner refuses (any 4xx), the user MUST stay on the New run page, which MUST show the runner's `message` as is in an alert (`role="alert"`) and MUST keep all entered values; no run is created (R2.5).
- **FR-008**: When the runner cannot be reached, the page MUST say the run was not started because the runner is unavailable, and keep entered values.
- **FR-009**: A single press of "Start run" MUST create at most one run, even if pressed repeatedly while the request is in progress.
- **FR-010**: The page MUST work with no internet access (no externally hosted assets), and MUST keep working without JavaScript for the basic submit flow.

### Key Entities

- **New-run request**: label (1–60 chars) plus config: case, harness, approach, model (ids from the catalogue).
- **Catalogue**: cases, harnesses, approaches, models (models belong to a harness and are active or deprecated).
- **Refusal**: a reason code, a message and optionally the field concerned.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user starts a run from the list in under 30 seconds without touching the API.
- **SC-002**: 100% of the runner's refusals show the runner's message on the form, never a blank page or a lost form.
- **SC-003**: The new run is visible in the runs list within 5 seconds of pressing "Start run".
- **SC-004**: No mismatched harness/model pair can be submitted from the form.

## Assumptions

- Single team, internal tool: no login or permissions.
- The runner is the only source of truth; Run control stores nothing of its own.
- Protocol is left to the runner default (`one-shot`); not offered on the form.
- Retries, run details, results, and cost/quota estimates/checks are later tickets.
