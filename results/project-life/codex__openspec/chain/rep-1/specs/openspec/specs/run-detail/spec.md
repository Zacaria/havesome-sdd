# run-detail Specification

## Purpose

Give operators a direct URL for inspecting any individual run.

## Requirements

### Requirement: View an individual run
The app SHALL provide a dedicated page for each run ID and show the label, every configuration field returned by the runner, the current status, and the creation timestamp.

#### Scenario: Open a run page
- **WHEN** an operator follows a run link or opens its URL directly
- **THEN** the app shows that run's label, full configuration, current status, and creation timestamp

#### Scenario: Run does not exist
- **WHEN** the runner reports that the requested run does not exist
- **THEN** the app shows a not-found page with a link back to run history

#### Scenario: Runner is unavailable
- **WHEN** the run detail request fails for a reason other than a missing run
- **THEN** the app shows that it could not load the run and provides a way to retry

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

### Requirement: Retry a failed run
The run page SHALL offer a Retry action for a failed run that has no successor. Retrying SHALL create a new attempt with the same label and configuration and navigate to the new run.

#### Scenario: Retry succeeds
- **WHEN** an operator selects Retry on an eligible failed run
- **THEN** the runner starts a new attempt with the same label and configuration
- **AND** the app opens the new run's detail page

#### Scenario: Retry is unavailable
- **WHEN** a run has not failed or already has a successor
- **THEN** the app omits the Retry action

#### Scenario: Another submission retries the run first
- **WHEN** the runner reports that the source run was already retried
- **THEN** the app opens the existing retry if the runner can identify it

#### Scenario: Retry cannot be confirmed
- **WHEN** the retry request fails without a confirmed successor
- **THEN** the app reports the problem and offers a link back to the source run

### Requirement: Navigate between retry attempts
The run page SHALL show links for the predecessor and successor reported by the runner.

#### Scenario: View a linked attempt
- **WHEN** a run has a predecessor, a successor, or both
- **THEN** the corresponding links identify each related run and open its detail page

### Requirement: Show individual run cost
The run detail page SHALL show the same USD cost as the run's history row, using recorded token usage and model prices.

#### Scenario: Cost becomes available
- **WHEN** a run finishes and reports usage with available model prices
- **THEN** its cost appears on the detail page, including during automatic refresh

#### Scenario: Cost is unavailable
- **WHEN** the run lacks recorded usage or required model prices
- **THEN** the detail page shows a dash for its cost
