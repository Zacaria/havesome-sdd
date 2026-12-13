## Purpose

Keeps people who launch benchmark runs from burning a harness's weekly subscription quota: the New run page shows each harness's weekly usage, and starting or retrying a run that would take its harness over 90 % is refused before the runner is asked.

## ADDED Requirements

### Requirement: Weekly quota usage lines
The New run page SHALL show, under the Estimate section and shown or hidden with it, a section headed "Weekly quota" with one line per catalogue harness, in catalogue order, reading exactly "<harness name>: <used> % of the weekly quota used", where `<used>` is the harness's reported `used_pct` with exactly one decimal. Harnesses the catalogue doesn't know SHALL NOT be shown.

#### Scenario: Unknown harness in the report
- **GIVEN** the quota report has an entry for a harness the catalogue doesn't list
- **THEN** no line is shown for it

#### Scenario: Usage of every harness
- **GIVEN** the catalogue's harnesses are Claude Code then Codex
- **AND** the quota report says Claude Code used 88.6 and Codex used 41
- **WHEN** the user opens the New run page
- **THEN** under the Estimate section the Weekly quota section shows "Claude Code: 88.6 % of the weekly quota used" then "Codex: 41.0 % of the weekly quota used"

#### Scenario: Rounded to one decimal
- **GIVEN** the quota report says Claude Code used 89.56
- **THEN** the line reads "Claude Code: 89.6 % of the weekly quota used"

### Requirement: Unknown usage line
When the quota report has no number for a harness, or cannot be read, that harness's line SHALL show "unknown" in place of the number.

#### Scenario: Harness missing from the report
- **GIVEN** the quota report has no entry for Codex
- **THEN** the line reads "Codex: unknown % of the weekly quota used"

### Requirement: Usage stays current
While the New run page is open, the quota usage SHALL be read again about every 2 seconds, and the lines and the guard SHALL follow the latest values without the user reloading the page.

#### Scenario: Usage goes up while the page is open
- **GIVEN** the New run page shows "Claude Code: 88.6 % of the weekly quota used"
- **WHEN** a Claude Code run finishes and the runner reports 89.2
- **THEN** within a few seconds the line reads "Claude Code: 89.2 % of the weekly quota used"

### Requirement: Projected usage of the selected harness
The projected usage of a run SHALL be the harness's `used_pct` from the quota report plus the run's estimated quota as the "Estimated quota" line shows it (two decimals). It SHALL be unknown when the report can't be read, has no number for the harness, or the estimate is unknown.

#### Scenario: Reported usage plus the estimate
- **GIVEN** Claude Code used 88.6
- **AND** the run being started shows "Estimated quota: 0.44 %"
- **THEN** the projected usage is 89.04

#### Scenario: Estimate counted as shown
- **GIVEN** the selected case and model give 0.444 quota points, shown as "Estimated quota: 0.44 %"
- **AND** Claude Code used 89.56
- **THEN** the projected usage is exactly 90

#### Scenario: Only the selected harness counts
- **GIVEN** Claude Code used 99 and Codex used 41
- **WHEN** the user selects a Codex run with an estimated quota of 0.37
- **THEN** the projected usage is 41.37

### Requirement: Runs over 90 % are blocked
When the projected usage of the selected harness is above 90, the New run page SHALL disable "Start run" and show an alert (`role="alert"`) reading exactly "This run would take <harness name> over 90 % of its weekly quota." A projection of exactly 90 SHALL be allowed. There SHALL be no way to override the block. The block SHALL follow the selection: changing the case, harness or model, or new quota values, SHALL lift or apply it immediately.

#### Scenario: Over the limit
- **GIVEN** Claude Code used 89.6
- **WHEN** the user selects case Bill splitter and model Claude Opus (estimated quota 0.44)
- **THEN** "Start run" is disabled
- **AND** an alert reads "This run would take Claude Code over 90 % of its weekly quota."

#### Scenario: Exactly 90 is allowed
- **GIVEN** Claude Code used 89.56
- **WHEN** the user selects a run with an estimated quota of 0.44
- **THEN** "Start run" is enabled and no quota alert is shown

#### Scenario: A cheaper selection lifts the block
- **GIVEN** the Claude Opus run is blocked
- **WHEN** the user selects a Claude Code model whose run fits under 90
- **THEN** the alert disappears and "Start run" is enabled

#### Scenario: Another harness is not blocked
- **GIVEN** Claude Code is blocked and Codex used 41
- **WHEN** the user selects the harness Codex
- **THEN** "Start run" is enabled and no quota alert is shown

### Requirement: Unknown usage blocks the run
When the projection of the selected harness is unknown, the New run page SHALL disable "Start run" and show an alert (`role="alert"`) reading "Cannot check the weekly quota of <harness name>." The block SHALL lift as soon as the projection can be computed and is at most 90.

#### Scenario: Quota report unreachable
- **GIVEN** the catalogue loaded but the quota report cannot be read
- **THEN** "Start run" is disabled and an alert reads "Cannot check the weekly quota of Claude Code."

#### Scenario: Estimate unknown
- **GIVEN** the selected case has no typical tokens
- **THEN** "Start run" is disabled and an alert reads "Cannot check the weekly quota of Claude Code."

### Requirement: Checked again on start
When the user presses "Start run", the page SHALL read the quota report again and recompute the projection before asking the runner to create the run. If the run is then blocked, the page SHALL show the matching alert, disable "Start run" and create no run.

#### Scenario: Usage changed since the last refresh
- **GIVEN** the page last saw Claude Code at 88.6
- **AND** the runner now reports 89.8
- **WHEN** the user presses "Start run" on a run with an estimated quota of 0.44
- **THEN** no run is created and an alert reads "This run would take Claude Code over 90 % of its weekly quota."

### Requirement: Retries are guarded too
When the user clicks "Retry" on a failed run, the run page SHALL compute the projection for the failed run's harness, case and model before asking the runner. When it is above 90 or unknown, the page SHALL stay on the run, show the same alert text as the New run page in an alert, not ask the runner, and leave "Retry" clickable so that a new click checks again.

#### Scenario: Retry over the limit
- **GIVEN** failed run r-0006 is a Claude Code run on Claude Opus with an estimated quota of 0.44
- **AND** Claude Code used 89.8
- **WHEN** the user clicks "Retry"
- **THEN** no retry is created, the page still shows r-0006 and an alert reads "This run would take Claude Code over 90 % of its weekly quota."

#### Scenario: Retry within the limit
- **GIVEN** Claude Code used 88.6
- **WHEN** the user clicks "Retry" on r-0006
- **THEN** the retry is created and its page opens
