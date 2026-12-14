# Feature Specification: Compare two runs

**Feature**: 007-compare-runs  
**Created**: 2026-12-14  
**Status**: Draft

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Select and compare runs (Priority: P1)

An operator selects two runs from All runs and opens a side-by-side comparison.

**Independent Test**: Select two distinct runs and verify their configuration, score, duration, and tokens appear in the comparison with differences.

1. **Given** the run list, **when** fewer than two runs are selected, **then** the comparison action is unavailable.
2. **Given** two selected runs, **when** the operator opens the comparison, **then** the first selection appears on the left and the second on the right, with configuration differences highlighted and numeric changes labeled as right minus left.
3. **Given** two selected runs, **when** the operator wants to select a third run, **then** they can deselect a run and select a replacement.

### User Story 2 - Share the comparison (Priority: P2)

An operator shares the comparison link so a recipient can open the same pair directly.

**Independent Test**: Open the link in a fresh session and verify the same run IDs and column order.

1. **Given** a comparison link, **when** a recipient opens it, **then** the comparison loads directly in the same order.

### Edge Cases

- A link with missing or duplicate IDs shows an explanation and a way back to All runs.
- A missing run or a load failure shows an actionable error.
- Missing metric values are labeled unavailable and produce no numeric delta. Zero is a valid metric value.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: All runs MUST let users select two distinct runs and open a comparison. The selection count MUST be visible.
- **FR-002**: The comparison MUST identify both runs and show their configurations side by side, identifying fields whose values differ or are present on only one side.
- **FR-003**: The comparison MUST show each run's score, duration, and input, output, and cached token counts, and a signed right-minus-left difference for each available numeric metric.
- **FR-004**: The comparison MUST have a shareable URL that resolves the pair and preserves its order without relying on selection state.
- **FR-005**: The comparison MUST provide feedback for invalid links, missing runs, and failed requests.

### Key Entities *(include if feature involves data)*

- **Run**: Identified by its run ID and described by configuration and available metrics.
- **Comparison**: An ordered pair of distinct run IDs.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can reach the comparison with two selections and one activation from All runs.
- **SC-002**: For a pair with all metric values, the view shows both raw values and accurate differences.
- **SC-003**: Opening a valid shared link in a fresh session reproduces the same pair and column order.

## Assumptions

- Runs can be compared across cases and statuses. Metrics appear as available in the records when opened.
- The link identifies the runs and displays their current recorded data.
