# Feature Specification: Follow a run live (Run control — Ticket 5)

**Feature Branch**: `005-follow-run-live`

**Created**: 2026-12-13

**Status**: Draft

**Input**: User description: "Ticket 5 — Follow a run live. I don't want to keep hitting refresh. On a run's page, show the timeline of its phases (queued, build, session, verification) with when each started and how long it took. The page follows the run on its own until it is done or failed. The list should stay current too."

## Clarifications

### Session 2026-12-13

- Q: How do the current phase and the phases not reached yet look on the timeline? → A: All four phases are always listed, in order. A phase that ended shows its start time and its duration (G5). The current phase shows its start time and "in progress", with no counting duration. A phase not reached yet shows "Waiting" (PO).
- Q: How are a phase's start time and duration written? → A: Start = time of day only, e.g. `08:50:30` (UTC, like the rest of the app), no date. Duration (G5) = `30s` under a minute, otherwise `4m 00s` (minutes, then two-digit seconds) (PO).
- Q: What are the phases called? → A: The status labels: Queued, Building, In session, Verifying (PO).
- Q: What does a failed run's timeline show? → A: The phase that failed shows "Failed"; the phases after it show nothing; the runner's reason appears under the timeline as sent, prefixed "Reason: " (PO).
- Q: Is the list's existing refresh enough? → A: The run page and the runs list both refresh every 2 seconds (was 3) (PO).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See a run's phase timeline (Priority: P1)

Someone following a benchmark run opens its page and sees, under the run's details, its four phases — Queued, Building, In session, Verifying — each with when it started and how long it took, or where it stands.

**Why this priority**: It is the new information the ticket asks for; without it there is nothing more to follow.

**Independent Test**: With the runner on its starting history, open the page of a finished run and of a run in progress, and check each phase reached is listed in order with the runner's start time and duration.

**Acceptance Scenarios**:

1. **Given** a run that is done, **When** its page opens, **Then** a timeline lists Queued, Building, In session and Verifying in that order, each with its start time (e.g. `09:00:30`) and its duration (e.g. `30s`, `1m 00s`).
2. **Given** a run currently in its session, **When** its page opens, **Then** Queued and Building show their start and duration, In session shows its start and "in progress" (no duration), and Verifying shows "Waiting".
3. **Given** a run that failed during build, **When** its page opens, **Then** Queued shows its start and duration, Building shows its start and "Failed", In session and Verifying are listed with nothing shown, and under the timeline "Reason: " is followed by the runner's reason as sent.
4. **Given** a run just queued, **When** its page opens, **Then** Queued shows its start and "in progress", and the three other phases show "Waiting".

### User Story 2 - The run's page follows the run until it ends (Priority: P1)

With the page open, the user watches the run move through its phases without reloading. Once the run is done or failed, the page stops following it.

**Why this priority**: "I don't want to keep hitting refresh" is the heart of the ticket.

**Independent Test**: Start a run, stay on its page, and watch the status and timeline advance to Done or Failed without reloading; then check the page no longer asks for updates.

**Acceptance Scenarios**:

1. **Given** a run's page is open on a run in progress, **When** the run enters a new phase, **Then** within about 2 seconds the status and the timeline show it (the previous phase gets its duration, the new one shows its start and "in progress").
2. **Given** the run reaches Done or Failed, **When** the page shows that final status, **Then** the page stops following the run; the final values stay on screen.
3. **Given** a run that is already done or failed when the page opens, **When** the page loads, **Then** it shows the final timeline and does not follow the run.
4. **Given** the runner becomes unreachable while following, **When** the page tries to update, **Then** the last values stay, "Can't reach the runner. Retrying…" shows, and following resumes once the runner answers.

### User Story 3 - The runs list stays current (Priority: P2)

With the runs list open, statuses change and newly started runs appear without reloading, within about 2 seconds.

**Why this priority**: Already in place since Ticket 1 (every 3 s); the PO wants it every 2 s.

**Independent Test**: Keep the list open while a run progresses and another one is started; both changes show within a few seconds.

**Acceptance Scenarios**:

1. **Given** the list is open, **When** a run changes status or a new run is started, **Then** the list shows it within about 2 seconds without reloading.

### Edge Cases

- A phase with a missing or unreadable start time: shown without a time rather than breaking the timeline.
- A failed run with no reason from the runner: no "Reason:" line.
- The reason contains special characters: shown as text, never as markup.
- The browser tab is hidden for a while: when the user comes back, the page catches up at once.
- A run fails while queued: Queued shows "Failed"; the three other phases show nothing.
- Very short phases (under a second) show `0s`; phases over an hour keep counting minutes (e.g. `75m 00s`).
- The runner's clock and the viewer's clock differ: durations of finished phases come from the runner's own start/end times.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The run's page MUST show a phase timeline below the existing run details, always listing the four phases in order, named Queued, Building, In session, Verifying (the status labels).
- **FR-002**: A phase that has ended MUST show its start time and its duration (end minus start, from the runner's times).
- **FR-003**: The current phase of a run in progress MUST show its start time and "in progress" (no duration).
- **FR-004**: A phase not reached yet by a run in progress MUST show "Waiting".
- **FR-005**: For a failed run, the phase it failed in MUST show its start time and "Failed"; the phases after it MUST show nothing; the runner's failure reason MUST appear under the timeline, as sent, prefixed "Reason: ".
- **FR-006**: Start times MUST be shown as time of day only, `HH:MM:SS`, 24-hour, UTC (e.g. `08:50:30`). Durations MUST follow G5: `Ns` under a minute (e.g. `30s`), otherwise `Mm SSs` with two-digit seconds (e.g. `4m 00s`).
- **FR-007**: While the run is not done or failed, the run's page MUST refresh its status and timeline every 2 seconds without reloading.
- **FR-008**: Once the run is done or failed (or already was when the page opened), the page MUST stop requesting updates and keep the final values on screen.
- **FR-009**: Runner outages while following MUST keep the last values and show the existing "Can't reach the runner. Retrying…" banner; following resumes when the runner answers.
- **FR-010**: The runs list MUST refresh on its own every 2 seconds (was 3), including newly started runs and status changes.

### Key Entities

- **Run**: as in Ticket 4, plus its phases.
- **Phase**: name (queued, build, session, verify), start time, end time (none while current).
- **Failure**: the phase a failed run failed in, and the runner's reason.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A phase change on the runner shows on an open run page, and a status change or new run on the open list, within about 2 seconds, with no user action.
- **SC-002**: Once a run is done or failed, the page sends no further update requests.
- **SC-003**: Every start time and duration shown matches the runner's phase times (to the displayed precision).
- **SC-004**: A user can tell at a glance which phase a run is in, how long each finished phase took, and where a failed run stopped.

## Assumptions

- The runner already reports each run's phases with start and end times; nothing new is needed on the runner.
- "Verification" in the ticket is the runner's `verify` phase, labelled "Verifying".
- Ticket 4's "no failure reason" is lifted for the reason only; retry and results stay out of scope.
- Times are shown in UTC, as elsewhere in the app.
- Once the page stops following a finished run, no extra "no longer live" message is shown.
