## ADDED Requirements

### Requirement: Show individual run cost
The run detail page SHALL show the same USD cost as the run's history row, using recorded token usage and model prices.

#### Scenario: Cost becomes available
- **WHEN** a run finishes and reports usage with available model prices
- **THEN** its cost appears on the detail page, including during automatic refresh

#### Scenario: Cost is unavailable
- **WHEN** the run lacks recorded usage or required model prices
- **THEN** the detail page shows a dash for its cost
