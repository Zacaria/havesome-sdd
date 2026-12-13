# Feature Specification: Run cost in dollars and weekly spend (Run control — Ticket 10)

**Feature Branch**: `010-run-cost-dollars`

**Created**: 2026-12-13

**Status**: Clarified

**Input**: User description: "Ticket 10 — What are we spending? Quota is one thing, money is another. Show what each run cost in dollars, in the list and on its page, and on the list how much we've spent this week in total."

## Clarifications

### Session 2026-12-13

- Q: Do cached tokens count towards a run's cost? → A: Yes, priced at the model's cached-input rate: cost = input × input price + output × output price + cached × cached-input price (per million tokens).
- Q: What is "this week"? → A: The runner's weekly quota window (from its start until it resets), the same week as the quota.
- Q: Which time places a run in the week? → A: Its creation time.
- Q: One total or per harness? → A: A single overall total, e.g. "Spent this week: $16.29".
- Q: Placement and design? → A: "Cost" column after Status on the list, "Cost" field on the run page (after Created), "Spent this week: $X.XX" above the list; no mockup, plain and readable.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See what a run cost on its page (Priority: P1)

The user opens a run's page and reads, next to the run's other details, what the run cost in dollars, worked out from the tokens it actually used and its model's prices.

**Why this priority**: The per-run cost is the base everything else adds up from; the run page is where a user looks at one run in detail.

**Independent Test**: Open the page of a finished run whose tokens and model prices are known; the cost shown equals the value worked out by hand, in dollars with two decimals.

**Acceptance Scenarios**:

1. **Given** a run with a result (token counts) and a model with known prices, **When** the user opens its page, **Then** a "Cost" field shows the run's cost including cached tokens, e.g. r-0010 (gpt-codex: 266,311 input, 35,951 output, 2,923,049 cached) shows "$1.06".
2. **Given** a run with no result yet (queued, building, in session, verifying), **When** the user opens its page, **Then** the "Cost" field shows "—".
3. **Given** a run whose model has no known price, **When** the user opens its page, **Then** the "Cost" field shows "—".
4. **Given** a run page being followed live, **When** the run finishes with a result, **Then** the cost appears without a reload.

---

### User Story 2 - See each run's cost in the list (Priority: P1)

On the runs list, each row shows the run's cost in dollars so the user can scan which runs were expensive.

**Why this priority**: Explicitly requested; the list is the main overview.

**Independent Test**: Open `/`; each row has a Cost cell matching the run page's Cost field.

**Acceptance Scenarios**:

1. **Given** the runs list, **When** it is shown, **Then** every row has a "Cost" column with the same value as the run's page ("—" when unknown).
2. **Given** the list refreshes every 2 s, **When** a run finishes, **Then** its cost appears on the next refresh.

---

### User Story 3 - See how much we've spent this week (Priority: P2)

Above the runs table, the user reads the total spent this week, the sum of the costs of this week's runs.

**Why this priority**: Answers "what are we spending?" at a glance; builds on story 1.

**Independent Test**: With known runs inside and outside the week, the total equals the sum of the costs of the runs in the week.

**Acceptance Scenarios**:

1. **Given** runs with known costs, some created inside the quota window and some before it, **When** the list is shown, **Then** "Spent this week: $X.XX" equals the sum of the costs of the runs created in the window only (e.g. "$16.29").
2. **Given** no run with a known cost this week, **When** the list is shown, **Then** the total reads "$0.00".
3. **Given** the list refreshes, **When** a run of this week finishes, **Then** the total includes it on the next refresh.

---

### Edge Cases

- A failed run that used tokens before failing has a cost and counts in the weekly total; a failed run with 0 tokens costs "$0.00".
- A retry is its own run with its own cost; it is not merged with the run it retries.
- A run whose model is no longer in the catalogue, or has missing prices: cost "—", left out of the total (the total says nothing about it beyond that).
- Runner unreachable: the list and run page behave as before (existing error handling). If only the quota window is unavailable, costs still show and the total reads "—".
- No runs at all: the existing "No runs yet." message; total "$0.00".

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST compute a run's cost in US dollars from the tokens recorded in its result and its model's per-million-token prices: input × input price + output × output price + cached × cached-input price, all divided by 1,000,000. Cached tokens missing from a result count as 0; any other missing token count or price makes the cost unknown.
- **FR-002**: The run page MUST show the cost as a "Cost" field among the run's details, right after "Created".
- **FR-003**: The runs list MUST show a "Cost" column, after "Status", with each run's cost.
- **FR-004**: Costs MUST be shown as dollars with two decimals and thousands separators (e.g. "$1,234.50"), the same format as the existing estimate; "—" when the cost cannot be worked out.
- **FR-005**: Above the runs table the list MUST show "Spent this week: $X.XX": the sum of the known costs of the runs created inside the runner's current weekly quota window (start inclusive, reset exclusive). When the window cannot be obtained, the line reads "Spent this week: —".
- **FR-006**: The total MUST be a single amount over all harnesses and all statuses (failed runs that used tokens count).
- **FR-007**: Costs and the total MUST update with the list's and the run page's existing live refresh.
- **FR-008**: Runs without a result (not finished, or no token data) MUST show "—" and add nothing to the total.

### Key Entities

- **Run cost**: dollars for one run = tokens used × the model's price per million tokens, per token kind; unknown when tokens or prices are missing.
- **Weekly spend**: sum of the known run costs (each rounded to the cent) of the runs created in the runner's current quota window.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: For every run with a result and a priced model, the cost on the list and on its page are identical and match a hand calculation to the cent.
- **SC-002**: The weekly total equals the sum of the displayed costs of the week's runs, to the cent.
- **SC-003**: A user can answer "how much have we spent this week?" from the runs list in under 5 seconds, without opening any other page.
- **SC-004**: A finished run's cost appears on the list and its page within one refresh (≤ 2 s) without reloading.

## Assumptions

- Prices are the model's current catalogue prices (the runner keeps no price history); a price change re-prices past runs.
- Costs are computed in this app from the runner's token counts; the runner reports no dollar amount.
- The total is shown on the runs list only (not on other pages); the compare page is unchanged.
- Rounding: each run cost is rounded half up to the cent; the weekly total is the sum of those rounded costs, so it always matches the shown costs.
