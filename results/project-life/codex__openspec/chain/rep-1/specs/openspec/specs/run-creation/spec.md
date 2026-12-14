# run-creation Specification

## Purpose

Let operators configure and start benchmark runs from the run history interface.

## Requirements

### Requirement: Configure a new run from history
The app SHALL offer a New run link from run history and a form with a required label and runner-provided choices for case, harness, approach, and model.

#### Scenario: Open the form
- **WHEN** an operator selects New run from run history
- **THEN** the app shows the label field, four selectors, and a Start run action

#### Scenario: Catalog cannot be loaded
- **WHEN** the runner catalogs cannot be loaded
- **THEN** the app explains the failure and offers a way to reload the form

### Requirement: Start the configured run
The app SHALL send the label and selected configuration to the runner when the operator submits the form and the quota check permits creation, including explicit confirmation when required.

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

### Requirement: Guard the weekly harness quota on New run
The New run page SHALL display the selected harness's current weekly usage and warn when current usage plus estimated run usage exceeds its configured threshold. The server SHALL use current runner usage and the saved threshold to check submissions and require explicit confirmation before requesting an above-threshold run.

#### Scenario: Choose a harness
- **WHEN** an operator selects or changes the harness
- **THEN** the form shows that harness's weekly usage independently of the case and model selections

#### Scenario: Estimate exceeds the limit
- **WHEN** the current percentage plus the estimated run percentage exceeds the selected harness's threshold
- **THEN** the form warns the operator and keeps Start run available
- **AND** submitting an above-threshold run displays a confirmation step with the projected usage and the threshold before any run is created

#### Scenario: Confirm or cancel
- **WHEN** the operator confirms the displayed run
- **THEN** the server requests creation if the quota check remains available and the confirmation covers the current threshold and projection
- **AND** the operator can return to the entered form values by canceling without creating a run

#### Scenario: Estimate is within the limit
- **WHEN** the current percentage plus the estimated run percentage is at or below the selected harness's threshold
- **THEN** the quota check allows submission without confirmation

#### Scenario: Quota cannot be checked
- **WHEN** the selected configuration lacks current usage or the inputs for a quota estimate
- **THEN** the form explains that the check is unavailable and prevents submission

#### Scenario: Stale or bypassed form checks
- **WHEN** a submission reaches the server and the latest check is unavailable or shows an overage without a matching confirmation
- **THEN** the server preserves the entered values and displays the error or asks for confirmation without requesting creation
