# run-timeline Specification

## Purpose
The phase timeline on a run's page: when each of the run's phases started, how long it took, which phase is under way, and why a failed run failed.

## Requirements

### Requirement: Timeline rows
Below the run's fields, the run page SHALL show a timeline with exactly four rows, always in this order: "Queued", "Building", "In session", "Verifying" (the runner phases `queued`, `build`, `session`, `verify`). Each row SHALL show the phase name, when it started and how long it took. Phase names the runner sends that are not among these four SHALL NOT be shown.

#### Scenario: Rows of a finished run
- **GIVEN** run r-0011 is done and its phases are queued 08:50:00–08:50:30, build 08:50:30–08:54:30, session 08:54:30–09:13:07 and verify 09:13:07–09:15:37 (UTC)
- **WHEN** the user opens `/runs/r-0011`
- **THEN** the timeline reads, in order: Queued 08:50:00 30s; Building 08:50:30 4m 00s; In session 08:54:30 18m 37s; Verifying 09:13:07 2m 30s

### Requirement: Start time format
A phase's start time SHALL be the UTC time of day of its `started_at`, as `HH:MM:SS` with two digits each, with no date.

#### Scenario: Start time with seconds
- **GIVEN** a phase that started at `2026-12-14T08:50:30Z`
- **WHEN** the timeline is shown
- **THEN** its start time reads "08:50:30"

### Requirement: Duration format
A finished phase's duration SHALL be the whole seconds from `started_at` to `ended_at`, rounded down. Under 60 seconds, it SHALL read as `<s>s` (for example "30s"). Otherwise it SHALL read as `<m>m <ss>s`, with total minutes and two-digit seconds (for example "4m 00s" or "33m 13s"). Durations of an hour or more SHALL still use minutes (for example "75m 05s").

#### Scenario: Under a minute
- **GIVEN** a phase from 08:50:00 to 08:50:30
- **WHEN** the timeline is shown
- **THEN** its duration reads "30s"

#### Scenario: Whole minutes
- **GIVEN** a phase from 08:50:30 to 08:54:30
- **WHEN** the timeline is shown
- **THEN** its duration reads "4m 00s"

#### Scenario: Minutes and seconds
- **GIVEN** a phase from 08:04:30 to 08:37:43
- **WHEN** the timeline is shown
- **THEN** its duration reads "33m 13s"

### Requirement: Phase in progress
The phase the run is in (reached, with no `ended_at`, on a run that has not failed) SHALL show its start time, and "in progress" in place of a duration. It SHALL NOT show an elapsed time.

#### Scenario: Session under way
- **GIVEN** run r-0012 has status `session`, its session phase started at 09:01:30 and has not ended
- **WHEN** its page is shown
- **THEN** the "In session" row reads start "09:01:30" and "in progress"

### Requirement: Phases not reached
A phase the run has not reached yet SHALL show "Waiting", with no start time and no duration, unless the run has failed.

#### Scenario: Later phases waiting
- **GIVEN** run r-0012 has status `session`
- **WHEN** its page is shown
- **THEN** the "Verifying" row shows "Waiting" and no time

#### Scenario: Newly queued run
- **GIVEN** a run whose status is `queued`, with only its queued phase started
- **WHEN** its page is shown
- **THEN** "Queued" shows its start time and "in progress", and "Building", "In session" and "Verifying" each show "Waiting"

### Requirement: Failed phase
On a failed run, the row of the phase that failed SHALL show its start time and "Failed" in place of a duration. The phase that failed is the one named by the run's `failure.phase`, or the last reached phase when the runner does not name one. Rows of the phases before it SHALL show their start times and durations as usual. Rows of the phases after it SHALL show no start time, no duration and no "Waiting".

#### Scenario: Build failed
- **GIVEN** a failed run whose queued phase ran 09:00:00–09:00:30, whose build phase started at 09:00:30, and whose `failure.phase` is `build`
- **WHEN** its page is shown
- **THEN** Queued reads "09:00:00" "30s", Building reads "09:00:30" "Failed", and the "In session" and "Verifying" rows show nothing beyond their names

### Requirement: Failure reason
On a failed run that has a failure reason, the page SHALL show "Reason: " followed by the runner's reason exactly as given, below the timeline, as literal text. Runs that have not failed SHALL show no reason.

#### Scenario: Reason shown
- **GIVEN** a failed run with reason `infra: image build failed (npm ERR! network timeout)`
- **WHEN** its page is shown
- **THEN** below the timeline it reads "Reason: infra: image build failed (npm ERR! network timeout)"

#### Scenario: Reason shown as text
- **GIVEN** a failed run with reason `agent: <script>x</script>`
- **WHEN** its page is shown
- **THEN** the page shows the literal text "Reason: agent: <script>x</script>" and no markup is interpreted

#### Scenario: Running run has no reason
- **GIVEN** a run with status `session`
- **WHEN** its page is shown
- **THEN** no "Reason:" text appears

### Requirement: Timeline follows the run
As the run page refreshes, the timeline SHALL reflect the run's latest phases without a reload. A phase that ends SHALL go from "in progress" to its duration, and the next phase SHALL go from "Waiting" to its start time and "in progress".

#### Scenario: Phase ends while watching
- **GIVEN** the page for r-0012 is open and "Building" shows "in progress"
- **WHEN** the runner moves r-0012 to `session`
- **THEN** at the page's next refresh (within 3 seconds) "Building" shows its duration and "In session" shows its start time and "in progress", without the user reloading
