## ADDED Requirements

### Requirement: Keep run history current
The run history SHALL refresh automatically while it is open.

#### Scenario: History changes
- **WHEN** the runner adds a run or changes a run's status
- **THEN** the history and its run count update without operator action
- **AND** the list preserves the runner's newest-first order and links to individual runs

#### Scenario: A refresh temporarily fails
- **WHEN** an automatic history update fails
- **THEN** the list keeps its last successful results and retries automatically
