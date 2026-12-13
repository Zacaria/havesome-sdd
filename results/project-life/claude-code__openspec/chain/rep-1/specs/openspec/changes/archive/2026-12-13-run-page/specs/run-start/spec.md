# Spec Delta

## MODIFIED Requirements

### Requirement: Start a run
Pressing "Start run" SHALL ask the runner to create a run with the entered label and the selected case, harness, approach and model ids, with protocol `one-shot`. While the request is in progress the button SHALL be disabled, so one press creates at most one run. When the runner accepts, the browser SHALL go to the new run's page (`/runs/<id>`, using the id the runner returned).

#### Scenario: Run started
- **GIVEN** the user entered label "openspec after the prompt fix", chose "Bill splitter", "Codex", "OpenSpec", "GPT Codex"
- **WHEN** they press "Start run"
- **THEN** the runner receives a new run with that label and config `toy` / `codex` / `openspec` / `gpt-codex` / `one-shot`
- **AND** the browser shows the new run's page at `/runs/<new id>`, headed "openspec after the prompt fix"
