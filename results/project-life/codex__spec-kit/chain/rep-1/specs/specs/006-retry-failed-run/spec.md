# Feature Specification: Retry a Failed Run

**Feature**: 006-retry-failed-run  
**Created**: 2026-12-14  
**Status**: Implemented

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Retry a failed run (Priority: P1)

As an operator viewing a failed run, I can select Retry once to start a new attempt with the original label and configuration and open its detail page.

**Independent Test**: Open a failed run, select Retry, and verify that the destination has a new run ID and the same label and configuration.

1. Given a failed run, when Retry succeeds, then the new run opens and the original remains available.
2. Given a run in any other status, when its detail opens, then the Retry action is absent.
3. Given a refused retry, when the request completes, then the source remains visible and the page explains the failure.

### User Story 2 - Trace a retry (Priority: P2)

As an operator, I can navigate from a retry to the run it directly retried and from a source run to its direct retry.

**Independent Test**: Retry a failed run, reload both detail pages, and follow the links in both directions.

### Edge Cases

- A failed retry can itself be retried. Each relationship points to the immediate source. A source with a recorded retry links to it.
- Controls suppress repeated clicks while a retry is pending.
- A missing source or a source whose current status is ineligible cannot start a retry.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Show Retry on failed-run detail pages when no direct retry exists. Enforce eligibility at creation time.
- **FR-002**: Start a distinct run using the source's label and stored configuration.
- **FR-003**: Navigate to the new run after successful creation and surface failures on the source page.
- **FR-004**: Persist direct retry relationships and link the source and retry detail pages.
- **FR-005**: Preserve prior run records and allow one direct retry per failed attempt.

### Key Entities

- **Run**: A distinct execution with an ID, label, configuration, and status.
- **Retry relationship**: A link from a newly created run to its immediate source.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: One click from a failed run starts one new attempt and opens its detail.
- **SC-002**: No run in another status can start a retry.
- **SC-003**: Both detail pages expose the direct relationship after reload.

## Assumptions

- Failed runs are eligible regardless of failure cause. The runner permits one direct retry per attempt.
- Run detail is the entry point for retrying and navigating relationships.
