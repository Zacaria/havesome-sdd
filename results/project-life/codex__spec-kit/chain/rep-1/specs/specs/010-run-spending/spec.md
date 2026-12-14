# Feature Specification — Run Spending

**Created** 2026-12-14

**Status** Draft

## Clarifications

### Session 2026-12-14

- Calculate actual USD cost in the browser from the run model's input, output, and cached-input rates and the corresponding result token counts.
- Use the runner's quota window in UTC directly. Attribute each run by its creation timestamp.
- Show an em dash when the cost is unavailable. A run that failed before its session shows $0.00.
- Show the sum of known costs with a partial indicator when an eligible cost is unavailable.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — See the cost of a run (P1)

As a run operator, I want to see what each run cost on the runs list and on its detail page.

**Why this priority** — Operators can identify an expensive run and verify the amount when opening it.

**Independent test** — Open a run with a known dollar cost from the list and compare the amounts.

1. Given a run with a known cost, both views display the same USD amount.
2. Given a run with a recorded zero cost, both views show a zero dollar amount.

### User Story 2 — See this week's spending (P1)

As a run operator, I want the runs list to show the current week's total dollar spend.

**Why this priority** — Operators can check weekly spending at a glance.

**Independent test** — View the list with runs on both sides of the week boundary and compare its total with the eligible costs.

1. Given costs in the current week and the preceding week, the total includes only the eligible costs in the current week.
2. Given a current-week run hidden by a list filter, the summary still includes its eligible cost.

### Edge Cases

- A run can cross the week boundary.
- A run can have a recorded zero cost or missing cost data.
- The current week can have no runs.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** The runs list MUST display each run's actual cost calculated from the run result and its model prices in USD.
- **FR-002** The run detail page MUST display the same cost as the list.
- **FR-003** The runs list MUST display the total USD cost for the current week across eligible runs, independent of list filters. A run is eligible when its creation timestamp falls within the runner’s current quota window.
- **FR-004** Displayed amounts MUST identify the currency and show an em dash for unavailable costs and $0.00 for failures before the session. A total with eligible missing costs MUST be labeled partial. An unavailable quota window MUST show an unavailable total.

### Key Entities

- **Run cost** — The actual USD amount attributed to a run.
- **Weekly spending** — The sum of eligible run costs within the current accounting week.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** Every run with a known cost shows the same USD amount on both surfaces in acceptance testing.
- **SC-002** The list summary matches the sum of eligible costs in week-boundary and filter tests.

## Assumptions

- Spending covers the same run collection available from the runs list.
- Sum known costs before rounding the total for display. A valid window with no eligible runs shows $0.00.
