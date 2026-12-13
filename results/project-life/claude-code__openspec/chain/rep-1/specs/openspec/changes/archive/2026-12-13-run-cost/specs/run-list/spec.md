# Spec Delta

## MODIFIED Requirements

### Requirement: Run list columns
The run list SHALL show exactly eight columns, in this order: Run, Label, Case, Harness, Model, Status, Cost, Created. Run shows the run id and Label shows the run's label verbatim; for a run whose attempt is 2 or more, the label SHALL be followed by " (attempt N)". Cost shows the run's cost (see run-cost). The run id and the label SHALL each be a link to that run's page (`/runs/<id>`). No other cell SHALL be a link, and clicking elsewhere in the row SHALL NOT open the run page.

#### Scenario: Column headers
- **WHEN** the user opens the home page
- **THEN** the table headers read Run, Label, Case, Harness, Model, Status, Cost, Created, and no other column is shown

#### Scenario: Cost cells
- **GIVEN** done run r-0008 costing $7.2407805, failed run r-0004 whose result counts zero tokens, and run r-0011 still in session
- **WHEN** the list is shown
- **THEN** their Cost cells read "$7.24", "$0.00" and "—"

#### Scenario: Label shown as text
- **GIVEN** a run labelled `<b>fix</b> & retry`
- **WHEN** the list is shown
- **THEN** the Label cell shows the literal text `<b>fix</b> & retry`, not formatted markup

#### Scenario: Open a run from its id
- **GIVEN** the list shows run r-0012
- **WHEN** the user clicks "r-0012" in the Run column
- **THEN** the browser shows the run page at `/runs/r-0012`

#### Scenario: Open a run from its label
- **GIVEN** the list shows run r-0012 labelled "openspec after the prompt fix"
- **WHEN** the user clicks that label
- **THEN** the browser shows the run page at `/runs/r-0012`

#### Scenario: Other cells are not links
- **WHEN** the list is shown
- **THEN** the Case, Harness, Model, Status, Cost and Created cells contain no link

#### Scenario: Retry shows its attempt
- **GIVEN** run r-0007 labelled "Living docs first try" with attempt 2
- **WHEN** the list is shown
- **THEN** its Label cell reads "Living docs first try (attempt 2)"

#### Scenario: First attempt has no suffix
- **GIVEN** a run labelled "Living docs first try" with attempt 1, or with no attempt
- **WHEN** the list is shown
- **THEN** its Label cell reads "Living docs first try"

### Requirement: Select runs on the list
Each row SHALL have a checkbox whose accessible label is "Select <run id>" (for example "Select r-0010"), placed in the Run cell before the run id. The run list keeps its eight columns. Checking the box SHALL NOT open the run page. Selected runs SHALL stay selected when the list refreshes. A selected run that no longer appears in the list SHALL be dropped from the selection.

#### Scenario: Checkbox label
- **WHEN** the list shows run r-0010
- **THEN** its row has a checkbox labelled "Select r-0010"

#### Scenario: Selection survives refresh
- **GIVEN** the user has checked r-0006 and r-0012
- **WHEN** the list refreshes
- **THEN** both boxes are still checked

## ADDED Requirements

### Requirement: Spent this week
Above the run table, the home page SHALL show a line reading "Spent this week: <amount>". The amount is the week's spend as defined in run-cost. The line SHALL refresh with the list. When the quota window can't be read, the amount SHALL be "—" and the list SHALL still be shown.

#### Scenario: Weekly total shown
- **GIVEN** the runs created in the current quota window cost $16.2921 in total
- **WHEN** the user opens the home page
- **THEN** the line above the table reads "Spent this week: $16.29"

#### Scenario: Total follows a finishing run
- **GIVEN** the home page shows "Spent this week: $16.29" while r-0011, created this week, is in session
- **WHEN** r-0011 finishes with a cost of $7.021257
- **THEN** after the next refresh the line reads "Spent this week: $23.31"

#### Scenario: Quota window unavailable
- **GIVEN** the runner answers the run list but `GET /v1/quota` fails
- **WHEN** the home page refreshes
- **THEN** the list is shown and the line reads "Spent this week: —"
