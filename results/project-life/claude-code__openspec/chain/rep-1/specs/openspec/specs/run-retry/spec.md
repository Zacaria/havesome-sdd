# run-retry Specification

## Purpose

Lets people try a failed run again in one click from its page, and shows how a run and its retry are linked.

## Requirements

### Requirement: Retry button on a failed run
The run page SHALL show a "Retry" button below the failure reason when, and only when, the run has failed and has not been retried yet (it has no `retried_by`). The button SHALL appear for any failure reason.

#### Scenario: Failed run not yet retried
- **GIVEN** run r-0006 has status `failed`, failure reason "infra: image build failed", and no `retried_by`
- **WHEN** the user opens `/runs/r-0006`
- **THEN** a "Retry" button is shown below "Reason: infra: image build failed"

#### Scenario: Agent failure can be retried too
- **GIVEN** a failed run whose reason starts with `agent:` and that has no `retried_by`
- **WHEN** its page is shown
- **THEN** the "Retry" button is shown

#### Scenario: Runs that are not failed
- **GIVEN** a run with status `queued`, `build`, `session`, `verify` or `done`
- **WHEN** its page is shown
- **THEN** no "Retry" button is shown

### Requirement: Retry starts the run again and opens it
Clicking "Retry" SHALL ask the runner to retry the run straight away, with no confirmation. While the request is in flight, the button SHALL be disabled and read "Retrying…". When the runner accepts, the browser SHALL open the new run's page.

#### Scenario: Successful retry
- **GIVEN** the page of failed run r-0006, not yet retried
- **WHEN** the user clicks "Retry" and the runner answers with new run r-0007
- **THEN** the browser shows `/runs/r-0007`

#### Scenario: No double submit
- **GIVEN** the user clicked "Retry" and the runner has not answered yet
- **WHEN** the user looks at the button
- **THEN** it is disabled and reads "Retrying…"

### Requirement: Run already retried elsewhere
When the runner refuses the retry because the run was already retried, the page SHALL read the run again and open the page of its existing retry. If the page can't find the retry, it SHALL show the runner's message as it does for other refusals.

#### Scenario: Someone else retried first
- **GIVEN** the page of failed run r-0006 still shows "Retry", but r-0006 was retried as r-0007 meanwhile
- **WHEN** the user clicks "Retry" and the runner answers `409 already_retried`
- **THEN** the browser shows `/runs/r-0007`

### Requirement: Retry refusals are explained
When the runner refuses the retry for any other reason, or cannot be reached, the page SHALL stay on the run, show the runner's message as-is in an alert (`role="alert"`), and enable the "Retry" button again. When the runner gives no message, the alert SHALL say the runner refused the retry and give the HTTP status.

#### Scenario: Runner refuses
- **GIVEN** the page of failed run r-0006
- **WHEN** the user clicks "Retry" and the runner answers `409` with message "Run r-0006 has not failed"
- **THEN** the page still shows r-0006, an alert reads "Run r-0006 has not failed", and "Retry" can be clicked again

#### Scenario: Runner unreachable
- **GIVEN** the page of failed run r-0006
- **WHEN** the user clicks "Retry" and the runner cannot be reached
- **THEN** the page still shows r-0006 with an alert explaining that the runner cannot be reached, and "Retry" can be clicked again

### Requirement: Retried as link
A failed run that was retried SHALL show "Retried as <retry id>" in place of the "Retry" button, where the id links to the retry's page.

#### Scenario: Already retried run
- **GIVEN** failed run r-0006 with `retried_by` r-0007
- **WHEN** the user opens `/runs/r-0006`
- **THEN** no "Retry" button is shown
- **AND** "Retried as r-0007" is shown, with "r-0007" linking to `/runs/r-0007`

### Requirement: Retry of link
A run that is a retry SHALL show "Retry of <original id>" right below its heading, where the id links to the original run's page. Only the direct original SHALL be shown, not earlier runs in the chain.

#### Scenario: Retry run page
- **GIVEN** run r-0007 with `retry_of` r-0006
- **WHEN** the user opens `/runs/r-0007`
- **THEN** "Retry of r-0006" is shown below the heading, with "r-0006" linking to `/runs/r-0006`

#### Scenario: First attempt
- **GIVEN** a run with no `retry_of`
- **WHEN** its page is shown
- **THEN** no "Retry of" line is shown

#### Scenario: Retry that failed and was retried again
- **GIVEN** run r-0007 with `retry_of` r-0006, status `failed`, and `retried_by` r-0009
- **WHEN** the user opens `/runs/r-0007`
- **THEN** both "Retry of r-0006" and "Retried as r-0009" are shown, and r-0006's own original is not mentioned
