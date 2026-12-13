# Feature Specification: Quota limit per harness, warn instead of block (Run control — Ticket 9)

**Feature Branch**: `009-quota-limit-settings`

**Created**: 2026-12-13

**Status**: Clarified

**Input**: User description: "Ticket 9 — Change of plan on the quota. The 90 % wall from ticket 8 got in our way more than it helped: some weeks we want to push to the end, some weeks we want to keep a margin. The limit is now a setting, one per harness, on a Settings page. Going over the limit no longer forbids the run: warn me and let me start it anyway if I confirm."

## Clarifications

### Session 2026-12-13

- Q: What limit applies when none is saved? → A: 95 % for every harness (R9.1: "a number field per harness… default 95").
- Q: How does the user confirm an over-limit start? → A: Alert "This run would take Claude Code over 95 % of its weekly quota." (the harness's current limit) plus a checkbox labelled "Start anyway"; "Start run" works only once it is ticked (R9.3).
- Q: Does Retry follow the same rule? → A: PO has no preference; decided: yes — same alert and "Start anyway" checkbox on the run page, Retry works only once it is ticked.
- Q: Unknown usage — block or warn? → A: PO has no preference; decided: warn with "The weekly quota usage of <Harness> is unknown." and the same "Start anyway" checkbox (no hard block left).
- Q: What values may a limit take? → A: PO has no preference; decided: whole numbers from 1 to 100.
- Q: Where are the limits kept? → A: Saved in the browser, still there after a reload (R9.1) — not on the server, not in the runner.
- Q: Settings page design? → A: No material; plain and readable: a "Settings" link in the top bar; one labelled number field per harness, a "Save" button, "Settings saved." after saving.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Set the weekly quota limit of each harness (Priority: P1)

On the Settings page, the user sees one number field per harness, labelled with the harness's name, holding its weekly quota limit in % (95 until changed). They change it, e.g. Claude Code 100 for a push week, Codex 70 to keep a margin, and press "Save". The limits stay in this browser after a reload, and the New run page and Retry use them.

**Why this priority**: The core of the ticket: the limit is no longer fixed.

**Independent Test**: Open Settings, set Claude Code to 75, Save, reload: 75 is shown; on the New run page a Claude Code run that would go over 75 % shows the alert "This run would take Claude Code over 75 % of its weekly quota."

**Acceptance Scenarios**:

1. **Given** no limit was ever saved in this browser, **When** the user opens Settings, **Then** every harness the runner lists has a field showing 95.
2. **Given** Settings, **When** the user sets valid values and presses "Save", **Then** "Settings saved." is shown and the values are still there after a reload.
3. **Given** Settings, **When** a field is empty, not a whole number, or outside 1–100, **Then** nothing is saved and the field is marked with "Enter a whole number from 1 to 100."
4. **Given** a saved limit, **When** the New run page is opened (or reloaded), **Then** the check uses that limit.

---

### User Story 2 - Warned, not blocked, when going over the limit (Priority: P1)

When starting the chosen run would take the harness over its limit, the New run page shows the alert "This run would take <Harness> over <limit> % of its weekly quota." and a checkbox "Start anyway". "Start run" works only once the box is ticked. A run at or under the limit starts as before with no alert and no checkbox.

**Why this priority**: The other half of the ticket: the wall becomes a warning.

**Independent Test**: Claude Code at 88.6 %, limit 90, a case/model whose estimate exceeds 1.4 %: alert and unticked checkbox, "Start run" disabled; tick "Start anyway" → "Start run" enabled and the run starts. Post the form directly without the box → no run.

**Acceptance Scenarios**:

1. **Given** projected usage is over the harness's limit, **When** the user looks at the form, **Then** the alert with the current limit and an unticked "Start anyway" checkbox are shown, and "Start run" is disabled.
2. **Given** that state, **When** the user ticks "Start anyway" and presses "Start run", **Then** the run is created and its page opens.
3. **Given** projected usage over the limit, **When** the form is submitted without "Start anyway" (stale page, direct post), **Then** no run is created and the New run page is shown again with the choices kept, the alert and the unticked checkbox.
4. **Given** the user switches case, model or harness to a choice that fits, **Then** the alert and checkbox disappear and "Start run" is enabled; switching back shows them again, unticked.
5. **Given** projected usage at most the limit, **When** "Start run" is pressed, **Then** the run starts with no extra step.
6. **Given** a failed run whose retry would take its harness over its limit, **When** the user presses Retry, **Then** no run is created and the run page shows the same alert with a "Start anyway" checkbox next to Retry; Retry works once it is ticked.
7. **Given** usage or an estimate is unknown, **Then** the alert reads "The weekly quota usage of <Harness> is unknown." and the same "Start anyway" checkbox is required.

### Edge Cases

- Exactly at the limit: fits (no alert); "over" means strictly above, compared on unrounded values (as in Ticket 8).
- A harness listed by the runner but with no saved limit (new harness, new browser, storage cleared or unavailable) uses 95.
- A stored value that is not a whole number 1–100 is ignored (95 used).
- The limit is kept per browser: another browser or machine has its own limits. A submission that carries no valid limit (e.g. posted directly) is checked against 95.
- Ticked "Start anyway" applies to the submission only; a refused or redisplayed form shows the box unticked.
- The usage line ("Claude Code: 88.6 % of the weekly quota used") is unchanged.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST offer a Settings page, linked from the top bar of every page, with one number field per harness the runner lists (labelled with its display name) and a "Save" button.
- **FR-002**: Limits MUST be saved in the user's browser and still be there after a reload; nothing is stored on the server or the runner.
- **FR-003**: A limit MUST be a whole number from 1 to 100; invalid input is refused with "Enter a whole number from 1 to 100." and nothing is saved. Saving shows "Settings saved."
- **FR-004**: A harness without a valid saved limit uses 95.
- **FR-005**: Projected usage is computed as in Ticket 8 (reported usage + in-flight estimates + this run's estimate) and compared to the harness's limit.
- **FR-006**: Over the limit, the New run page MUST show "This run would take <Harness> over <limit> % of its weekly quota." and an unticked "Start anyway" checkbox, with "Start run" disabled until it is ticked; unknown usage shows "The weekly quota usage of <Harness> is unknown." the same way. A run that fits shows neither.
- **FR-007**: The app MUST enforce the rule on submission: an over-limit or unknown-usage submission without "Start anyway" creates no run and redisplays the form with choices kept, the alert and the checkbox.
- **FR-008**: Retry of a failed run follows the same rule, with the alert and "Start anyway" checkbox on the run page.
- **FR-009**: Ticket 8's hard block (90 %) is removed.

### Key Entities

- **Quota limit setting**: per harness id, a whole number 1–100 (default 95), kept in the browser.
- **Quota check**: as in Ticket 8, with limit taken from the setting; verdict fits / over / unknown; over and unknown need confirmation.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The user can change a harness's limit and see it used on the next New run page, and it survives a reload.
- **SC-002**: No run over its harness's limit (or with unknown usage) is started without "Start anyway" ticked.
- **SC-003**: Runs at or under the limit start with no extra step.

## Assumptions

- Ticket 8's projected-usage formula, usage line and freshness rules are kept; only the limit and the block change.
- No authentication: limits are per browser, not per user.
- The browser sends the chosen harness's limit with the start/retry request so the server can check it; without one, 95 applies.
