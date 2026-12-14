## ADDED Requirements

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
