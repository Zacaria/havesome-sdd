# run-failure-alerts Specification

## Purpose

Notify operators of newly observed failures in the shared run list while they work anywhere in the app.

## Requirements

### Requirement: Alert on an observed run failure

The app SHALL show one alert for any run in the shared list as soon as it observes the run transition from a non-failed status to failed. A run first observed as failed SHALL never raise an alert.

#### Scenario: An observed run fails while another page is open

- **GIVEN** the app has observed a run in a non-failed status
- **WHEN** the app observes that run as failed while the operator is on any app page
- **THEN** the app shows an alert that identifies the run and provides a link to its detail page

#### Scenario: A run is already failed on first observation

- **WHEN** the app first observes a run in the failed status
- **THEN** the app shows no alert for that run on this or subsequent observations

### Requirement: Retain and dismiss run failure alerts

The app SHALL keep each alert visible on every page and after reload until dismissed. A dismissed alert SHALL never reappear.

#### Scenario: Navigate with a pending alert

- **GIVEN** a run failure alert is visible
- **WHEN** the operator navigates, follows the alert's run link, or reloads
- **THEN** the alert remains visible and can still be dismissed

#### Scenario: Dismiss one of several alerts

- **GIVEN** multiple run failure alerts are visible
- **WHEN** the operator dismisses one alert
- **THEN** only that alert disappears
- **AND** subsequent observations, navigation, and reloads do not bring that alert back
