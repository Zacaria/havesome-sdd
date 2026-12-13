# Feature Specification: Know what a model costs before I start (Run control — Ticket 3)

**Feature Branch**: `003-model-cost-estimate`

**Created**: 2026-12-13

**Status**: Clarified

**Input**: User description: "Ticket 3 — Know what a model costs before I start. Before I start a run I want to see what I'm signing up for. On the "New run" page, once I've picked a model, show its context window and its prices. Once I've also picked a case, estimate what this run will cost in dollars and in weekly quota."

## Clarifications

### Session 2026-12-13

- Q: How are numbers written? → A: PO numbers rule: thousands separated by commas, money with two decimals. Context window uses K for thousands and M at a million ("200K tokens", "400K tokens", "1M tokens"). Prices "$15.00 / M tokens". Estimated cost always two decimals ("$1.95", "$0.39", "$0.09"); estimated quota always two decimals ("0.44 %", "0.15 %"), rounded.
- Q: Is the formula right? → A: Yes: cost = input × input price + output × output price (per million tokens); quota = (input + output) / 1,000,000 × quota rate; cached tokens ignored; rounded to two decimals (Bill splitter + Claude Sonnet → $0.39 and 0.15 %).
- Q: Where and how is it shown? → A: Under the form: a section headed "Model" (context window and prices) alongside a section headed "Estimate" (cost and quota).
- Q: Compare with the harness's current weekly usage? → A: PO has no preference; decided: no — the estimate shows only this run's own share of the weekly quota (a quota check is left to a later ticket).
- Q: Block or warn when a run would exceed the quota? → A: PO has no preference; decided: neither — the estimate is informational and never blocks "Start run".

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See the chosen model's facts (Priority: P1)

On the New run page, as soon as a model is selected, the user sees that model's context window and its prices (input, output, cached input), and these update whenever they pick another model (including when a harness change switches the model).

**Why this priority**: First half of the ticket; needed to choose a model knowingly.

**Independent Test**: Open the New run page, pick Claude Sonnet, and check the context window and the three prices shown match the runner's catalogue; pick Claude Opus and check they change.

**Acceptance Scenarios**:

1. **Given** the New run page with model Claude Sonnet selected, **When** the user looks at the page, **Then** the "Model" section shows context window "1M tokens" and prices input "$3.00 / M tokens", output "$15.00 / M tokens", cached input "$0.30 / M tokens".
2. **Given** model Claude Sonnet is selected, **When** the user switches to Claude Opus, **Then** the facts update without a page reload to "200K tokens", "$15.00 / M tokens", "$75.00 / M tokens", "$1.50 / M tokens".
3. **Given** the user switches the harness to Codex, **When** the model choice switches to GPT Codex, **Then** the facts shown are those of GPT Codex.

### User Story 2 - Estimate the run's cost (Priority: P1)

Once a model and a case are both selected, the page shows an estimate of the run's cost in US dollars and in percentage points of the harness's weekly quota, based on the case's typical token usage and the model's prices.

**Why this priority**: Second half of the ticket; tells the user what they are signing up for.

**Independent Test**: Pick case Bill splitter (60,000 input / 14,000 output typical tokens) and Claude Sonnet ($3 / $15, 2.0 pts per MTok): the "Estimate" section shows "$0.39" and "0.15 %" of the weekly quota.

**Acceptance Scenarios**:

1. **Given** case Bill splitter and model Claude Sonnet, **When** the page shows the estimate, **Then** cost = 0.06 × 3 + 0.014 × 15 = "$0.39" and quota = (0.06 + 0.014) × 2.0 = 0.148 → "0.15 %" of the weekly quota.
2. **Given** an estimate is shown, **When** the user changes the case or the model, **Then** the estimate updates without a page reload.
3. **Given** no case or no model is selected (e.g. a harness with no active model), **When** the user looks at the page, **Then** no estimate (and, without a model, no model facts) is shown — nothing misleading such as $0.00.

### Edge Cases

- The runner's catalogue lacks a model's prices, quota rate or context window, or a case's typical tokens: the affected value is shown as unknown ("—") rather than a wrong number; the form still works.
- The page re-renders after a refusal: facts and estimate reflect the kept selection.
- Without JavaScript, the facts and estimate for the initially rendered (or re-rendered) selection are still shown.
- Cached input tokens: cases give no typical cached tokens, so the estimate counts input and output only; the cached price is shown as a model fact.
- Weekly usage so far is not shown or compared; the estimate never blocks or warns (clarified).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: When a model is selected on the New run page, the page MUST show its context window and its input, output and cached-input prices per million tokens, taken from the runner's catalogue.
- **FR-002**: When both a model and a case are selected, the page MUST show an estimated cost in US dollars: typical input tokens × input price + typical output tokens × output price (per million tokens).
- **FR-003**: When both are selected, the page MUST show an estimated weekly quota use: (typical input + output tokens, in millions) × the model's quota rate, in percentage points of the harness's weekly quota.
- **FR-004**: Model facts and estimate MUST update immediately when the case, harness or model changes, without reloading the page.
- **FR-005**: The estimate MUST be visibly labelled as an estimate based on the case's typical usage.
- **FR-006**: Values MUST be formatted per the PO numbers rule: context window with K for thousands and M from a million ("200K tokens", "400K tokens", "1M tokens"; a non-whole value keeps up to one decimal, e.g. 1,500,000 → "1.5M tokens", and thousands use commas, e.g. 2,000,000,000 → "2,000M tokens"); prices "$X.XX / M tokens" (thousands with commas); estimated cost "$X.XX" and estimated quota "X.XX %", always two decimals, rounded half up.
- **FR-006a**: Model facts MUST appear under the form in a section headed "Model", and the estimate in a section headed "Estimate" alongside it.
- **FR-007**: Missing catalogue values MUST be shown as unknown, never as zero.
- **FR-008**: Existing behaviour of the form (Ticket 2) MUST be unchanged; model and case are still shown by name (G3).

### Key Entities

- **Model facts**: context window (tokens), prices per million tokens (input, output, cached input), quota rate (percentage points per million input + output tokens).
- **Case typical usage**: typical input and output tokens of a run of the case.
- **Run estimate**: dollars and quota percentage points derived from the two above.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The user sees the selected model's context window and prices within 1 second of selecting it, without leaving the page.
- **SC-002**: For every case × active model pair of the catalogue, the estimate shown matches the formula in FR-002/FR-003 after rounding.
- **SC-003**: A user can compare the cost of two models for a case in under 10 seconds.

## Assumptions

- Single team, internal tool: no login.
- The runner's catalogue is the only source of prices, quota rates and typical token usage; Run control stores nothing.
- Estimates ignore cached tokens (no typical cached count is available).
- The estimate is informational only and does not block starting a run (clarified: no warning, no block).
