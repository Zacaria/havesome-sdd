# Feature Specification: Run Failure Alerts

**Feature**: 011-run-failure-alerts  
**Created**: 2026-12-14  
**Status**: Draft

## Clarifications

### Session 2026-12-14

- Q: Which failed runs should trigger an alert in the current browser? → A: Any run in the shared list that the app previously saw in a non-failed state and subsequently sees as failed, regardless of where it was started.

- Q: How long should alerts and dismissals persist? → A: An alert stays until dismissed, on every page and after a reload. A dismissed alert never comes back.

## User Scenarios & Testing

### User Story 1 - Notice a failed run anywhere in the app (Priority: P1)

As someone who started a run, I want to learn promptly when it fails while I am using another page in the app.

**Independent Test**: Navigate away from the Runs page while a run is active. Cause the run to fail and observe the current page without refreshing.

1. **Given** a run is active and I am on any app page, **when** it fails, **then** an alert appears automatically and identifies the failed run.
2. **Given** a run fails while I navigate between app pages, **when** the destination opens, **then** I can see the alert.

### User Story 2 - Open the failed run (Priority: P1)

As a user who sees a failure alert, I want to open the corresponding run to review the failure.

**Independent Test**: Activate the alert's run link and verify that the displayed run matches the alert.

### User Story 3 - Dismiss an alert (Priority: P1)

As a user who has seen a failure alert, I want to dismiss it and continue my work.

**Independent Test**: Dismiss one alert and verify that it disappears without navigating away or hiding other failures.

### Edge Cases

- Several runs can fail close together. Each remains individually actionable.
- A run first observed as failed does not trigger an alert.
- Repeated reports of the same failed status do not create duplicate alerts.
- Temporary connectivity loss preserves an alert already on screen.

## Requirements

### Functional Requirements

- **FR-001**: Show eligible new run failures automatically on every app page.
- **FR-002**: Identify the failed run in each alert and provide a direct link to its detail page.
- **FR-003**: Provide a keyboard-accessible dismissal action for each alert.
- **FR-004**: Announce new failure alerts to assistive technology without taking focus from the current task.
- **FR-005**: Alert on a run only after the app observes it in a non-failed state and subsequently observes it as failed. Use the shared runs list regardless of where the run was started.
- **FR-006 (R11.3)**: Keep each alert available on every page and after reload until dismissed. Persist dismissal so that the same alert never returns.

### Key Entities

- **Run failure alert**: A notice associated with one run ID and linked to its detail page.
- **Dismissal**: A user's action to remove an individual alert.

## Success Criteria

### Measurable Outcomes

- **SC-001**: With a healthy connection, every eligible failure in the acceptance scenarios produces one alert on the next successful status check without a manual refresh.
- **SC-002**: Every alert opens the correct run in one activation.
- **SC-003**: Every alert can be dismissed independently in one activation.

## Assumptions

- Alert history and dismissals are scoped to the current browser profile.
- Alerts appear inside the app while it is open.
- Runs that complete successfully do not produce a failure alert.
