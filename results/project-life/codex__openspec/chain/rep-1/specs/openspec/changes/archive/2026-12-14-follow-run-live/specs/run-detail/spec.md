## ADDED Requirements

### Requirement: View phase timings
The run page SHALL show queued, build, session, and verification in lifecycle order, with timing based on the runner's phase records.

#### Scenario: Completed phase
- **WHEN** a phase has a start and end time
- **THEN** the timeline shows its start time and duration

#### Scenario: Active phase
- **WHEN** a phase has started and is still in progress
- **THEN** the timeline shows its start time and updates its elapsed duration

#### Scenario: Phase has no timing
- **WHEN** a phase has no timing record
- **THEN** the timeline indicates that the phase has not started

### Requirement: Follow run progress
The run page SHALL automatically update status and phase timings until the run is done or failed.

#### Scenario: Run progresses or ends
- **WHEN** a visible run page receives updated run data
- **THEN** the status and timeline reflect that data without operator action
- **AND** automatic updates stop once the page shows a done or failed status

#### Scenario: A refresh temporarily fails
- **WHEN** an automatic update fails before the run reaches a terminal status
- **THEN** the page keeps the last successful snapshot and retries automatically
