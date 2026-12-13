# Feature Specification: Retry a failed run (Run control — Ticket 6)

**Feature Branch**: `006-retry-failed-run`

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "Ticket 6 — Retry a failed run. Runs fail, often because of the infrastructure. I want to try again in one click. A failed run's page offers \"Retry\". It starts the same run again and takes me to the new one. I want to see which run is a retry of which."

## Clarifications

### Session 2026-12-13

- Q: How does a retry's page show which run it retries? → A: A row captioned "Retry of", reading "Retry of r-0006" with the id linked to the original run's page (PO R6.2).
- Q: How does a retried run's page point to its retry? → A: "Retried as r-0007", with the id linked to the retry's page (PO R6.2; not "Retried by"). No "Retry" button then.
- Q: Does the runs list show the link? → A: No retry-of link in the list. A run whose attempt is above 1 shows "(attempt N)" after its label, e.g. "openspec after the prompt fix (attempt 2)" (PO R6.3).
- Q: Where is the "Retry" button and what does it show while working? → A: PO has no preference; decided: under the "Reason: …" line of the failed run's timeline; while the request is under way it is disabled and reads "Retrying…".
- Q: How are refusals shown? → A: As in R2.5: the runner's message as is, in an alert (`role="alert"`), staying on the page (PO). Unreachable runner: PO has no preference; decided: alert "Can't reach the runner. The run was not retried." (mirrors the New run form's wording).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Retry a failed run in one click (Priority: P1)

Someone looking at a failed run's page presses "Retry". A new run with the same label and configuration starts, and the user lands on the new run's page.

**Why this priority**: It is the core of the ticket: try again without re-typing the run.

**Independent Test**: With the runner on its starting history, open the page of a failed run that was never retried, press "Retry", and check the browser ends on `/runs/<new id>` showing the same label, case, harness, approach and model, status Queued.

**Acceptance Scenarios**:

1. **Given** the page of a failed run that was never retried, **When** it shows, **Then** a "Retry" button is offered under the "Reason: …" line.
2. **Given** that page, **When** the user presses "Retry" once, **Then** exactly one new run is started with the same label and configuration, and the browser goes to the new run's page.
3. **Given** the page of a run that is queued, building, in session, verifying or done, **When** it shows, **Then** no "Retry" button is offered.
4. **Given** a run in progress whose page is open, **When** the run fails, **Then** the "Retry" button appears without reloading the page.
5. **Given** the user pressed "Retry", **When** the request is under way, **Then** the button is disabled and reads "Retrying…" (no double retry).
6. **Given** the runner refuses the retry (run not failed, already retried), **When** the user presses "Retry", **Then** the user stays on the page and the runner's message is shown as is in an alert (`role="alert"`); no run is created.
7. **Given** the runner cannot be reached, **When** the user presses "Retry", **Then** the user stays on the page, an alert reads "Can't reach the runner. The run was not retried.", and the button is usable again.

### User Story 2 - See which run is a retry of which (Priority: P1)

Looking at a run, the user can tell whether it is a retry of an earlier run and whether it has itself been retried, and can move between the two.

**Why this priority**: Explicitly requested; without it retries are indistinguishable from fresh runs with the same label.

**Independent Test**: Retry a failed run; on the new run's page, find a link to the original; on the original's page, find a link to the retry.

**Acceptance Scenarios**:

1. **Given** the page of a run that is a retry, **When** it shows, **Then** a row captioned "Retry of" reads "Retry of r-0006", the id linking to `/runs/r-0006`.
2. **Given** the page of a failed run that has been retried, **When** it shows, **Then** it reads "Retried as r-0007", the id linking to `/runs/r-0007`, and offers no "Retry" button.
3. **Given** the runs list, **When** a run's attempt is above 1, **Then** its label is followed by "(attempt N)" (e.g. "(attempt 2)"); runs on attempt 1 show their label alone; the list shows no retry-of link.
4. **Given** a run that is neither a retry nor retried, **When** its page shows, **Then** neither "Retry of" nor "Retried as" appears.

### Edge Cases

- A run that was already retried (by someone else, or in another tab): no "Retry" button once the page knows; if pressed before the page refreshed, the runner's refusal is shown and the page then shows the link to the existing retry.
- A retry of a retry: a failed retry can itself be retried; each run shows only its direct original and its direct retry.
- Runner down when "Retry" is pressed: alert "Can't reach the runner. The run was not retried."; no run is created; the button becomes usable again.
- Without JavaScript, "Retry" still works as a plain form submission (same outcomes, page reload instead of in-place update).
- The original run's model has since been deprecated: the runner decides; any refusal is shown as is.
- The weekly quota: not checked (consistent with earlier tickets: the runner does not check it and the app has no quota rule yet).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The page of a failed run that has not been retried MUST offer a "Retry" button, placed under the "Reason: …" line; no other run page offers it.
- **FR-002**: "Retry" MUST start, in one action with no confirmation step, a new run with the same label and configuration as the failed run, recorded by the runner as a retry of it.
- **FR-003**: After a successful retry the user MUST land on the new run's page.
- **FR-004**: While a retry request is under way, the button MUST be disabled and read "Retrying…".
- **FR-005**: If the runner refuses the retry, the user MUST stay on the page, which shows the runner's message as is in an alert (`role="alert"`). If the runner cannot be reached, the alert MUST read "Can't reach the runner. The run was not retried." No run is created in either case.
- **FR-006**: A run that is a retry MUST show, on its page, a row captioned "Retry of" reading "Retry of <id>", the id linked to the original run's page.
- **FR-007**: A run that has been retried MUST show, on its page, "Retried as <id>", the id linked to the retry's page, instead of the "Retry" button.
- **FR-009**: In the runs list, a run whose attempt is above 1 MUST show "(attempt N)" after its label; attempt 1 shows nothing extra. The list shows no retry-of link.
- **FR-008**: The run page's live refresh (every 2 s until done or failed) MUST also bring in the "Retry" action when a run fails while the page is open.

### Key Entities

- **Run**: gains its retry links as provided by the runner — the run it retries (if any), the run that retried it (if any) and its attempt number.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From a failed run's page, the user reaches a newly started identical run's page with a single click.
- **SC-002**: Pressing "Retry" never creates more than one new run per failed run.
- **SC-003**: From any run that is part of a retry chain, the user reaches the run before or after it in one click.

## Assumptions

- "The same run" = same label and configuration (case, harness, approach, model, protocol); the runner creates it and links both runs.
- Anyone using the app may retry; there are no user accounts (as in earlier tickets).
- Only failed runs can be retried, and only once each (runner rule); a failed retry can be retried in turn.
- No quota check (out of scope, as in tickets 2 and 3).
