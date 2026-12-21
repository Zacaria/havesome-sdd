# Feature Specification — Gym Team Simulator

**Created** 2026-12-20  
**Status** Draft

## Clarifications

### Session 2026-12-20

- Q: Which moves should trainers be able to choose for each Pokémon? → A: Only moves that Pokémon can learn in Red and Blue (version group `red-blue`, any learn method).

## User Scenarios & Testing

### User Story 1 — Compose a team (P1)

A trainer selects original Pokémon and chooses moves after reviewing the data for each choice.

**Independent Test**  
Build a team using the catalog and verify that species and move details match the local reference data.

1. Given the builder is open, when the trainer searches by name or Pokédex number, then they can select from the original entries numbered 1 through 151.
2. Given a selected Pokémon, when the trainer inspects it, then its types, six base stats, and available moves are visible. Each move shows its type and power, with a clear label for moves that have no listed power.
3. Given six species or four moves on a member, when the trainer wants to change the selection, then they can remove a choice without exceeding the limits.

### User Story 2 — Start and follow a simulation (P2)

A trainer chooses a gym leader and watches their team’s simulation progress.

**Independent Test**  
Submit a valid team, advance the simulator clock, and observe progress to completion on the same page.

1. Given a valid team and opponent, when the trainer starts a simulation, then the app shows the accepted run and its status.
2. Given a queued or running simulation, when the simulator clock advances, then the app reflects the reported status and completed battle count without a page reload.
3. Given an incomplete team or failed submission, when the trainer tries to run it, then they see actionable feedback and can continue editing the draft.

### User Story 3 — Review results and reopen a simulation (P3)

A trainer sees how often the team won, opens individual battle logs, and can return to previous runs.

**Independent Test**  
Complete a run, reopen it from history after refreshing the app, and inspect any finished battle.

1. Given a simulation has finished battles, when the trainer views it, then they can see wins, losses, draws, and the outcome of each finished battle.
2. Given a finished battle, when the trainer opens its log, then the opening matchup and events appear in turn and event order.
3. Given past runs, when the trainer opens history and selects one, then its submitted team, opponent, status, results, and available battle logs are shown.

### Edge Cases

- A team is editable while empty. Submitting requires at least one member and one move per member.
- Species and moves within a member must be distinct. The same move may appear on different members.
- A simulation may go directly from queued to done between updates. Cancelled runs show their terminal status and any finished battles.
- Empty histories and unavailable catalog, simulation, and battle details receive explicit feedback.

## Requirements

### Functional Requirements

- **FR-001** The builder provides the 151 original species with their type and base stat data.
- **FR-002** Trainers can add and remove up to six unique species and select or remove up to four unique moves per species. A move is eligible if the catalog lists at least one Red and Blue learn method for that species (version group `red-blue`).
- **FR-003** Each move choice shows its type and power as supplied by the catalog, including absent power.
- **FR-004** A trainer can choose from the gym leaders supplied by the simulator and submit a valid team. The simulator receives the selected members and moves in their chosen order with their catalog data.
- **FR-005** The app displays reported status, completed and total battles, and results as they become available. It uses simulator progress as the source of truth.
- **FR-006** The run view displays win, loss, and draw totals and lets the trainer inspect all finished battles, including their opening matchup and ordered turn events.
- **FR-007** History lists past runs and allows trainers to reopen them after navigating away or refreshing.
- **FR-008** The app works with the supplied local services during offline use and starts on port 3000 through the repository startup script.

### Key Entities

- **Pokémon species** — Pokédex number, name, types, six base stats, and move associations.
- **Move** — Name, type, optional power, optional accuracy, and damage class.
- **Team** — Name and an ordered selection of species with levels and ordered moves.
- **Gym leader** — Opponent identity, name, badge, and lineup.
- **Simulation** — Submitted team, opponent, battle count, status, progress, timestamps, and results.
- **Battle** — Outcome, opening matchup, and ordered turns containing events.

## Success Criteria

### Measurable Outcomes

- **SC-001** The chooser exposes exactly 151 species and prevents a seventh species or fifth move per member.
- **SC-002** A valid submission becomes visible as a tracked run. Under healthy local services, reported progress and completion appear within five seconds of an update, including when the simulator clock is advanced.
- **SC-003** Every finished battle has a selectable turn log and the displayed totals match the simulator’s outcomes.
- **SC-004** The trainer can reopen a prior run and inspect a finished battle following a page refresh.

## Assumptions

- The app uses the supplied Pokémon catalog and gym leader roster. The original Pokédex range defines the species picker.
- The simulator runs the battles. The app builds the team and presents progress and results.
- Team members run at level 50. The builder starts with 20 battles and lets the trainer choose a count from 1 to 100.
- History uses the simulation service’s retained runs. Reopening runs works across browser sessions while that service retains them.
