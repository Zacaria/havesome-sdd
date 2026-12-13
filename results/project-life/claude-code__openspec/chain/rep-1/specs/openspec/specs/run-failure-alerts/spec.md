# run-failure-alerts Specification

## Purpose

Tells people who launch benchmark runs, on whichever Run control page they are, as soon as a run fails, with a way to open that run, until they dismiss it.

## Requirements

### Requirement: Alert when a watched run fails
Every Run control page (Runs, run page, New run, Compare, Settings) SHALL check the runner's runs every 2 seconds. When a run that this browser last saw with a status other than `failed` is now `failed`, the page SHALL show an alert for it within one refresh. A run whose status was already `failed` the first time this browser saw it SHALL never raise an alert. A retry that fails SHALL alert like any other run. A run SHALL raise at most one alert.

#### Scenario: Run fails while the user is on another page
- **GIVEN** the user is on the Settings page
- **AND** run r-0012 was seen with status `session`
- **WHEN** r-0012 becomes `failed`
- **THEN** within one 2-second refresh the Settings page shows an alert for r-0012

#### Scenario: Run already failed when first seen
- **GIVEN** run r-0003 is `failed`
- **WHEN** the user opens Run control for the first time in this browser
- **THEN** no alert is shown for r-0003

#### Scenario: Failed retry
- **GIVEN** retry r-0013 was seen with status `build`
- **WHEN** r-0013 becomes `failed`
- **THEN** an alert is shown for r-0013

#### Scenario: Run fails while the app is closed
- **GIVEN** run r-0012 was seen with status `session` and every Run control page was then closed
- **WHEN** r-0012 fails and the user later opens any Run control page
- **THEN** an alert is shown for r-0012

#### Scenario: Run on its own page
- **GIVEN** the user is on the page of run r-0012, which is in session
- **WHEN** r-0012 fails
- **THEN** the alert for r-0012 is shown on that page too

### Requirement: Alert content
An alert SHALL read exactly `<id> "<label>" failed: <reason>`, e.g. `r-0012 "Mini plan" failed: infra: image build failed`, where reason is the run's failure reason. It SHALL contain an "Open run" link to the run's page (`/runs/<id>`) and a "Dismiss" button. It SHALL NOT show the phase, case or model, and SHALL NOT offer a Retry action. Alerts SHALL be announced to assistive technology. When several alerts are shown, the most recent failure SHALL be first.

#### Scenario: Alert text and link
- **GIVEN** run r-0012 labelled "Mini plan" fails with reason "agent: session timed out"
- **WHEN** the alert appears
- **THEN** it reads `r-0012 "Mini plan" failed: agent: session timed out`
- **AND** its "Open run" link goes to `/runs/r-0012`

#### Scenario: Two failures
- **GIVEN** r-0012 fails, then r-0014 fails
- **THEN** two alerts are shown, r-0014's above r-0012's

### Requirement: Alerts persist until dismissed
An alert SHALL stay on every Run control page, including after navigation and reload, until the user presses its "Dismiss" button; it SHALL NOT hide by itself. Opening the run SHALL NOT dismiss it. A dismissed alert SHALL disappear from every open Run control page in the same browser and SHALL never come back. Alerts SHALL keep showing while the runner is unreachable.

#### Scenario: Alert survives navigation and reload
- **GIVEN** an alert for r-0012 is shown on the Runs page
- **WHEN** the user opens the New run page, then reloads it
- **THEN** the alert for r-0012 is still shown

#### Scenario: Dismiss
- **GIVEN** an alert for r-0012 is shown
- **WHEN** the user presses its "Dismiss" button
- **THEN** the alert disappears, and it does not reappear on any page, after reload, or on later refreshes

#### Scenario: Opening the run keeps the alert
- **GIVEN** an alert for r-0012 is shown
- **WHEN** the user clicks "Open run"
- **THEN** the run page of r-0012 opens and still shows the alert
