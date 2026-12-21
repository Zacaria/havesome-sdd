# Feature Specification: Gym Team Simulator

**Feature Branch**: `001-gym-team-simulator`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Pokémon trainers want a web app to test a team before they challenge a gym leader. They compose a team of up to six of the 151 original Pokémon and choose up to four moves for each, seeing each Pokémon's types and stats and each move's type and power. They send the team to the battle simulator against a gym leader, follow the simulation while it runs, then read the results: how many battles they won and how each battle went, turn by turn. They can come back to any past simulation."

## Clarifications

### Session 2026-12-20

- Q: Pokémon level? → A: Fixed at level 50 for every member.
- Q: Number of battles? → A: Trainer chooses 1–100, default 20.
- Q: History after the simulator forgets simulations? → A: History shows only what the simulator still has; the app keeps no copy.
- Q: Which moves are learnable? → A: Every move the data lists for the Pokémon in Red/Blue, any learn method.
- Q: Current or past types? → A: Current types (not past types).
- Q: Saved teams / reuse? → A: No; just the single team kept in the browser.
- Q: Following a run? → A: Live progress bar plus each finished battle appearing as a row linking to its replay.
- Q: Cancel? → A: Yes, a Cancel button while queued or running. English only; no mockups.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Compose a team (Priority: P1)

A trainer picks up to six of the 151 original Pokémon, one at a time, from a searchable list. For each chosen Pokémon they see its types and its six base stats, and they choose one to four moves among the moves that Pokémon can learn, seeing each move's type and power (and accuracy and category) while choosing. They can remove a Pokémon, change its moves, and reorder the team (the first one leads in battle). They give the team a name.

**Why this priority**: Without a team there is nothing to simulate; it is the entry point of every journey.

**Independent Test**: Open the app, build a team of six Pokémon with four moves each, and verify that types, stats, move type and power are shown and that the team is complete and valid.

**Acceptance Scenarios**:

1. **Given** an empty team, **When** the trainer searches "pika" and picks Pikachu, **Then** Pikachu appears in the team with its type (Electric) and base stats (HP 35, Attack 55, Defense 40, Sp. Atk 50, Sp. Def 50, Speed 90).
2. **Given** Pikachu in the team, **When** the trainer opens its move choice, **Then** only moves Pikachu learns in Red/Blue are listed, each with its type and power (power shown as "—" for moves without power).
3. **Given** a Pokémon with four moves chosen, **When** the trainer tries to add a fifth, **Then** the app prevents it and says the limit is four.
4. **Given** a team of six, **When** the trainer tries to add a seventh, **Then** the app prevents it and says the limit is six.
5. **Given** Pikachu already in the team, **When** the trainer tries to add Pikachu again, **Then** the app prevents it (each species at most once).

---

### User Story 2 - Run a simulation and follow it (Priority: P1)

The trainer picks one of the eight Kanto gym leaders (seeing the leader's badge and team), and sends their team to the simulator. They then see the simulation's live state: waiting in queue, running with progress (battles finished out of total) and the win/loss/draw tally growing, then done. They may cancel a simulation that is still queued or running.

**Why this priority**: This is the core value: testing the team against a leader.

**Independent Test**: With a valid team, start a simulation against Brock and watch the status change from queued to running to done, with progress updating without reloading the page.

**Acceptance Scenarios**:

1. **Given** a valid team, **When** the trainer chooses Brock and starts, **Then** a new simulation is created and the trainer is taken to its page, showing "queued" or "running".
2. **Given** a running simulation, **When** battles finish, **Then** the progress and the win/loss/draw counts update on screen within a few seconds without manual reload.
3. **Given** a team that is not valid (no Pokémon, a Pokémon without moves, no name), **When** the trainer tries to start, **Then** the start is refused and the problem is shown next to the faulty element.
4. **Given** a running simulation, **When** the trainer cancels it, **Then** it shows as cancelled and keeps the battles already finished.
5. **Given** the simulator is unreachable, **When** the trainer starts a simulation, **Then** a clear message says the simulator is unavailable and the team is not lost.

---

### User Story 3 - Read results, battle by battle and turn by turn (Priority: P1)

Once battles finish, the trainer sees how many battles were won, lost, and drawn, and a list of battles with winner, number of turns, survivors and knockouts per team member. Opening a battle shows the two leads and, turn by turn, every event: moves used, misses, critical hits, effectiveness, damage with remaining HP, faints, switches, and the end.

**Why this priority**: Results are the reason the trainer runs the simulation.

**Independent Test**: Open a finished simulation, verify the win count matches the battle list, open battle 1 and read all its turns.

**Acceptance Scenarios**:

1. **Given** a finished simulation of 20 battles, **When** the trainer opens it, **Then** they see wins, losses, draws (summing to 20) and the 20 battles in order.
2. **Given** a battle in the list, **When** the trainer opens it, **Then** each turn is shown in order with readable sentences such as "Pikachu used Thunder Shock — it's super effective! Starmie lost 40 HP (60/100 left)".
3. **Given** a running simulation, **When** the trainer opens a battle already finished, **Then** it is readable; battles not finished yet are not openable.

---

### User Story 4 - Come back to past simulations (Priority: P2)

The trainer opens a history of all past simulations, newest first, each with its team name, gym leader, date, status and score, and opens any of them to see the same results view.

**Why this priority**: Comparison over time matters but depends on the previous stories.

**Independent Test**: Run two simulations, go to history, open the older one and see its results.

**Acceptance Scenarios**:

1. **Given** past simulations, **When** the trainer opens the history, **Then** all are listed newest first with team name, leader, date, status, and wins out of battles.
2. **Given** a past simulation, **When** the trainer opens it by its link (also after reloading the page or coming back later), **Then** its results are shown.

### Edge Cases

- A Pokémon whose learnable moves include none with power: it can still be used; status moves are shown with "—" power.
- The reference data source is slow or temporarily unavailable: the app shows a loading state and then a retry message rather than a blank page.
- A simulation id that does not exist: the app shows "simulation not found".
- Two simulations queued: the second shows "queued" until the first finishes.
- The simulator's clock is sped up or jumped forward: displayed progress catches up on the next refresh; nothing relies on wall-clock timing.
- The simulator forgets its simulations (restart/reset): the history only shows what the simulator still has; a link to a forgotten simulation shows "simulation not found".
- The simulator rejects the team (validation error): its message is shown to the trainer, attached to the faulty member or move when possible.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST offer exactly the 151 original Pokémon, searchable by name and number, each shown with picture, name, number, and types.
- **FR-002**: For a selected Pokémon the app MUST show its types and six base stats (HP, Attack, Defense, Special Attack, Special Defense, Speed).
- **FR-003**: The app MUST let the trainer choose 1 to 4 different moves per Pokémon among that Pokémon's learnable moves, showing for each move its type, power, accuracy and category (physical/special/status).
- **FR-004**: A team MUST have 1 to 6 Pokémon, no species twice, and a name of 1 to 20 characters.
- **FR-005**: The trainer MUST be able to reorder the team; the first member leads.
- **FR-006**: Every team member MUST be sent at level 50; the trainer does not choose levels.
- **FR-007**: The app MUST list the eight gym leaders in badge order with name, badge and team (species, level, types, moves).
- **FR-008**: The trainer MUST be able to start a simulation of a chosen number of battles (whole number from 1 to 100, default 20) against a chosen gym leader.
- **FR-009**: While a simulation is queued or running, its page MUST update automatically showing status, a progress bar (finished/total) and running win/loss/draw counts; each battle MUST appear as a row in the battle list as soon as it is finished, linking to its turn-by-turn replay.
- **FR-010**: A Cancel button MUST be offered while a simulation is queued or running, and only then.
- **FR-011**: Results MUST show wins, losses, draws and, per battle, winner, turns, survivors and knockouts per member.
- **FR-012**: The trainer MUST be able to open any finished battle and read its turn-by-turn log, with every event type rendered as a readable sentence and HP shown.
- **FR-013**: The app MUST list all past simulations the simulator still holds, newest first, and each simulation MUST have a stable link. The app does not keep its own copy of simulations.
- **FR-014**: The single team being composed MUST be kept in the browser and survive a page reload. There is no named-team saving and no reuse-from-past-simulation feature.
- **FR-015**: The app MUST work fully offline: no resource (scripts, fonts, pictures) is loaded from the internet.
- **FR-016**: Errors from the data source or simulator MUST be shown as human-readable messages.

### Key Entities

- **Pokémon species**: number, name, picture, types (1–2), six base stats, learnable moves.
- **Move**: name, type, power (may be none), accuracy (may be none), category.
- **Team**: name, 1–6 members in order; each member = species, level, 1–4 moves.
- **Gym leader**: id, name, badge, badge order, team.
- **Simulation**: id, creation date, status (queued, running, done, cancelled), team, gym leader, number of battles, progress, results.
- **Battle**: number, winner, turns, survivors, KOs per member, leads, turn-by-turn events.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A trainer can compose a full team of six with four moves each in under 5 minutes.
- **SC-002**: During a run, displayed progress lags the simulator's actual state by at most 3 seconds.
- **SC-003**: 100% of battle events are rendered as readable text; none appear as raw data.
- **SC-004**: Any past simulation can be reopened in at most 2 clicks from the home screen.
- **SC-005**: The app is fully usable with no internet connection.

## Assumptions

- Single-user local app; no accounts or authentication. English only; no accessibility requirements beyond standard good practice. No mockups: layout is free.
- Types and stats are the current ones given by the reference data (e.g. Clefairy is Fairy), as the simulator expects data "as PokéAPI gives them".
- Learnable moves are every move the reference data lists for the Pokémon in the Red/Blue version group, by any learn method.
- Names are displayed capitalized and without hyphens (e.g. "Thunder Shock", "Mr. Mime").
- The simulator is the single source of truth for simulation results; the app does not compute battles itself.
