# Feature Specification — Weekly Harness Quota

**Created** 2026-12-14

**Status** Draft

## Clarifications

### Session 2026-12-14

- Q — Where does current usage come from, and when does it reset? A — Use the runner's `/v1/quota` endpoint and follow its accounting and reset.
- Q — What happens if usage or the run estimate is unavailable? A — Block the start and explain which information is missing.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Prevent starts that exceed the quota threshold (P1)

As a run operator, I want the New run page to stop me from starting a run that would push the selected harness above 90% of its weekly quota.

**Independent test** — With current usage at 85%, try valid run configurations estimated to use 5% and 6%.

1. **Given** a valid run with projected usage greater than 90%, **when** the operator prepares it, **then** the page blocks the start and explains the quota limit.
2. **Given** a valid run with projected usage of exactly 90%, **when** the operator submits it, **then** the quota rule allows the start.
3. **Given** usage has risen since the preview, **when** the operator tries to start a now-over-limit run, **then** no run starts and the page explains the refusal.

4. **Given** current usage or the estimate is unavailable, **when** the operator prepares an otherwise valid run, **then** the page explains why it cannot start.

### User Story 2 — See current harness usage (P2)

As a run operator, I want to see the selected harness's current weekly usage while configuring a run.

**Independent test** — Select two harnesses with different usage and confirm the value follows the selection even before choosing a case or model.

1. **Given** a selected harness with available usage, **when** the operator views the form, **then** the page shows the current weekly usage as a percentage.
2. **Given** two harnesses with different usage, **when** the operator switches harnesses, **then** the page shows the second harness's usage.

### Edge Cases

- A projection above 90% remains over the limit even if the display rounds it to 90%.
- A harness can already be above 90% before the operator configures a run.
- Current usage and the proposed run's estimate can each be unavailable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** The New run page MUST show current weekly quota usage for the selected harness as a percentage and update it when the selection changes.
- **FR-002** The system MUST use the runner's reported current weekly usage for the selected harness.
- **FR-003** The system MUST add the proposed run's estimated weekly quota consumption to current usage and block starts when the unrounded projection exceeds 90%. Exactly 90% passes the quota rule.
- **FR-004** The page MUST explain quota refusals, and start submission MUST enforce the same limit if usage has changed since the preview.
- **FR-005** The page MUST identify unavailable quota information, and the system MUST block starts when either usage or the run estimate cannot be verified.

### Key Entities

- **Harness quota** — Current usage as a percentage of the selected harness's weekly allowance.
- **Run quota projection** — Current usage plus in-flight run estimates and the proposed run's estimated consumption, in percentage points.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** For two harnesses with different usage, each selection displays its own current percentage.
- **SC-002** Valid starts at or below 90% pass the quota rule, and zero starts with a known projection above 90% are accepted in boundary and stale-preview tests.
- **SC-003** Every quota refusal in the acceptance scenarios includes a visible explanation.

## Assumptions

- The runner owns usage accounting and weekly resets.
- The existing weekly quota estimate for a proposed run supplies its projected consumption.
- The requested guard applies to the New run flow.
