# Feature Specification: Don't burn the weekly quota (Run control — Ticket 8)

**Feature Branch**: `008-weekly-quota-guard`

**Created**: 2026-12-13

**Status**: Clarified

**Input**: User description: "Ticket 8 — Don't burn the weekly quota. Our subscriptions have a weekly quota and we've hit the wall twice. On the "New run" page, show how much of the chosen harness's weekly quota is already used. Don't let me start a run that would take the harness over 90 %."

## Clarifications

### Session 2026-12-13

- Q: Do queued or running runs count toward the 90 % limit (the runner's usage only includes finished runs)? → A: PO has no preference; decided: yes — the check adds the estimates of the harness's queued and running runs and this run's estimate to the reported usage.
- Q: What happens when the usage cannot be known (quota report unreachable, harness not listed, estimate not computable)? → A: PO has no preference; decided: block the start (safe side) and say the usage is unknown.
- Q: Does the 90 % rule also apply to Retry on a failed run (Ticket 6)? → A: PO has no preference; decided: yes — a retry is refused with the same alert when it would take the harness over 90 %.
- Q: What does the page show, and where? → A: Fixed wording, under the Estimate section: "Claude Code: 88.6 % of the weekly quota used" (one decimal). No separate heading, no "After this run" or "Resets" lines.
- Q: What does the block say? → A: Fixed alert text: "This run would take Claude Code over 90 % of its weekly quota." and "Start run" is disabled.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See the harness's weekly quota usage (Priority: P1)

On the New run page, under the Estimate section, the user reads how much of the chosen harness's weekly subscription quota is already used, e.g. "Claude Code: 88.6 % of the weekly quota used". The line follows the harness choice.

**Why this priority**: First half of the ticket; knowing the usage is the basis of the decision.

**Independent Test**: With the runner reporting Claude Code at 88.6 % and Codex at 41 %, open the New run page with Claude Code chosen and check "Claude Code: 88.6 % of the weekly quota used"; switch to Codex and check "Codex: 41.0 % of the weekly quota used".

**Acceptance Scenarios**:

1. **Given** the runner reports Claude Code at 88.6 % used, **When** the user opens the New run page with Claude Code chosen, **Then** "Claude Code: 88.6 % of the weekly quota used" is shown under the Estimate section.
2. **Given** the page is open, **When** the user picks another harness, **Then** the line changes to that harness's name and usage without reloading the page.
3. **Given** the usage of the chosen harness cannot be read, **When** the page is shown, **Then** the line reads "Claude Code: weekly quota usage unknown".

---

### User Story 2 - Can't start a run that would take the harness over 90 % (Priority: P1)

If starting the chosen run would take the harness over 90 % of its weekly quota, the page shows the alert "This run would take Claude Code over 90 % of its weekly quota." and "Start run" is disabled. The app enforces the rule itself, so it also holds if the page is stale, the form is posted directly, or a failed run is retried.

**Why this priority**: The protection asked for in the ticket ("we've hit the wall twice").

**Independent Test**: With Claude Code at 88.6 %, choose a case and Claude model whose estimate exceeds 1.4 %: the alert appears and "Start run" is disabled; post the form directly and check no run is created. Switch to Codex: the alert disappears and the run starts.

**Acceptance Scenarios**:

1. **Given** projected usage (reported usage + estimates of the harness's queued/running runs + this run's estimate) is over 90 %, **When** the user looks at the form, **Then** the alert "This run would take <Harness> over 90 % of its weekly quota." is shown and "Start run" is disabled.
2. **Given** projected usage is over 90 %, **When** the form is submitted anyway, **Then** no run is created and the New run page is shown again with the user's choices kept and the same alert.
3. **Given** projected usage is at most 90 %, **When** the user presses "Start run", **Then** the run starts as before.
4. **Given** a blocked choice, **When** the user switches case, model or harness to a choice that fits, **Then** the alert disappears and "Start run" is enabled again.
5. **Given** a failed run whose retry would take its harness over 90 %, **When** the user presses Retry, **Then** no run is created and the run page shows the same alert.
6. **Given** usage or this run's estimate is unknown, **When** the user looks at the form or submits it, **Then** the start is blocked with the alert "The weekly quota usage of <Harness> is unknown, so this run can't be started." and "Start run" is disabled.

### Edge Cases

- Quota report unreachable, harness not listed in it, or this run's estimate not computable (case without typical tokens, model without quota rate): usage unknown → start blocked (US2 scenario 6); the line reads "<Harness>: weekly quota usage unknown" when the reported usage itself is missing.
- Queued/running runs are not in the runner's reported usage; their estimates are added for the check only. The displayed line shows the reported usage.
- An in-flight run whose own estimate cannot be computed counts as unknown (blocks).
- Exactly 90 % projected: allowed ("over 90 %" is blocked). The comparison uses unrounded values.
- Reported usage already over 90 %: every run on that harness is blocked.
- Harness name: the runner's display name of the harness (its id if it has no name).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The New run page MUST show, under the Estimate section, "<Harness>: <used> % of the weekly quota used" for the chosen harness, the usage written with one decimal (e.g. "Claude Code: 88.6 % of the weekly quota used", "Codex: 41.0 % of the weekly quota used").
- **FR-002**: The line MUST follow the harness choice without a page reload; when the reported usage is missing it reads "<Harness>: weekly quota usage unknown".
- **FR-003**: Projected usage = reported usage of the harness + estimated quota share (Ticket 3 formula) of each of the harness's queued or running runs + this run's estimated quota share.
- **FR-004**: When projected usage is over 90 %, the page MUST show the alert "This run would take <Harness> over 90 % of its weekly quota." and disable "Start run"; when the choice fits, the alert is removed and "Start run" enabled.
- **FR-005**: When the reported usage or any needed estimate is unknown, the start MUST be blocked the same way with the alert "The weekly quota usage of <Harness> is unknown, so this run can't be started."
- **FR-006**: The rule MUST be enforced when the form is submitted; a refused submission creates no run and redisplays the New run page with the user's choices kept and the alert.
- **FR-007**: Retry of a failed run MUST be refused under the same rule (projected usage for the retried run's harness, model and case), showing the same alert on the run page; no run is created.
- **FR-008**: Usage and in-flight runs MUST be read fresh from the runner each time the New run page is shown and each time a run is started or retried.

### Key Entities

- **Harness quota usage**: per harness, the percentage of its weekly quota used so far, and the current weekly window (start, reset).
- **Quota check**: harness, reported used %, in-flight estimates %, this run's estimate %, projected %, limit (90 %), verdict (fits / over / unknown).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: On the New run page the user can read the chosen harness's weekly usage, for every harness the runner reports.
- **SC-002**: No run (new or retry) is started through the app whose projected usage is over 90 % of its harness's weekly quota, or whose usage is unknown.
- **SC-003**: Runs whose projected usage is at most 90 % start exactly as before (no extra step).

## Assumptions

- The runner reports per-harness weekly usage and the weekly window; it does not check quota itself (the rule belongs to the app).
- This run's quota share is the Ticket 3 estimate (typical tokens of the case × the model's quota rate).
- Comparison uses unrounded values; the displayed usage is rounded half up to one decimal.
- The weekly window and reset date are not shown.
- No warning tiers below 90 %; no override for the block.
