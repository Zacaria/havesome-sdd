# Feature Specification — Configurable harness quota warnings

**Feature**: 009-quota-settings  
**Created**: 2026-12-14  
**Status**: Draft

## Clarifications

### Session 2026-12-14

- Q — What threshold should each harness start with? A — 95% for both harnesses.
- Q — What values should Settings accept? A — Whole percentages from 0% through 100%, inclusive.
- Q — Should retries require confirmation above the threshold? A — Yes, using the source run configuration.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Set a weekly quota threshold (Priority: P1)

As an operator, I can open Settings and save a separate weekly quota threshold for each harness.

**Independent Test**: Change one threshold, reload Settings, and verify that the saved threshold and the other harness's original threshold are shown.

1. Given multiple harnesses, when the operator saves a valid threshold for one, then subsequent starts for that harness use the saved value.
2. Given an invalid threshold, when the operator attempts to save it, then Settings explains the error and retains the previous saved value.

### User Story 2 - Confirm an above-threshold start (Priority: P1)

As an operator, I can decide whether to proceed when a proposed run would put its harness above the configured threshold.

**Independent Test**: Attempt an above-threshold start, dismiss the warning, and verify that no run starts. Attempt it again, confirm, and verify that exactly one run starts.

1. Given projected usage at or below the threshold, when the operator starts the run, then it starts without quota confirmation.
2. Given projected usage above the threshold, when the operator starts the run, then a warning identifies the harness and threshold and offers confirmation or cancellation.
3. Given confirmation, when the start succeeds, then the operator opens the resulting run through the usual flow.
4. Given cancellation, when the warning closes, then the run is still editable and no run was created.

### Edge Cases

- A changed threshold or more recent usage may produce a warning that was absent from the preview.
- The unrounded projection determines whether a threshold was exceeded.
- A harness may already be above its threshold when the operator configures a run.
- Usage or an estimate may be unavailable.
- Retries follow the same warning and confirmation rule as new runs.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** Provide a Settings page that displays and saves one weekly quota threshold for each harness. Default each harness to 95% until a value is saved.
- **FR-002** Accept whole percentages from 0% through 100%, preserve saved values across visits, and update the quota check for the affected harness.
- **FR-003** Apply the saved threshold to the existing weekly quota projection. A projection equal to the threshold may proceed without confirmation.
- **FR-004** Require explicit confirmation before starting a run whose projection exceeds the threshold. Confirmation applies to the proposed run only and does not change Settings.
- **FR-005** Check quota when a start is requested so a stale preview cannot bypass the warning.
- **FR-006** Explain unavailable quota information and block the start when a projection cannot be verified.
- **FR-007** Apply the same quota check and confirmation to retries while preserving retry eligibility and lineage.

### Key Entities *(include if feature involves data)*

- **Harness quota setting** — A weekly usage percentage associated with one harness.
- **Quota confirmation** — The operator's approval to start a specific run after an above-threshold warning.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** Editing one harness threshold leaves the other harness thresholds intact after reload.
- **SC-002** Boundary checks show no confirmation at or below the threshold and a warning above it.
- **SC-003** Cancelling an above-threshold start creates zero runs. Confirming an eligible request creates one run.
- **SC-004** A stale run preview cannot cause an above-threshold start without confirmation.

## Assumptions

- Ticket 8's quota estimate and weekly usage calculation carry forward.
