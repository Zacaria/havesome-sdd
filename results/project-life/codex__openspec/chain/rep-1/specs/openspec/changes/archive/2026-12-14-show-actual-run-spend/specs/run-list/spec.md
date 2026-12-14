## ADDED Requirements

### Requirement: Show run cost in history
The history SHALL show a Cost column in USD. Cost uses actual input, output, and cached token counts multiplied by their respective model rates per million tokens.

#### Scenario: Recorded token usage
- **WHEN** a finished run has recorded usage and model prices
- **THEN** the row shows its calculated dollar cost to two decimal places, including $0.00 for zero usage

#### Scenario: Run still in progress
- **WHEN** a run has yet to report usage
- **THEN** the row shows a dash for its cost

### Requirement: Show weekly spend
The history SHALL show the sum of recorded run costs across all harnesses for runs whose creation time is at or after the runner quota window's start and before its reset. The total SHALL be rounded for display after summing the costs.

#### Scenario: Runs inside and outside the window
- **WHEN** run history includes finished runs from inside and outside the current quota window
- **THEN** only finished runs created inside the window contribute, including failures and retry attempts with recorded costs

#### Scenario: No recorded spend
- **WHEN** no run in the current window has reported usage
- **THEN** weekly spend displays $0.00

#### Scenario: Weekly spend cannot be calculated
- **WHEN** the quota window or a required cost for an in-window finished run is unavailable
- **THEN** the weekly spend is shown as unavailable
