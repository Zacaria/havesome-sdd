# Feature Specification: Follow a Run Live

**Created**: 2026-12-14  
**Status**: Ready for planning

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Read phase timing (Priority: P1)

As someone inspecting a run, I can see the order and timing of its phases.

**Independent Test**: Open a completed run and compare its timeline with the recorded start and end times.

1. **Given** a completed phase, **when** its row appears, **then** it shows the start and elapsed time.
2. **Given** an active phase, **when** I watch its row, **then** the elapsed time increases.
3. **Given** a failed run, **when** I open it, **then** recorded phases remain visible with stable timing.

### User Story 2 - Follow an active run (Priority: P1)

As someone waiting on a run, I can keep its page open through completion or failure.

**Independent Test**: Advance a run through two phases and into a terminal state while its page stays open.

1. **Given** an active run, **when** it advances, **then** the status and phase timeline update automatically.
2. **Given** a run becomes done or failed, **when** that update appears, **then** automatic detail refreshes stop.

### User Story 3 - See the latest runs (Priority: P2)

As someone scanning the list, I can see changes without reloading the page.

**Independent Test**: Keep the list open while another run is created and an existing run changes status.

1. **Given** the list is open, **when** runs are created or progress, **then** the list reflects those changes and keeps newest runs first.

### Edge Cases

- A temporary refresh failure retains the last successful view and retries automatically.
- A run can fail before reaching every phase. Phases that never started have no start time or duration.
- Missing timing is shown as unavailable. A missing run shows the existing missing-run message.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Show queued, build, session, and verification in lifecycle order, with the recorded start for each started phase.
- **FR-002**: Show completed phase duration as end minus start and active elapsed time as current time minus start.
- **FR-003**: Automatically update run status and timing while active, and stop refreshing and ticking after done or failed.
- **FR-004**: Automatically update the list, including new runs and changes to existing rows, while it remains open.
- **FR-005**: Preserve the last successful snapshot on transient errors and resume updates after recovery.
- **FR-006**: Preserve existing detail information and navigation.

### Key Entities

- **Run**: Identity, status, and recorded phases.
- **Phase**: Name, start time, and end time when recorded.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All four phases appear in order and recorded durations match runner timestamps to display precision.
- **SC-002**: With a responsive runner and foreground page, status and list changes appear within five seconds.
- **SC-003**: After a terminal status appears, no further automatic detail requests occur and elapsed displays stay fixed.

## Assumptions

- The runner supplies phase timestamps and terminal status.
- Future phases appear as pending. On a terminal run, phases with no record appear as not reached.
