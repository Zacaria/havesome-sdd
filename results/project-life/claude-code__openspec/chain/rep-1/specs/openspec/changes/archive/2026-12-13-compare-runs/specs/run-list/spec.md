# Spec Delta

## ADDED Requirements

### Requirement: Select runs on the list
Each row SHALL have a checkbox whose accessible label is "Select <run id>" (for example "Select r-0010"), placed in the Run cell before the run id. The run list keeps its seven columns. Checking the box SHALL NOT open the run page. Selected runs SHALL stay selected when the list refreshes. A selected run that no longer appears in the list SHALL be dropped from the selection.

#### Scenario: Checkbox label
- **WHEN** the list shows run r-0010
- **THEN** its row has a checkbox labelled "Select r-0010"

#### Scenario: Selection survives refresh
- **GIVEN** the user has checked r-0006 and r-0012
- **WHEN** the list refreshes
- **THEN** both boxes are still checked

### Requirement: Compare button
A "Compare" button SHALL appear above the run table. It SHALL be enabled only when exactly two runs are selected, and disabled otherwise. Clicking it SHALL open `/compare?a=<older id>&b=<newer id>`, where the older run is the one with the smaller id (ids compared by their number, so r-0009 is smaller than r-0010).

#### Scenario: Enabled with exactly two
- **GIVEN** no run is selected, so the Compare button is disabled
- **WHEN** the user checks r-0012 and then r-0006
- **THEN** the button is enabled

#### Scenario: Disabled otherwise
- **GIVEN** r-0006 and r-0012 are selected
- **WHEN** the user checks r-0010 as well
- **THEN** the button is disabled

#### Scenario: Older run first
- **GIVEN** the user checked r-0012 and then r-0006
- **WHEN** the user clicks "Compare"
- **THEN** the browser opens `/compare?a=r-0006&b=r-0012`
