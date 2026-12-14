## MODIFIED Requirements

### Requirement: Start the configured run
The app SHALL send the label and selected configuration to the runner when the operator submits the form and the quota check permits creation, including explicit confirmation when required.

#### Scenario: Runner accepts the run
- **WHEN** the runner accepts the submission
- **THEN** the app opens the dedicated page for the newly created run

#### Scenario: Runner refuses the run
- **WHEN** the runner refuses the submission
- **THEN** the app shows the runner's reason alongside the submitted values so the operator can correct them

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
