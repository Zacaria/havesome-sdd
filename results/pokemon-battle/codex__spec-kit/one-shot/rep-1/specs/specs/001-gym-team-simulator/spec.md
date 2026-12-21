# Feature Specification — Gym Team Simulator

**Created** 2026-12-20  
**Status** Ready for planning

## Clarifications

### Session 2026-12-20

- Q: Which moves should trainers be allowed to select for each Pokémon? → A: Moves listed for the Pokémon in the Red and Blue version group (`red-blue`), using any learn method.

- Q: Should past simulations and their completed battle transcripts remain available after the simulator resets or restarts? → A: History is available for as long as the simulator retains it. The app keeps no copy.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Compose a team (Priority: P1)

As a trainer, I want to build a team and see each member's strengths and move options so I can prepare for a gym challenge.

**Independent Test** Add a Pokémon, inspect its types and six base stats, and equip a damaging move and a status move.

1. Given an empty team, when the trainer browses or searches for a species, then the catalog offers the 151 original Pokémon.
2. Given a selected species, when the trainer edits its moves, then the options include all moves the species learns in Red and Blue through any learn method, and each option shows its name, type, and power, with an explicit indicator for moves without a power value.
3. Given a full team or moveset, when the trainer tries to add an additional selection, then the limit is enforced and existing selections remain intact.

### User Story 2 - Run a gym simulation (Priority: P1)

As a trainer, I want to challenge a gym leader and follow the run through completion.

**Independent Test** Submit a valid team against a chosen gym leader and observe the status and completed battle count update.

1. Given a valid team and a gym leader, when the trainer starts a run, then its submitted settings are preserved and its live status is shown.
2. Given a run that advances or finishes between updates, when the trainer sees the next update, then the displayed status and count match the simulator's latest state.
3. Given an incomplete team, when the trainer attempts to start a run, then the missing requirement is identified.

### User Story 3 - Review and revisit battles (Priority: P1)

As a trainer, I want to see how many battles I won and inspect each battle turn by turn, including on a later visit.

**Independent Test** Finish a run, revisit it through history, and open the transcript of a finished battle.

1. Given a run with finished battles, when the trainer opens its results, then the win, loss, and draw totals and individual outcomes are visible.
2. Given a finished battle, when the trainer opens it, then the starting matchup and events appear in turn order.
3. Given previous runs, when the trainer returns to the app, then they can identify and reopen a run using its team name, gym leader, time, and status.

### Edge Cases

- A queued simulation can advance directly to done between observations.
- If the simulator no longer has a requested run, the app provides a link back to history.
- A run can have zero finished battles, and unfinished battles have no transcript.
- An upstream service or requested transcript can be temporarily unavailable. The app shows an actionable error and permits another attempt.
- A move can have unspecified power or accuracy.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** The catalog MUST expose the 151 original species with their type slots and six base stats.
- **FR-002** The team builder MUST support adding and removing up to six distinct species and selecting up to four distinct moves per member. A move is eligible if the frozen catalog lists at least one learn method for that species and move in the Red and Blue (`red-blue`) version group.
- **FR-003** Each selectable move MUST show its type and power, including when there is no numeric power.
- **FR-004** Trainers MUST be able to choose from the eight Kanto gym leaders, enter a team name of 1–20 characters, and choose a battle count of 1–100.
- **FR-005** A submitted team MUST include at least one member and one move per member, and preserve the selected member and move order. The simulator must receive the supplied catalog data for the selections.
- **FR-006** The run view MUST show simulator status and finished versus total battles and update as the simulator advances.
- **FR-007** Results MUST show wins, losses, draws, and the outcome of every finished battle. Each finished battle MUST have an ordered transcript of its events, starting from the opening matchup.
- **FR-008** Trainers MUST be able to reopen past runs through history after leaving or reloading the app. The simulator is the sole source of history and transcripts, which remain available for the simulator’s retention lifetime.
- **FR-009** The app MUST operate without internet access and be available on port 3000 through the provided startup entry point.
- **FR-010** The app MUST expose loading, empty, and recoverable error states for its primary flows.

### Key Entities *(include if feature involves data)*

- **Species and move** — A catalog species with types, stats, and learnable moves. Each move has type, power, accuracy, and damage class.
- **Team** — A name and ordered members with selected moves.
- **Gym leader** — An opponent identified by name and badge.
- **Simulation and battle** — A submitted matchup and its status, progress, and outcomes. A finished battle includes ordered turns and events.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** All 151 original species can be selected, and the builder enforces the six-member and four-move limits.
- **SC-002** A one-battle challenge can be submitted from an empty draft using only the app.
- **SC-003** Under normal local operation, changed simulator status and counts appear within five seconds of the simulator update.
- **SC-004** For every completed run, outcome counts sum to the number of finished battles, and each finished battle can be opened from the run.
- **SC-005** Every retained run is reachable from history after a page reload.

## Assumptions

- The frozen Pokémon catalog and battle simulator are available as local services.
- Team members default to level 50, and new drafts default to 20 battles.
- Trainers use the app without an account.
