# run-settings Specification

## Purpose

Lets people who launch benchmark runs choose, per harness, how much of the weekly subscription quota a run may take before Run control warns them, on a Settings page kept in their browser.

## Requirements

### Requirement: Settings page reachable from the navigation
Run control SHALL serve a Settings page at `/settings` (and `/settings/`), showing the header navigation shared by every page, with its "Settings" link marked as the current page.

#### Scenario: Open from the navigation
- **GIVEN** the user is on the home page
- **WHEN** they click "Settings" in the navigation
- **THEN** the browser shows the Settings page at `/settings`

### Requirement: One limit field per harness
The Settings page SHALL show a form with one number field per catalogue harness, in catalogue order, labelled exactly "<harness name> limit (%)", followed by one "Save" button. Each field SHALL show the harness's saved limit, or 95 when none was saved.

#### Scenario: First visit
- **GIVEN** the catalogue's harnesses are Claude Code then Codex
- **AND** no limit was ever saved in this browser
- **WHEN** the user opens the Settings page
- **THEN** it shows "Claude Code limit (%)" with 95, then "Codex limit (%)" with 95, then a "Save" button

### Requirement: Saving the limits
Pressing "Save" with valid values SHALL save every field's limit in the browser and show a status message "Settings saved." Saved limits SHALL survive a reload and SHALL apply to the weekly quota guard of the New run and run pages opened in the same browser.

#### Scenario: Limit kept after reload
- **GIVEN** the user sets "Claude Code limit (%)" to 99 and presses "Save"
- **WHEN** they reload the Settings page
- **THEN** "Claude Code limit (%)" shows 99 and "Codex limit (%)" shows 95

### Requirement: Valid limit values
A limit SHALL be a number from 0 to 100 inclusive; decimals are allowed. When any field is empty or out of range, pressing "Save" SHALL save nothing and SHALL show "Enter a number between 0 and 100." next to each invalid field.

#### Scenario: Out of range
- **WHEN** the user enters 120 for Codex and presses "Save"
- **THEN** nothing is saved and "Enter a number between 0 and 100." is shown for the Codex field

#### Scenario: Decimal accepted
- **WHEN** the user enters 92.5 for Claude Code and presses "Save"
- **THEN** the limit 92.5 is saved

### Requirement: Catalogue unreachable
When the harness catalogue cannot be read, the Settings page SHALL show the alert "Cannot reach the runner. Retrying…" and try again every few seconds, showing the form once the catalogue loads.

#### Scenario: Runner down
- **GIVEN** the runner is unreachable
- **WHEN** the user opens the Settings page
- **THEN** an alert reads "Cannot reach the runner. Retrying…"
