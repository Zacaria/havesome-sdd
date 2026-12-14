# Run list

## Purpose

Give benchmark operators a single view of their run history and the current state of each run.

## ADDED Requirements

### Requirement: View all runs
The Run control home page SHALL display every run returned by the runner, newest first, with its ID, label, case, harness, model, and current status.

#### Scenario: History is available
- **WHEN** the operator opens or reloads the home page and the runner returns runs
- **THEN** the page shows one row per run in the runner's newest-first order
- **AND** each row shows all six required fields

#### Scenario: History is empty
- **WHEN** the runner returns an empty list
- **THEN** the page indicates that there are no runs yet

#### Scenario: History is unavailable
- **WHEN** the runner's run list request fails
- **THEN** the page indicates that runs could not be loaded and offers a retry
