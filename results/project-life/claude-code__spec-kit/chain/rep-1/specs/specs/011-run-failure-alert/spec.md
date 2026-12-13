# Feature Specification: Alert when a run fails (Run control — Ticket 11)

**Feature Branch**: `011-run-failure-alert`

**Created**: 2026-12-13

**Status**: Clarified

**Input**: User description: "Ticket 11 — Tell me when a run fails. I start a run and go do something else. When it fails I want to know right away, wherever I am in the app. Show an alert as soon as a run fails, with a way to open that run. I can dismiss it."

## Clarifications

### Session 2026-12-13

- Q: Which failed runs should raise an alert? → A: Any run that fails while a Run control page is open in this browser; runs already failed before then get no alert.
- Q: How do alerts appear when several runs fail? → A: One alert per failed run, each with its own "Open run" link and "Dismiss" button (PO R11.1); placement left to the team (stacked in a fixed corner of the page, newest on top).
- Q: What does each alert say? → A: Exactly as R11.1: `r-0012 "Mini plan" failed: <reason>` — id, label in quotes, "failed: " and the runner's failure reason.
- Q: Is the alert also shown on the failed run's own page? → A: Yes — on every page (R11.1), no exception for the run's own page.
- Q: Does opening the run from the alert clear it? → A: No (R11.3): an alert stays until dismissed; opening the run is not dismissing it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Be alerted when a run fails, on any page (Priority: P1)

The user starts a run and moves on to another page of Run control (the runs list, another run, the new-run form, settings, a comparison). When the run fails, an alert appears on the page they are on, naming the run, without them reloading anything.

**Why this priority**: This is the whole point of the ticket — learning about a failure without watching the run.

**Independent Test**: With Run control open on any page, make a running run fail on the runner; within a few seconds an alert naming that run appears on the current page.

**Acceptance Scenarios**:

1. **Given** the user is on any Run control page and a run is in progress, **When** the run fails, **Then** within a few seconds an alert appears on that page reading e.g. `r-0012 "Mini plan" failed: Tests did not pass`, with "Open run" and "Dismiss".
2. **Given** an alert is showing, **When** the user looks at it, **Then** it stays on screen until they dismiss it — opening the run does not remove it, and it does not disappear by itself.
3. **Given** a run that was already failed before the user opened the app, **When** the user opens any page, **Then** no alert is shown for it.
4. **Given** the runner cannot be reached, **When** the app keeps checking, **Then** no alert is invented and checking resumes once the runner answers again.

---

### User Story 2 - Open the failed run from the alert (Priority: P1)

From the alert the user opens the failed run's page in one click.

**Why this priority**: Knowing a run failed is only useful if the user can go and see why.

**Independent Test**: Click the link in a failure alert; the failed run's page opens.

**Acceptance Scenarios**:

1. **Given** a failure alert for run r-0012, **When** the user clicks its link, **Then** the page of r-0012 opens and the alert for r-0012 is still shown there (R11.3) until the user dismisses it.

---

### User Story 3 - Dismiss the alert (Priority: P1)

The user dismisses an alert they have seen; it goes away and does not come back, including after moving to another page.

**Why this priority**: An alert that cannot be dismissed, or keeps coming back, gets in the way.

**Independent Test**: Dismiss an alert, then move to another page; the alert does not reappear.

**Acceptance Scenarios**:

1. **Given** a failure alert is showing, **When** the user dismisses it, **Then** it disappears.
2. **Given** an alert was dismissed, **When** the user navigates to another page or reloads, **Then** it is not shown again.
3. **Given** an alert is showing and not dismissed, **When** the user navigates to another page, **Then** the alert is still shown there.

---

### Edge Cases

- Several runs fail close together: each failed run gets its own alert, each with its own "Open run" link and "Dismiss" button, stacked newest on top.
- The runner gives no failure reason: the alert reads `r-0012 "Mini plan" failed.` (assumption).
- The user is already on the failed run's own page: the alert is shown there too, like on every other page (R11.1).
- A failed run is retried: the original failure was already alerted; the retry is a new run and alerts on its own if it fails.
- Several Run control tabs open: dismissing in one tab need not instantly remove it from another, but it does not come back on the next page load.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every Run control page MUST watch for runs failing while a Run control page is open in this browser (any run, whoever started it) and show a failure alert within 5 seconds of the runner reporting a run as failed.
- **FR-002**: The alert text MUST be `<id> "<label>" failed: <reason>` (R11.1), or `<id> "<label>" failed.` when the runner gives no reason.
- **FR-003**: The alert MUST contain an "Open run" link that opens the failed run's page.
- **FR-004**: The alert MUST have a "Dismiss" button; dismissing removes it.
- **FR-005**: A dismissed alert MUST NOT be shown again in this browser, on any page or after a reload.
- **FR-006**: An alert not yet dismissed MUST still be shown after navigating to another page of the app.
- **FR-007**: The alert MUST stay until dismissed (R11.3): no auto-hide, and opening the run does not dismiss it.
- **FR-008**: A run MUST be alerted at most once per failure.
- **FR-009**: The alert MUST be announced to assistive technology and the dismiss control reachable by keyboard.
- **FR-010**: If the runner is unreachable, no alert is shown or removed because of that; watching continues.

### Key Entities

- **Failure alert**: one failed run (id, label, failure reason) the user has not dismissed yet.
- **Seen failures**: run ids already alerted, and which of them were dismissed, in this browser.

## Success Criteria *(mandatory)*

- **SC-001**: On any page, a run failure is shown to the user within 5 seconds, without a reload.
- **SC-002**: From the alert, the failed run's page is one click away.
- **SC-003**: After dismissing, the same failure is never shown again in that browser.
- **SC-004**: No alert is shown for a run that did not fail.

## Assumptions

- Run control has no users or accounts: every run the runner reports is "mine"; all runs are watched, not only ones started from this browser.
- A failure that happened while no Run control page was open in this browser is not alerted (it is visible in the runs list as before).
- Alerts live inside Run control pages; no operating-system/browser notifications.
- Dismissed state is kept in this browser (like the quota limits of Ticket 9).
- Alerts sit stacked in a fixed corner of every page, above the content, newest on top.
