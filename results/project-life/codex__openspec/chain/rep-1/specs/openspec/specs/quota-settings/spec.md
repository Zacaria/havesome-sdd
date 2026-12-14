# quota-settings Specification

## Purpose

Let operators set and retain their preferred weekly quota threshold for each harness.

## Requirements

### Requirement: Configure harness quota thresholds
The app SHALL provide a Settings page accessible from run history with an editable weekly quota threshold for each runner harness. The app SHALL accept percentages from 0 through 100 inclusive and persist them by harness ID across restarts.

#### Scenario: Open Settings
- **WHEN** an operator opens Settings
- **THEN** the app shows each harness with its saved threshold or a default of 90% if unset

#### Scenario: Save distinct thresholds
- **WHEN** the operator saves different valid thresholds for two harnesses
- **THEN** each harness uses its own saved threshold on subsequent visits and submissions

#### Scenario: Reject invalid settings
- **WHEN** a threshold is blank, nonnumeric, or outside the allowed range
- **THEN** the app explains the error and retains all previously saved thresholds
