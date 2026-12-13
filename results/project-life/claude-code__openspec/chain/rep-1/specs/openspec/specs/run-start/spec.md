# run-start Specification

## Purpose

Lets people who launch benchmark runs start a new run from Run control, by choosing its label and configuration in a form, instead of calling the runner API by hand.

## Requirements

### Requirement: New run page reachable from the navigation
Run control SHALL serve a New run page at `/runs/new`. Every page SHALL show a navigation in its header with a "Runs" link to the home page (`/`), a "New run" link to `/runs/new` and a "Settings" link to `/settings`, in that order.

#### Scenario: Open from the list
- **GIVEN** the user is on the home page
- **WHEN** they click "New run" in the navigation
- **THEN** the browser shows the New run page at `/runs/new`

#### Scenario: Direct address
- **WHEN** the user opens `/runs/new` directly
- **THEN** the New run page is shown with its form

#### Scenario: Settings link on every page
- **WHEN** the user opens the home, New run, run, compare or Settings page
- **THEN** the header navigation shows "Runs", "New run" and "Settings"

### Requirement: Form fields
The New run page SHALL show a form with exactly these fields, in this order: Label (text input), Case, Harness, Approach, Model (drop-downs), followed by a "Start run" button. Each drop-down option SHALL show the catalogue display name, not the id. There SHALL be no protocol field.

#### Scenario: Fields and names
- **GIVEN** the runner's catalogue has case `toy` named "Bill splitter" and approach `openspec` named "OpenSpec"
- **WHEN** the user opens the New run page
- **THEN** the form shows the fields Label, Case, Harness, Approach, Model in that order and a "Start run" button
- **AND** the Case drop-down offers "Bill splitter" and the Approach drop-down offers "OpenSpec"

### Requirement: Default selections
When the page opens, Case, Harness and Approach SHALL each select the first entry of the runner's corresponding list, and Model SHALL select the first entry of the models offered for that harness. Label SHALL start empty.

#### Scenario: Defaults
- **GIVEN** the runner lists cases starting with `toy`, harnesses starting with `claude-code`, approaches starting with `plan`, and `claude-opus` as the first active `claude-code` model
- **WHEN** the user opens the New run page
- **THEN** Case shows "Bill splitter", Harness "Claude Code", Approach "Native plan mode" and Model "Claude Opus"

### Requirement: Models follow the harness
The Model drop-down SHALL offer only active models whose harness is the selected harness, in the runner's order. Deprecated models SHALL never be offered, neither shown nor disabled. When the user changes the harness, the Model drop-down SHALL be replaced by that harness's models with the first one selected.

#### Scenario: Deprecated model not offered
- **GIVEN** `claude-sonnet-legacy` is a deprecated `claude-code` model
- **WHEN** Harness is "Claude Code"
- **THEN** the Model drop-down offers "Claude Opus", "Claude Sonnet", "Claude Haiku" and nothing else

#### Scenario: Harness change
- **GIVEN** Harness is "Claude Code" and Model is "Claude Sonnet"
- **WHEN** the user selects Harness "Codex"
- **THEN** the Model drop-down offers "GPT Codex" and "GPT Codex Mini", with "GPT Codex" selected

### Requirement: Start a run
Pressing "Start run" SHALL ask the runner to create a run with the entered label and the selected case, harness, approach and model ids, with protocol `one-shot`. While the request is in progress the button SHALL be disabled, so one press creates at most one run. When the runner accepts, the browser SHALL go to the new run's page (`/runs/<id>`, using the id the runner returned).

#### Scenario: Run started
- **GIVEN** the user entered label "openspec after the prompt fix", chose "Bill splitter", "Codex", "OpenSpec", "GPT Codex"
- **WHEN** they press "Start run"
- **THEN** the runner receives a new run with that label and config `toy` / `codex` / `openspec` / `gpt-codex` / `one-shot`
- **AND** the browser shows the new run's page at `/runs/<new id>`, headed "openspec after the prompt fix"

### Requirement: Refusals are explained
When the runner refuses the run, or cannot be reached, the page SHALL stay on the form, keep everything the user entered, and show the runner's error message verbatim in an alert (`role="alert"`). No run is created. The alert SHALL clear when the user presses "Start run" again.

#### Scenario: Invalid label
- **GIVEN** the Label field is empty
- **WHEN** the user presses "Start run"
- **THEN** the page stays on the form and an alert shows the runner's message, e.g. "label is required, 1 to 60 characters"
- **AND** no new run appears in the runs list

#### Scenario: Runner unreachable on submit
- **GIVEN** the runner is down
- **WHEN** the user presses "Start run"
- **THEN** an alert shows that the runner cannot be reached and the form keeps its values

### Requirement: Runner unavailable when the page opens
When the catalogue cannot be loaded, the page SHALL show an alert saying the runner cannot be reached, keep "Start run" disabled, and keep retrying; once the catalogue loads, the alert SHALL clear and the form SHALL become usable.

#### Scenario: Runner comes back
- **GIVEN** the runner is down when the user opens the New run page
- **WHEN** the runner starts answering
- **THEN** within a few seconds the alert disappears and the drop-downs are filled with their defaults
