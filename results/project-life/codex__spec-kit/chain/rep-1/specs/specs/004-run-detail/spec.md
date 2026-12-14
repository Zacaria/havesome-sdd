# Feature Specification: A page per run

**Status** Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Inspect a run (Priority: P1)

A user can open a run from the list to see its label, full configuration, current status, and creation time.

**Independent Test** Open a listed run and reload its page. Verify that both views show the selected run and all four requested details.

**Acceptance Scenarios**

1. Given multiple runs, when the user selects one, then its page displays that run's details.
2. Given a run page URL, when the user opens it directly, then the same run is displayed.

### User Story 2 - See a newly started run (Priority: P1)

After successfully starting a run, the user lands on the page for that run.

**Independent Test** Submit a valid configuration and verify the resulting page displays the newly created run.

**Acceptance Scenarios**

1. Given valid input, when the run starts successfully, then the user lands on its detail page.
2. Given a start failure, when the request completes, then the user stays on the form and can retry.

### Edge Cases

- A missing run shows an unavailable state and a link to the run list.
- A failed detail request shows an error and allows retrying.
- Runs created before this feature can be opened through the same list and direct links.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** Every listed run MUST provide a keyboard-accessible link to its own page.
- **FR-002** A run page MUST show the run's label, complete stored configuration, status, and creation time.
- **FR-003** Every run page MUST have a stable URL and provide navigation to the run list.
- **FR-004** Successful creation MUST take the user to the newly created run's page.
- **FR-005** Failed creation MUST keep the user on the form with feedback.
- **FR-006** A missing run and a failed detail request MUST show distinct feedback.

### Key Entities

- **Run** A uniquely identified execution with a label, configuration, status, and creation time.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** Each run can be opened in one action from the list.
- **SC-002** Every successful start leads directly to the new run's details.
- **SC-003** Reloading a run URL shows the same run identity and all requested detail fields.

## Assumptions

- The status reflects the latest data available when the page loads or is refreshed.

## Clarifications

The ambiguity review found no open product decisions. Run URLs use the run's identity so duplicate labels open the correct record. Full configuration includes every stored configuration field, including protocol.
