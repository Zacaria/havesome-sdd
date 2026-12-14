## ADDED Requirements

### Requirement: Guard the weekly harness quota on New run
The New run page SHALL display the selected harness's current weekly usage and prevent submission when current usage plus estimated run usage exceeds 90%. The server SHALL check the latest runner usage before requesting creation.

#### Scenario: Choose a harness
- **WHEN** an operator selects or changes the harness
- **THEN** the form shows that harness's weekly usage independently of the case and model selections

#### Scenario: Estimate exceeds the limit
- **WHEN** the current percentage plus the estimated run percentage exceeds 90%
- **THEN** the form disables Start run and explains the limit

#### Scenario: Estimate is within the limit
- **WHEN** the current percentage plus the estimated run percentage is at or below 90%
- **THEN** the quota guard allows submission

#### Scenario: Quota cannot be checked
- **WHEN** the selected configuration lacks current usage or the inputs for a quota estimate
- **THEN** the form explains that the check is unavailable and prevents submission

#### Scenario: Stale or bypassed form checks
- **WHEN** a submission reaches the server and the latest quota check fails or exceeds 90%
- **THEN** the server preserves the entered values and explains the rejection without requesting creation

## MODIFIED Requirements

### Requirement: Start the configured run
The app SHALL send the label and selected configuration to the runner when the operator submits the form and the quota check passes.

#### Scenario: Runner accepts the run
- **WHEN** the runner accepts the submission
- **THEN** the app opens the dedicated page for the newly created run

#### Scenario: Runner refuses the run
- **WHEN** the runner refuses the submission
- **THEN** the app shows the runner's reason alongside the submitted values so the operator can correct them

### Requirement: Preview model details and run cost
The New run page SHALL display the selected model's context window and its input, output, and cached-input prices in USD per million tokens. Given both a selected model and case, it SHALL estimate USD cost and percentage of weekly quota using the runner's typical case token counts.

#### Scenario: Select a model
- **WHEN** a model is selected
- **THEN** its context window in tokens and its token rates appear even if no case is selected

#### Scenario: Select a model and a case
- **WHEN** both a model and case are selected
- **THEN** the form shows estimated USD cost based on the input and output rates and estimated weekly quota usage based on total typical tokens

#### Scenario: Revise a selection
- **WHEN** either selection changes or is cleared
- **THEN** the form updates the preview and removes any figures that no longer apply

#### Scenario: Estimate data is unavailable
- **WHEN** a required value is missing from the runner catalogs
- **THEN** the affected figure is shown as unavailable and submission requires a valid quota estimate
