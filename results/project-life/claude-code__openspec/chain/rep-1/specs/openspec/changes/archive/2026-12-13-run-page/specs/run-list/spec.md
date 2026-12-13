# Spec Delta

## MODIFIED Requirements

### Requirement: Run list columns
The run list SHALL show exactly seven columns, in this order: Run, Label, Case, Harness, Model, Status, Created. Run shows the run id and Label shows the run's label verbatim. The run id and the label SHALL each be a link to that run's page (`/runs/<id>`). No other cell SHALL be a link, and clicking elsewhere in the row SHALL NOT open the run page.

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

### Requirement: Catalogue names instead of ids
Case, Harness and Model SHALL show the display name the runner's catalogue gives for the run's case, harness and model id, including deprecated models. They SHALL never show a catalogue id. When an id is not in the catalogue, or the run has no value for that field, the cell SHALL show an em dash "—" (missing value).

#### Scenario: Names resolved
- **GIVEN** a run with case `toy`, harness `claude-code`, model `claude-sonnet`
- **WHEN** the list is shown
- **THEN** its Case, Harness and Model cells read "Bill splitter", "Claude Code", "Claude Sonnet"

#### Scenario: Unknown id
- **GIVEN** a run whose model id `mystery-model` is not in the catalogue
- **WHEN** the list is shown
- **THEN** its Model cell reads "—" and the text "mystery-model" appears nowhere in the list
