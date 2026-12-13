# run-quota Specification

## Purpose

Keeps people who launch benchmark runs from burning a harness's weekly subscription quota: the New run page shows each harness's weekly usage, and starting or retrying a run that would take its harness over 90 % is refused before the runner is asked.

## Requirements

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

### Requirement: Checked again on start
When the user presses "Start run", the page SHALL read the quota report again and recompute the projection before asking the runner to create the run. If a quota alert is then shown and "Start anyway" is not ticked (because the alert newly appeared or its text changed), the page SHALL show the alert with the unticked checkbox, disable "Start run" and create no run. If the alert is unchanged and "Start anyway" is still ticked, the run SHALL be created.

#### Scenario: Usage changed since the last refresh
- **GIVEN** the page last saw Claude Code at 94.0 with limit 95 and showed no alert
- **AND** the runner now reports 94.8
- **WHEN** the user presses "Start run" on a run with an estimated quota of 0.44
- **THEN** no run is created, an alert reads "This run would take Claude Code over 95 % of its weekly quota." and "Start anyway" is shown unticked

#### Scenario: Already confirmed
- **GIVEN** the alert "This run would take Claude Code over 95 % of its weekly quota." is shown and "Start anyway" is ticked
- **WHEN** the user presses "Start run" and the fresh check gives the same alert
- **THEN** the run is created

### Requirement: Retries are guarded too
When the user clicks "Retry" on a failed run, the run page SHALL compute the projection for the failed run's harness, case and model, against that harness's limit, before asking the runner. When it is above the limit or unknown, the page SHALL ask for confirmation in a dialog reading "<alert text> Retry anyway?". If the user confirms, the retry SHALL be created. If they cancel, the page SHALL stay on the run, show the alert text in an alert, not ask the runner, and leave "Retry" clickable.

#### Scenario: Retry over the limit, confirmed
- **GIVEN** failed run r-0006 is a Claude Code run on Claude Opus with an estimated quota of 0.44
- **AND** Claude Code used 94.8 with limit 95
- **WHEN** the user clicks "Retry" and confirms "This run would take Claude Code over 95 % of its weekly quota. Retry anyway?"
- **THEN** the retry is created and its page opens

#### Scenario: Retry over the limit
- **GIVEN** the same run and usage
- **WHEN** the user clicks "Retry" and cancels the dialog
- **THEN** no retry is created, the page still shows r-0006 and an alert reads "This run would take Claude Code over 95 % of its weekly quota."

#### Scenario: Retry within the limit
- **GIVEN** Claude Code used 88.6 with limit 95
- **WHEN** the user clicks "Retry" on r-0006
- **THEN** no dialog is shown, the retry is created and its page opens

### Requirement: Limit per harness
The weekly quota limit of a harness SHALL be the limit saved for it on the Settings page, or 95 when none was saved (or the saved value cannot be read). The guard SHALL read the current limit each time it is recomputed, so a change saved on the Settings page applies without reloading the New run page.

#### Scenario: Default limit
- **GIVEN** no limit was saved for Claude Code
- **AND** Claude Code used 94.6
- **WHEN** the user selects a run with an estimated quota of 0.44
- **THEN** no quota alert is shown and "Start run" is enabled

#### Scenario: Saved limit
- **GIVEN** the Claude Code limit is saved as 80
- **AND** Claude Code used 79.8
- **WHEN** the user selects a run with an estimated quota of 0.44
- **THEN** an alert reads "This run would take Claude Code over 80 % of its weekly quota."

### Requirement: Runs over the limit are warned
When the projected usage of the selected harness is above its limit, the New run page SHALL show an alert (`role="alert"`) reading exactly "This run would take <harness name> over <limit> % of its weekly quota.", where `<limit>` is the limit written as a plain number (95, 92.5). A projection exactly at the limit SHALL be allowed with no warning. The warning SHALL follow the selection and new quota values immediately.

#### Scenario: Over the limit
- **GIVEN** the Claude Code limit is 95 and Claude Code used 94.8
- **WHEN** the user selects case Bill splitter and model Claude Opus (estimated quota 0.44)
- **THEN** an alert reads "This run would take Claude Code over 95 % of its weekly quota."
- **AND** a "Start anyway" checkbox is shown, unticked, and "Start run" is disabled

#### Scenario: Exactly the limit is allowed
- **GIVEN** the Claude Code limit is 95 and Claude Code used 94.56
- **WHEN** the user selects a run with an estimated quota of 0.44
- **THEN** "Start run" is enabled and neither a quota alert nor "Start anyway" is shown

#### Scenario: A cheaper selection lifts the warning
- **GIVEN** the Claude Opus run is warned
- **WHEN** the user selects a Claude Code model whose run fits under the limit
- **THEN** the alert and the "Start anyway" checkbox disappear and "Start run" is enabled

### Requirement: Unknown usage is warned
When the projection of the selected harness is unknown, the New run page SHALL show an alert (`role="alert"`) reading "Cannot check the weekly quota of <harness name>." with the "Start anyway" checkbox, in the same way as a run over the limit. Until the first quota read has finished, "Start run" SHALL stay disabled without an alert.

#### Scenario: Quota report unreachable
- **GIVEN** the catalogue loaded but the quota report cannot be read
- **THEN** an alert reads "Cannot check the weekly quota of Claude Code." with an unticked "Start anyway" checkbox, and "Start run" is disabled

### Requirement: Start anyway
While a quota alert is shown, "Start run" SHALL be enabled only when "Start anyway" is ticked. The checkbox SHALL be unticked whenever the alert appears or its text changes, and hidden while no quota alert is shown.

#### Scenario: Confirming the warning
- **GIVEN** the alert "This run would take Claude Code over 95 % of its weekly quota." is shown
- **WHEN** the user ticks "Start anyway" and presses "Start run"
- **THEN** the run is created and its page opens

#### Scenario: Warning changes after ticking
- **GIVEN** the user ticked "Start anyway" for a Claude Code warning
- **WHEN** they switch to a Codex run that is also over its limit
- **THEN** the alert names Codex, "Start anyway" is unticked and "Start run" is disabled

#### Scenario: Usage refresh keeps the tick
- **GIVEN** the user ticked "Start anyway"
- **WHEN** a quota refresh changes the usage but the alert text stays the same
- **THEN** "Start anyway" stays ticked
