# run-estimate Specification

## Purpose

Lets people who launch benchmark runs see, on the New run page and before starting, what the selected model offers (context window, input and output prices) and what the run is expected to cost in dollars and in weekly subscription quota.

## Requirements

### Requirement: Model details section
The New run page SHALL show, under the form, a section headed "Model" with these lines for the selected model, in this order: "Context window: <size> tokens", "Input: $<price> / M tokens" (`price.input_per_mtok`) and "Output: $<price> / M tokens" (`price.output_per_mtok`). Prices SHALL have two decimals. The cached-input price SHALL NOT be shown.

#### Scenario: Opus details
- **GIVEN** the selected model has `context_window` 200000 and prices 15 input and 75 output per million tokens
- **WHEN** the user looks at the New run page
- **THEN** the Model section shows "Context window: 200K tokens", "Input: $15.00 / M tokens" and "Output: $75.00 / M tokens"
- **AND** no cached-input price is shown

### Requirement: Context window size format
The context window SHALL be written in millions with "M" when it is at least 1,000,000, otherwise in thousands with "K", with at most one decimal and no trailing ".0".

#### Scenario: Thousands
- **GIVEN** the selected model has `context_window` 400000
- **THEN** the Model section shows "Context window: 400K tokens"

#### Scenario: Millions
- **GIVEN** the selected model has `context_window` 1000000
- **THEN** the Model section shows "Context window: 1M tokens"

#### Scenario: Fractional millions
- **GIVEN** the selected model has `context_window` 1500000
- **THEN** the Model section shows "Context window: 1.5M tokens"

### Requirement: Estimated cost
The New run page SHALL show, under the Model section, a section headed "Estimate" whose first line is "Estimated cost: $<dollars>", with dollars = (`typical_tokens.input` × `price.input_per_mtok` + `typical_tokens.output` × `price.output_per_mtok`) / 1,000,000 for the selected case and model, rounded to two decimals. Cached tokens SHALL NOT be counted.

#### Scenario: Bill splitter on Opus
- **GIVEN** the selected case has typical tokens 60000 input and 14000 output
- **AND** the selected model costs 15 input and 75 output per million tokens
- **THEN** the Estimate section shows "Estimated cost: $1.95"

### Requirement: Estimated quota
The Estimate section's second line SHALL be "Estimated quota: <pct> %", with pct = (`typical_tokens.input` + `typical_tokens.output`) / 1,000,000 × `quota.pct_per_mtok`, rounded to two decimals. It SHALL show only the run's own share, not the harness's current weekly usage.

#### Scenario: Bill splitter on Opus
- **GIVEN** the selected case has typical tokens 60000 input and 14000 output
- **AND** the selected model uses 6 quota points per million tokens
- **THEN** the Estimate section shows "Estimated quota: 0.44 %"

### Requirement: Missing catalogue data
When a value needed for a line of the Model or Estimate section is missing or not a number, that line SHALL show "unknown" in place of the value.

#### Scenario: Missing price
- **GIVEN** the selected model has no `price`
- **THEN** the Model section shows "Input: unknown" and "Output: unknown"
- **AND** the Estimate section shows "Estimated cost: unknown"

#### Scenario: Missing typical tokens
- **GIVEN** the selected case has no `typical_tokens`
- **THEN** the Estimate section shows "Estimated cost: unknown" and "Estimated quota: unknown"

### Requirement: Sections follow the selection
Both sections SHALL be shown as soon as the catalogue is loaded, for the default selections, and SHALL update immediately when the case, harness or model changes. Both sections SHALL be hidden while the catalogue has not loaded and when no model is selected.

#### Scenario: Shown with defaults
- **GIVEN** the runner's first case is "Bill splitter" and the first model of the first harness is "Claude Opus"
- **WHEN** the user opens the New run page
- **THEN** the Model section shows Claude Opus's details and the Estimate section shows "Estimated cost: $1.95" and "Estimated quota: 0.44 %"

#### Scenario: Change the model
- **WHEN** the user selects "Claude Haiku" in the Model drop-down
- **THEN** both sections show Claude Haiku's values

#### Scenario: Change the case
- **WHEN** the user selects another case
- **THEN** the Estimate section shows that case's estimate and the Model section is unchanged

#### Scenario: Change the harness
- **WHEN** the user selects the harness "Codex"
- **THEN** both sections show the values of the first Codex model, now selected
