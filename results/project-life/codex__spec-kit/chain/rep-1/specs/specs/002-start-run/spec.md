# Feature Specification: Start a run

**Status**: Draft  
**Created**: 2026-12-14

## User Scenarios & Testing

### User Story 1 - Start a run from the list (Priority: P1)

An operator opens New run, enters a label, and chooses a case, harness,
approach, and model. Starting the run returns the operator to the list,
where the runner-created run appears.

**Independent Test**: Start a run with a unique label and verify it appears
in the list with the selected configuration.

1. **Given** available choices, **when** the operator opens New run from the
   list, **then** the page shows the label field and all four selectors.
2. **Given** a valid completed form, **when** the operator selects Start run
   and the runner accepts, **then** the app returns to the refreshed list and
   the new run appears.

### User Story 2 - Understand a refusal (Priority: P2)

An operator sees the reason when the runner refuses and can correct the form.

**Independent Test**: Submit a configuration the runner refuses and verify the
runner's message appears while the entered values remain available.

1. **Given** a runner refusal, **when** the response arrives, **then** the
   reason is visible on the form, the inputs are retained, and submission is
   available again.
2. **Given** any required field is missing, **when** the operator attempts to
   start, **then** the page identifies the missing input before submission.

### Edge Cases

- A request in progress prevents repeated submission.
- If choices cannot be loaded, the page explains the problem and offers retry.
- If no response can be confirmed, the page explains that the outcome could
  not be confirmed and retains inputs.

## Requirements

### Functional Requirements

- **FR-001**: Provide a New run link from the run list and a return link on the form.
- **FR-002**: Require a label and selections for case, harness, approach, and model.
- **FR-003**: Populate selectors from the runner catalog. Show only active models for the selected harness.
- **FR-004**: Submit the label and selected configuration to the runner once
  per submission using the one-shot protocol. On acceptance, return to the refreshed run list.
- **FR-005**: Display the runner's refusal reason and preserve all inputs.
- **FR-006**: Explain choice-loading and submission connectivity failures.

### Key Entities

- **Run configuration**: Label, case, harness, approach, and model selected by
  the operator.
- **Run**: Runner-created record displayed in the existing list.

## Success Criteria

### Measurable Outcomes

- **SC-001**: A valid form submission creates one run with the chosen label
  and configuration, visible after returning to the list.
- **SC-002**: Each runner refusal with a supplied reason displays that reason
  and leaves all five inputs intact.

## Assumptions

- The runner owns the catalog and decides whether a configuration can start.
- Background execution and lifecycle display follow existing runner behavior.

## Clarifications

### Session 2026-12-14

- Only active models for the selected harness appear in the model picker.
  Changing the harness clears a model selection that is no longer available.
- Every run started from the page uses the `one-shot` protocol.
