# run-compare Specification

## Purpose

Lets people put two benchmark runs side by side (configuration, score, duration and tokens, with the difference between them) on a page whose link can be shared.

## Requirements

### Requirement: Compare page address
The Compare page SHALL be served at `/compare?a=<run id>&b=<run id>`. The page SHALL depend only on that address, so opening the same link anywhere shows the same comparison. Run `a` SHALL be shown in the first run column and run `b` in the second, exactly as given in the address.

#### Scenario: Shared link opens the comparison
- **GIVEN** runs r-0006 and r-0012 exist
- **WHEN** someone opens `/compare?a=r-0006&b=r-0012` in a new browser
- **THEN** the page compares r-0006 (first column) with r-0012 (second column)

### Requirement: Compare table layout
The page SHALL show a table with a header row of: an empty corner cell, run a's id, run b's id, and "Difference". Each run id in the header SHALL link to that run's page (`/runs/<id>`). The rows SHALL be, in this order and with no others: Label, Case, Harness, Approach, Model, Tests, Duration, Input tokens, Output tokens.

#### Scenario: Rows in order
- **WHEN** the user opens `/compare?a=r-0006&b=r-0012`
- **THEN** the row headings read Label, Case, Harness, Approach, Model, Tests, Duration, Input tokens, Output tokens

#### Scenario: Run ids link to their pages
- **WHEN** the user clicks "r-0012" in the table header
- **THEN** the browser shows the run page at `/runs/r-0012`

### Requirement: Configuration rows
Label SHALL show the run's label as literal text. Case, Harness, Approach and Model SHALL show the catalogue display name for the run's id, never the id. An id the catalogue does not know, or a missing value, SHALL show "—". The Difference cell of these rows SHALL be empty.

#### Scenario: Names, not ids
- **GIVEN** run a uses approach `plan`, which the catalogue names "Native plan mode"
- **WHEN** the comparison is shown
- **THEN** run a's Approach cell reads "Native plan mode" and its Difference cell is empty

#### Scenario: Label shown as text
- **GIVEN** run a is labelled `<b>fix</b>`
- **WHEN** the comparison is shown
- **THEN** its Label cell shows the literal text `<b>fix</b>`

### Requirement: Result rows
Tests SHALL read `<passed>/<total>` from `result.tests` (for example "7/8"). Duration SHALL be `result.cost.duration_s` in the run page's duration format ("30s", "4m 00s", "75m 05s"). Input tokens and Output tokens SHALL be `result.cost.input_tokens` and `output_tokens` with comma thousands separators (for example "61,234"). A value the run does not have SHALL show "—".

#### Scenario: Finished run
- **GIVEN** a done run with tests 7 of 8, duration_s 240, input 61234 and output 15120 tokens
- **WHEN** the comparison is shown
- **THEN** its cells read "7/8", "4m 00s", "61,234" and "15,120"

#### Scenario: Run without a result
- **GIVEN** a run still in session (result is null)
- **WHEN** the comparison is shown
- **THEN** its Tests, Duration, Input tokens and Output tokens cells read "—"

#### Scenario: Failed run without tests
- **GIVEN** a failed run whose result has tests null and duration_s 95
- **WHEN** the comparison is shown
- **THEN** its Tests cell reads "—" and its Duration cell reads "1m 35s"

### Requirement: Difference column
For Tests, Duration, Input tokens and Output tokens, Difference SHALL be b minus a. Tests compares passed tests. Duration uses the duration format and tokens use comma separators. A positive difference SHALL start with "+", a negative one with "-", and zero SHALL read "0". Difference SHALL be empty when either side shows "—".

#### Scenario: Fewer passed tests
- **GIVEN** a passed 7/8 and b passed 3/8
- **THEN** the Tests difference reads "-4"

#### Scenario: Shorter duration
- **GIVEN** a's duration_s is 412 and b's is 320
- **THEN** the Duration difference reads "-1m 32s"

#### Scenario: Token differences
- **GIVEN** a used 97686 input and 15524 output tokens, and b used 61234 input and 15120 output tokens
- **THEN** the Input tokens difference reads "-36,452" and the Output tokens difference reads "-404"

#### Scenario: Positive and equal
- **GIVEN** b's duration_s is 45 more than a's, and both passed 6 tests
- **THEN** the Duration difference reads "+45s" and the Tests difference reads "0"

#### Scenario: One side missing
- **GIVEN** run b has no result
- **THEN** the Difference cells of Tests, Duration, Input tokens and Output tokens are empty

### Requirement: Different cases notice
When the two runs target different case ids, the page SHALL show "Different cases: scores are not comparable." above the table and SHALL still show the comparison. When both runs target the same case, no notice SHALL be shown.

#### Scenario: Different cases
- **GIVEN** run a targets case `toy` and run b targets case `project-life`
- **WHEN** the comparison is shown
- **THEN** "Different cases: scores are not comparable." appears above the table, and the table is shown

#### Scenario: Same case
- **GIVEN** both runs target case `toy`
- **THEN** no notice is shown

### Requirement: Incomplete or unknown comparison
When `a` or `b` is missing from the address, the page SHALL say "Pick two runs to compare." with a link to Runs (`/`). When the runner answers 404 for one or both ids, the page SHALL say "Run <id> not found" for each unknown id, with a link to Runs, and SHALL NOT show the table.

#### Scenario: Missing parameter
- **WHEN** the user opens `/compare?a=r-0006`
- **THEN** the page shows "Pick two runs to compare." and a link to Runs

#### Scenario: Unknown run
- **GIVEN** r-9999 does not exist
- **WHEN** the user opens `/compare?a=r-0006&b=r-9999`
- **THEN** the page shows "Run r-9999 not found" and a link to Runs, and no table

### Requirement: Runner unreachable on the Compare page
When the runner cannot be reached, the page SHALL say that the runner cannot be reached and SHALL keep trying every 2 seconds. Once the runner answers, the message SHALL disappear and the comparison SHALL be shown.

#### Scenario: Runner comes back
- **GIVEN** the runner is down when the user opens a Compare link
- **WHEN** the runner starts answering again
- **THEN** within 3 seconds the message disappears and the comparison appears
