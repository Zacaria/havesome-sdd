# run-comparison Specification

## Purpose

Let benchmark operators compare two runs on one page and share the ordered pair through a link.

## Requirements

### Requirement: Select runs from history

The run history SHALL allow users to select two distinct runs and open their comparison. Automatic refreshes SHALL preserve selections for runs still listed.

#### Scenario: Compare two listed runs
- **WHEN** the operator selects two runs and submits the selection
- **THEN** the app opens a URL identifying both runs in their displayed order

### Requirement: Show run values and differences

The comparison SHALL present both runs side by side, including configuration, test score, duration, and input, output, and cached tokens. Configuration differences SHALL be identified and numeric differences SHALL be calculated as right minus left.

#### Scenario: Both runs have results
- **WHEN** an operator opens a comparison link for two runs with complete results
- **THEN** the app shows each run's configuration, score, duration, and token counts with their differences

#### Scenario: A run lacks metrics
- **WHEN** a result or metric is missing
- **THEN** the page shows the available values and marks the missing values and their differences as unavailable

#### Scenario: A comparison link cannot resolve
- **WHEN** the link has an invalid pair or references a missing run
- **THEN** the app explains the problem and provides a link back to history
