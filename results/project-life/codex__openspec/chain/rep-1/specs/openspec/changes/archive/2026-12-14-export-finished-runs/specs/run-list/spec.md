## ADDED Requirements

### Requirement: Export finished runs
Run history SHALL provide an Export action that downloads a UTF-8 CSV of runs with status `done` or `failed` in newest-first order. The header SHALL be `id,label,case,harness,approach,model,status,tests_passed,tests_total,input_tokens,output_tokens,cached_tokens,duration_s,cost_usd`.

#### Scenario: History contains finished and active runs
- **WHEN** the operator selects Export
- **THEN** the browser downloads `runs.csv` with one row per finished run in runner order
- **AND** configuration fields contain the stored IDs
- **AND** numeric cells use raw values without grouping separators, with available USD costs formatted to four decimal places
- **AND** failed runs have empty test counts
- **AND** unavailable metrics are empty and recorded zeros are preserved

#### Scenario: Fields contain CSV delimiters
- **WHEN** a field contains a comma, double quote, carriage return, or line feed
- **THEN** the field is wrapped in double quotes and embedded double quotes are doubled
- **AND** record boundaries use CRLF

#### Scenario: No finished runs
- **WHEN** the operator exports history without any finished runs
- **THEN** the CSV contains the header alone

#### Scenario: History fetch fails
- **WHEN** the runner cannot supply history for the export
- **THEN** the app returns an error instead of an empty CSV
