# Spec Delta

## MODIFIED Requirements

### Requirement: Start the configured run
The app SHALL send the label and selected configuration to the runner when the operator submits the form.

#### Scenario: Runner accepts the run
- **WHEN** the runner accepts the submission
- **THEN** the app opens the dedicated page for the newly created run

#### Scenario: Runner refuses the run
- **WHEN** the runner refuses the submission
- **THEN** the app shows the runner's reason alongside the submitted values so the operator can correct them

