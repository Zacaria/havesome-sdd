## ADDED Requirements

### Requirement: Preview model details and run cost
The New run page SHALL display the selected model's context window and its input, output, and cached-input prices in USD per million tokens. Given both a selected model and case, it SHALL estimate USD cost and percentage of weekly quota using the runner's typical case token counts.

#### Scenario: Select a model
- **WHEN** a model is selected
- **THEN** its context window in tokens and its token rates appear even if no case is selected

#### Scenario: Select a model and a case
- **WHEN** both a model and case are selected
- **THEN** the form shows estimated USD cost based on the input and output rates and estimated weekly quota usage based on total typical tokens

#### Scenario: Revise a selection
- **WHEN** either selection changes or is cleared
- **THEN** the form updates the preview and removes any figures that no longer apply

#### Scenario: Estimate data is unavailable
- **WHEN** a required value is missing from the runner catalogs
- **THEN** the affected figure is shown as unavailable and the operator can still submit the form
