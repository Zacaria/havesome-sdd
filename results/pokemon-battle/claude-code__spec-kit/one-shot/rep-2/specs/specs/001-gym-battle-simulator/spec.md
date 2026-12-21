# Feature Specification: Gym Battle Team Tester

**Feature Branch**: `001-gym-battle-simulator`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Pokémon trainers want a web app to test a team before they challenge a gym leader. They compose a team of up to six of the 151 original Pokémon and choose up to four moves for each, seeing each Pokémon's types and stats and each move's type and power. They send the team to the battle simulator against a gym leader, follow the simulation while it runs, then read the results: how many battles they won and how each battle went, turn by turn. They can come back to any past simulation."

## Clarifications

### Session 2026-12-20

- Q: Should the app keep its own copy of simulations so they survive a simulator restart, or is the simulator the only record? → A: The simulator is the only record; history disappears when the simulator restarts.
- Q: At what level do the trainer's Pokémon fight? → A: Fixed level 50 for every team member; no level control.
- Q: How many battles does a simulation play? → A: The trainer picks 1–100, default 20.
- Q: Is there design material to follow? → A: No, free design.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Compose a team (Priority: P1)

A trainer browses or searches the 151 original Pokémon, adds up to six of them to a team, and picks one to four moves for each from the moves that Pokémon can learn. While choosing, the trainer sees each Pokémon's types and six base stats, and each move's type and power (plus accuracy and category).

**Why this priority**: Without a team there is nothing to simulate; it is the entry point of every journey.

**Independent Test**: Build a team of six Pokémon with four moves each and verify all displayed types, stats, move types and powers match the reference Pokémon data.

**Acceptance Scenarios**:

1. **Given** an empty team, **When** the trainer searches "pika" and adds Pikachu, **Then** Pikachu appears in the team with its type (Electric) and its six base stats.
2. **Given** a team of six, **When** the trainer tries to add a seventh Pokémon, **Then** the app refuses and explains the limit of six.
3. **Given** a Pokémon in the team, **When** the trainer opens its move picker, **Then** only moves that Pokémon can learn are offered, each showing type and power ("—" when it has no power), and at most four can be selected, with no duplicates.
4. **Given** a team that already contains Bulbasaur, **When** the trainer tries to add Bulbasaur again, **Then** the app refuses (same species twice is not allowed).
5. **Given** a team being composed, **When** the trainer removes a Pokémon or a move, **Then** the team updates immediately.

---

### User Story 2 - Run a simulation and follow it live (Priority: P1)

The trainer names the team, chooses one of the eight Kanto gym leaders (seeing the leader's team), chooses how many battles to play, and starts the simulation. The app then shows the simulation's status (queued, running, done, cancelled) and its progress (battles finished out of total, with running wins/losses/draws) updating by itself without reloading. The trainer can cancel a simulation that is queued or running.

**Why this priority**: This is the core value: testing the team against a gym leader.

**Independent Test**: Submit a valid team against Brock and watch the status move from queued to running to done with the battle counter increasing automatically.

**Acceptance Scenarios**:

1. **Given** a valid team (1–6 Pokémon, each with 1–4 moves, named 1–20 characters), **When** the trainer picks Brock and starts, **Then** the app shows the new simulation as queued, then running, with progress updating on its own until done.
2. **Given** a team where a Pokémon has no move, **When** the trainer tries to start, **Then** the app blocks submission and points to the Pokémon to fix.
3. **Given** a running simulation, **When** the trainer cancels it, **Then** it shows as cancelled and the battles already finished stay visible.
4. **Given** the simulator rejects the request, **When** the error comes back, **Then** the app shows a human-readable message tied to the faulty field.
5. **Given** the simulator is unreachable, **When** the trainer starts or follows a simulation, **Then** the app shows a clear "simulator unavailable" message and keeps the team being composed.

---

### User Story 3 - Read the results turn by turn (Priority: P2)

When battles finish, the trainer sees the summary (wins, losses, draws, win rate) and a list of battles with winner, number of turns, survivors and knock-outs per team member. Opening a battle shows the two leads and the turn-by-turn log in plain language (who used which move, misses, critical hits, effectiveness, damage with remaining HP, faints, switches, and the final outcome).

**Why this priority**: Results are what the trainer reads to decide whether the team is ready.

**Independent Test**: Open a finished battle and check each turn's events are rendered in order and match the simulator's log.

**Acceptance Scenarios**:

1. **Given** a done simulation with 20 battles, **When** the trainer opens it, **Then** the summary shows wins + losses + draws = 20 and the list shows 20 battles in order.
2. **Given** a finished battle, **When** the trainer opens it, **Then** each turn lists its events in order, e.g. "Pikachu used Thunder Shock — It's super effective! — Geodude lost 30 HP (77/107)".
3. **Given** a running simulation, **When** a battle finishes, **Then** it becomes openable while the rest are still being played.

---

### User Story 4 - Come back to past simulations (Priority: P2)

The trainer sees a history of all past simulations (newest first) with team name, gym leader, date, status and score, and can open any one to see its results and battles again. Each simulation has its own shareable address that can be reloaded.

**Why this priority**: Comparing several attempts and returning later is explicitly requested.

**Independent Test**: Run two simulations, reload the app, open the history, open the older one, and see its results and battle logs.

**Acceptance Scenarios**:

1. **Given** past simulations exist, **When** the trainer opens the history, **Then** they are listed newest first with their status and score.
2. **Given** a past simulation, **When** the trainer opens it via its address after reloading the browser, **Then** its results and battle logs are shown.
3. **Given** a past simulation, **When** the trainer chooses to reuse its team, **Then** the team composer is filled with that team.

### Edge Cases

- Moves with no power (status moves) or no accuracy are shown as "—" and can be selected.
- A Pokémon whose learnable moves list is empty or very long (search/filter in the move picker).
- A simulation id that does not exist → "simulation not found" page.
- A battle not finished yet → not openable, shown as pending.
- Simulator clock sped up (whole simulation finishes in seconds) or frozen (stays queued): the app must show the true state without assuming timing.
- Simulator restarts and forgets its simulations: the history is then empty (the simulator is the only record); a previously bookmarked simulation address shows "simulation not found".
- Draws (100 turns) are shown as draws.
- Reference data or simulator temporarily unreachable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST offer exactly the 151 original Pokémon, searchable by name and number, each shown with its sprite, types and six base stats.
- **FR-002**: Users MUST be able to compose a team of 1 to 6 different Pokémon, in an order they control (the first leads).
- **FR-003**: For each team member, users MUST choose 1 to 4 different moves among the moves that Pokémon can learn; each move shows its type, power, accuracy and category.
- **FR-004**: Users MUST name the team (1 to 20 characters) and choose one of the eight gym leaders, whose team (species, level, types, moves) is visible before starting.
- **FR-005**: Users MUST choose the number of battles, an integer from 1 to 100, pre-filled with 20; other values are refused before sending.
- **FR-006**: Every team member MUST be played at level 50; the trainer cannot change the level, and the app shows "Lv. 50" on team members.
- **FR-007**: The app MUST validate the team before sending and display simulator validation errors in plain language at the right field.
- **FR-008**: The app MUST show the simulation's status and progress, updating automatically while queued or running, and stop updating once done or cancelled.
- **FR-009**: Users MUST be able to cancel a queued or running simulation.
- **FR-010**: The app MUST show results: wins, losses, draws, win rate, and per battle the winner, turns, survivors and KOs per member.
- **FR-011**: The app MUST show any finished battle's leads and full turn-by-turn log in readable language.
- **FR-012**: The app MUST list all past simulations known to the simulator, newest first, and let users open any of them; each simulation and battle has its own reloadable address. The app does not keep its own copy of simulations.
- **FR-013**: The app MUST work fully offline: all data and images come from the local reference data service and simulator, nothing from the internet.
- **FR-014**: The team being composed MUST survive a page reload.
- **FR-015**: Users MUST be able to start a new team from a past simulation's team.

### Key Entities

- **Pokémon species**: number, name, sprite, types (1–2), six base stats, learnable moves.
- **Move**: name, type, power (or none), accuracy (or none), category (physical/special/status).
- **Team**: name, ordered members (species, level, chosen moves).
- **Gym leader**: id, name, badge, order, team.
- **Simulation**: id, created time, status, team, gym leader, number of battles, progress, start/finish times, results.
- **Battle**: number, winner, turns, survivors, KOs, leads, turn-by-turn log of events.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A trainer can compose a 6-Pokémon team with 4 moves each and start a simulation in under 5 minutes.
- **SC-002**: Status/progress changes appear in the app within 2 seconds of happening in the simulator.
- **SC-003**: 100% of displayed types, stats, move types and powers match the reference data.
- **SC-004**: Any past simulation can be reopened in at most 2 clicks from the home page.
- **SC-005**: The app works with no internet access (no failed external requests).

## Assumptions

- Single trainer, no accounts or login.
- Pokémon types and stats are the current ones in the reference data (e.g. Clefairy is Fairy), as the simulator expects data "as PokéAPI gives them".
- Learnable moves are those listed for each Pokémon in the reference data (a frozen Kanto subset).
- The gym leaders are the eight supplied by the simulator.
- Desktop browser first; usable on narrow screens.
- No design material is provided: layout, colours and wording are free (type badges colour-coded, sprites from the local reference data).
