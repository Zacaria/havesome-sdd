# Spec Delta

## Purpose

Give operators a direct URL for inspecting any individual run.

## ADDED Requirements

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
