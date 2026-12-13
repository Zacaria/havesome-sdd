# Spec Delta

## MODIFIED Requirements

### Requirement: Run list columns
The run list SHALL show exactly seven columns, in this order: Run, Label, Case, Harness, Model, Status, Created. Run shows the run id and Label shows the run's label verbatim; for a run whose attempt is 2 or more, the label SHALL be followed by " (attempt N)". The run id and the label SHALL each be a link to that run's page (`/runs/<id>`). No other cell SHALL be a link, and clicking elsewhere in the row SHALL NOT open the run page.

#### Scenario: Column headers
- **WHEN** the user opens the home page
- **THEN** the table headers read Run, Label, Case, Harness, Model, Status, Created, and no other column is shown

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
- **THEN** the Case, Harness, Model, Status and Created cells contain no link

#### Scenario: Retry shows its attempt
- **GIVEN** run r-0007 labelled "Living docs first try" with attempt 2
- **WHEN** the list is shown
- **THEN** its Label cell reads "Living docs first try (attempt 2)"

#### Scenario: First attempt has no suffix
- **GIVEN** a run labelled "Living docs first try" with attempt 1, or with no attempt
- **WHEN** the list is shown
- **THEN** its Label cell reads "Living docs first try"
