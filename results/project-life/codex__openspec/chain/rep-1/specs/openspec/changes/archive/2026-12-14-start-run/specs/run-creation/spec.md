# Run creation

## Purpose

Let operators configure and start benchmark runs from the run history interface.

## ADDED Requirements

### Requirement: Configure a new run from history
The app SHALL offer a New run link from run history and a form with a required label and runner-provided choices for case, harness, approach, and model.

#### Scenario: Open the form
- **WHEN** an operator selects New run from run history
- **THEN** the app shows the label field, four selectors, and a Start run action

#### Scenario: Catalog cannot be loaded
- **WHEN** the runner catalogs cannot be loaded
- **THEN** the app explains the failure and offers a way to reload the form

### Requirement: Start the configured run
The app SHALL send the label and selected configuration to the runner when the operator submits the form.

#### Scenario: Runner accepts the run
- **WHEN** the runner accepts the submission
- **THEN** the app returns to run history and displays the newly created run from the runner

#### Scenario: Runner refuses the run
- **WHEN** the runner refuses the submission
- **THEN** the app shows the runner's reason alongside the submitted values so the operator can correct them
