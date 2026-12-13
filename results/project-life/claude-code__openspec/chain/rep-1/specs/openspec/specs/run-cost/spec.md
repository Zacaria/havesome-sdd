# run-cost Specification

## Purpose

Defines what a run cost in US dollars, how that cost is shown, and how the week's spending across runs is totalled, so the team can follow money as well as quota.

## Requirements

### Requirement: Run cost
A run's cost SHALL be (input tokens × input price + output tokens × output price + cached tokens × cached input price) / 1,000,000. The tokens come from the run's `result.cost` and the prices from its model's current catalogue `price`. Cached tokens SHALL count. A run SHALL have a cost once it has a result, and that includes failed runs.

#### Scenario: Done run with cached tokens
- **GIVEN** run r-0008 on Claude Opus (price $15 / $75 / $1.50 per million input / output / cached tokens) with 198,010 input, 31,727 output and 1,260,737 cached tokens
- **WHEN** its cost is shown
- **THEN** it reads "$7.24"

#### Scenario: Failed run after its session
- **GIVEN** failed run r-0009 on GPT Codex Mini ($0.25 / $2 / $0.025) with 59,345 input, 9,118 output and 637,749 cached tokens
- **WHEN** its cost is shown
- **THEN** it reads "$0.05"

#### Scenario: Failed before its session
- **GIVEN** a failed run whose result counts zero tokens
- **WHEN** its cost is shown
- **THEN** it reads "$0.00"

### Requirement: Cost not known
A run SHALL show "—" as its cost while it has no result, which covers queued, building, in-session and verifying runs. It SHALL also show "—" when the catalogue doesn't know its model or the model has no complete price.

#### Scenario: Run still in progress
- **GIVEN** a run with status `session` and no result
- **WHEN** its cost is shown
- **THEN** it reads "—"

#### Scenario: Unknown model
- **GIVEN** a done run whose model is not in the catalogue
- **WHEN** its cost is shown
- **THEN** it reads "—"

### Requirement: Dollar format
Costs SHALL be shown as "$" followed by the amount rounded to two decimals, with no thousands separator, e.g. "$0.68" or "$16.29".

#### Scenario: Less than a cent
- **GIVEN** a run whose cost is $0.004
- **WHEN** its cost is shown
- **THEN** it reads "$0.00"

### Requirement: Weekly spend
The week's spend SHALL be the sum of the costs of the runs created inside the current weekly quota window (from `starts_at` included to `resets_at` excluded, as `GET /v1/quota` reports it), failed runs included. Runs whose cost is not known SHALL add nothing. The sum SHALL be rounded once, at the end. When the window cannot be read, the week's spend is not known and SHALL show as "—".

#### Scenario: Week with finished and running runs
- **GIVEN** the window 2026-12-14T00:00:00Z – 2026-12-21T00:00:00Z
- **AND** runs r-0006 to r-0010 created inside it have costs $3.946422, $3.9981375, $7.2407805, $0.049015975 and $1.057779875
- **AND** run r-0011, created inside it, is still in session
- **AND** runs created before 2026-12-14 have costs too
- **WHEN** the week's spend is shown
- **THEN** it reads "$16.29"

#### Scenario: No run this week
- **GIVEN** no run was created inside the window
- **WHEN** the week's spend is shown
- **THEN** it reads "$0.00"

#### Scenario: Window not readable
- **GIVEN** `GET /v1/quota` fails
- **WHEN** the week's spend is shown
- **THEN** it reads "—"
