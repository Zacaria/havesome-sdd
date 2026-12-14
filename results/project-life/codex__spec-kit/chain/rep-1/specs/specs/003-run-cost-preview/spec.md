# Feature Specification: Run cost preview

**Feature**: 003-run-cost-preview  
**Created**: 2026-12-14  
**Status**: Draft

## Clarifications

### Session 2026-12-14

- Calculate dollars from the case’s typical input and output tokens and their matching model rates. Calculate quota from total typical tokens and the model’s quota rate. Ignore cached tokens and approach in both estimates and round to two decimals.

## User Scenarios & Testing

### User Story 1 - Check the selected model (Priority: P1)

As someone configuring a run, I want to see the model's context window and prices before I start.

**Independent Test**: Select a harness and model while leaving the case blank. Verify that the selected model's context window and prices appear with units.

1. **Given** a model is selected, **when** its details are available, **then** the page shows its context window and prices.
2. **Given** model details are visible, **when** the model selection changes or clears, **then** the page updates or clears those details.

### User Story 2 - Preview the run cost (Priority: P1)

As someone configuring a run, I want to see an estimated dollar cost and weekly quota usage for the selected case and model.

**Independent Test**: Select a model and a case without starting a run. Verify that both estimates appear. Change either selection and verify that the estimate reflects the new pair.

1. **Given** a case and model are selected and estimation data is available, **when** the page shows the estimate, **then** it labels the dollar amount and weekly quota usage as estimates.
2. **Given** an estimate is visible, **when** either selection clears, **then** the estimate clears.
3. **Given** estimate data is unavailable, **when** a case and model are selected, **then** the page indicates that the estimate is unavailable.

## Requirements

- **FR-001**: Show the selected model's context window in tokens and its input, output, and cached-input prices in USD per million tokens even when no case is selected.
- **FR-002**: Show estimated US dollar cost and weekly quota usage once both a case and model are selected. Use the runner’s case and model catalog values. Dollar cost is (typical input × input price + typical output × output price) ÷ 1,000,000. Weekly quota usage is (typical input + typical output) ÷ 1,000,000 × the model’s quota rate. Display dollars and percent of weekly quota, each to two decimals. Cached-input pricing and approach do not affect either calculation.
- **FR-003**: Refresh or clear model details and estimates when their applicable selections change.
- **FR-004**: Identify missing values as unavailable and preserve the existing run submission flow.

## Key Entities

- **Model**: A selectable model with a context window and associated token prices.
- **Case**: The selected work item used to determine estimated usage.
- **Run estimate**: Projected dollar cost and weekly quota usage for the selected case and model.

## Success Criteria

- **SC-001**: A user can read the selected model's context window and prices without choosing a case or submitting the form.
- **SC-002**: A user can read both estimates before submitting the form when estimation data is available.
- **SC-003**: After a selection changes, the page never presents results from the previous selection as current.
