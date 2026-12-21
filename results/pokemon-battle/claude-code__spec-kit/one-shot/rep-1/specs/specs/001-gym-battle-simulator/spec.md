# Feature Specification: Gym Battle Team Tester

**Feature Branch**: `001-gym-battle-simulator`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Pokémon trainers want a web app to test a team before they challenge a gym leader. They compose a team of up to six of the 151 original Pokémon and choose up to four moves for each, seeing each Pokémon's types and stats and each move's type and power. They send the team to the battle simulator against a gym leader, follow the simulation while it runs, then read the results: how many battles they won and how each battle went, turn by turn. They can come back to any past simulation. Environment: a frozen copy of PokéAPI runs locally, and a battle simulator runs locally. Both are offline stand-ins, there is no internet access when the app is used, and the simulator's clock can be sped up or moved forward."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Compose a team (Priority: P1)

A trainer browses the 151 original Pokémon, adds up to six of them to a team, and for each team member picks up to four moves. While choosing, the trainer sees each Pokémon's types and six base stats, and each move's type and power (plus accuracy and category so they can judge it).

**Why this priority**: Nothing else can happen without a team; it is also useful alone as a team planner.

**Independent Test**: Open the app, search for and add Pokémon, pick moves, and confirm the team shows types, stats and move details, and that limits (6 members, 1–4 moves, no duplicates) are enforced.

**Acceptance Scenarios**:

1. **Given** an empty team, **When** the trainer searches "pika" and adds Pikachu, **Then** Pikachu appears in the team with its types (Electric) and its six base stats.
2. **Given** a team with six members, **When** the trainer tries to add a seventh, **Then** the app refuses and explains the six-member limit.
3. **Given** a team member, **When** the trainer opens its move picker, **Then** only moves that Pokémon can learn in Red/Blue are offered, sorted by English name, each with type and power (power shown as "—" when it has none).
4. **Given** a member with four moves, **When** the trainer tries to add a fifth, **Then** the app refuses; the same move cannot be chosen twice.
5. **Given** a team already containing a species, **When** the trainer tries to add it again, **Then** the app refuses (one of each species).
6. **Given** a composed team, **When** the trainer reorders members, **Then** the order (which decides the lead and the replacement order in battle) is kept.

---

### User Story 2 - Run a simulation against a gym leader and follow it (Priority: P1)

The trainer names the team, chooses one of the eight Kanto gym leaders (seeing the leader's badge and team), and starts a simulation. The app shows the simulation's progress live: waiting in line, starting, then battles finishing one by one with a running win/loss/draw tally, until it is done. The trainer may cancel a simulation that has not finished.

**Why this priority**: This is the core value — testing the team against a gym leader.

**Independent Test**: With a valid team, start a simulation against Brock and watch the status move from queued to running to done, with the finished-battle count and tally updating without reloading the page.

**Acceptance Scenarios**:

1. **Given** a valid team (1–6 members, each with 1–4 moves, a name), **When** the trainer chooses Brock and starts, **Then** a simulation is created and the trainer is taken to its live view.
2. **Given** a team that is not valid (no members, a member with no move, no name), **When** the trainer tries to start, **Then** starting is blocked and the problem is pointed out on the offending item.
3. **Given** a simulation that is queued behind others, **When** the trainer watches it, **Then** it says it is waiting, then running, then shows "N of M battles finished" and the wins/losses/draws so far, updating on its own.
4. **Given** a running simulation, **When** the trainer cancels it, **Then** it is shown as cancelled and the battles already finished stay viewable.
5. **Given** the simulator rejects the request or cannot be reached, **When** the trainer starts, **Then** a clear human-readable message is shown and the team is not lost.

---

### User Story 3 - Read the results, battle by battle and turn by turn (Priority: P1)

When battles have finished, the trainer sees how many were won, lost and drawn (and a win rate), a list of every battle with winner, number of turns, survivors and knockouts per team member, and can open any battle to read a turn-by-turn log: which Pokémon used which move, misses, critical hits, effectiveness, damage with remaining HP, faints, switches and the final outcome.

**Why this priority**: The results are what the trainer came for.

**Independent Test**: Open a finished simulation, check the totals match the battle list, open battle 1, and read its turns from the two leads to the end.

**Acceptance Scenarios**:

1. **Given** a done simulation of 20 battles, **When** the trainer opens it, **Then** wins + losses + draws = 20 and every battle is listed in order with winner, turns, survivors and KOs per member.
2. **Given** a battle in the list, **When** the trainer opens it, **Then** the leads with their HP are shown and turn 1's events are listed as readable lines (e.g. "Pikachu used Thunderbolt." / "It's super effective! (×2)" / "Geodude lost 40 HP (67/107)."); Previous is disabled.
4. **Given** turn 1 of a 12-turn battle, **When** the trainer presses Next 11 times, **Then** turn 12 is shown with the winner, and Next is disabled.
3. **Given** a running simulation, **When** a battle has finished, **Then** it can already be opened even though later battles are still running.

---

### User Story 4 - Come back to past simulations (Priority: P2)

The trainer sees a history of all past simulations (newest first) with team name, gym leader, date, status and result tally, and can open any of them to see the same results view, including turn-by-turn logs. A past team can be reused as the starting point for a new team.

**Why this priority**: Comparing attempts and returning later is explicitly requested, but depends on stories 1–3.

**Independent Test**: Run two simulations, go to history, open the older one and read one of its battles.

**Acceptance Scenarios**:

1. **Given** several past simulations, **When** the trainer opens the history, **Then** they are listed newest first with team, leader, status, and W/L/D.
2. **Given** a past simulation, **When** the trainer opens it via its own address (link/bookmark), **Then** the same results view appears.
3. **Given** a past simulation, **When** the trainer chooses "use this team", **Then** the team builder is filled with that team.

### Edge Cases

- The Pokémon data source or the simulator is unavailable: the app shows a clear message and lets the trainer retry; nothing already composed is lost.
- The simulator's clock is sped up or moved forward: the live view must reflect the simulator's real state (it may jump several battles or straight to done) and never invent progress.
- The trainer reloads or closes the page while a simulation runs: on returning, the live view resumes from the current state.
- A move with no power (status move) or no accuracy: shown as "—"; it can still be chosen.
- A Pokémon whose current types differ from the original games (e.g. Clefairy is Fairy today): the app shows and sends the types the data source gives today.
- An unknown simulation address: a "not found" page with a link to history.
- The simulator forgets its simulations when it restarts: history is whatever the simulator currently remembers; the app keeps no copy of its own, so after a restart the history is empty and old addresses show "not found".

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST offer exactly the 151 original Pokémon (National Dex #1–151), searchable by name and number, each showing its picture (when available locally), types and six base stats.
- **FR-002**: Users MUST be able to build a team of 1 to 6 different species, and reorder or remove members.
- **FR-003**: For each member, users MUST be able to choose 1 to 4 different moves from the moves it can learn in the Red/Blue version group (any learn method — level-up, machine, tutor, egg…; not Yellow, not other games), listed sorted by English name, each showing type, power, accuracy and category (physical/special/status).
- **FR-004**: Every team member MUST battle at level 50 (fixed, not editable); types, base stats and move data are sent as the Pokémon data source gives them.
- **FR-004a**: Users MUST choose the number of battles per simulation in a field labelled "Battles", default 20, accepting whole numbers 1 to 100 only.
- **FR-005**: Users MUST give the team a name of 1 to 20 characters.
- **FR-006**: Users MUST be able to choose one of the eight Kanto gym leaders, presented in badge order with badge name and the leader's team (species, level, types, moves).
- **FR-007**: The app MUST validate the team before sending and show simulator rejections in plain language next to the relevant item.
- **FR-008**: The app MUST show a simulation's status (waiting, running, done, cancelled), the count of finished battles out of the total and the running W/L/D tally, updating automatically while it is not finished, and stop updating once finished.
- **FR-009**: Users MUST be able to cancel a waiting or running simulation; finished battles remain viewable.
- **FR-010**: The results view MUST show wins, losses, draws and win rate, and a per-battle list with winner, turns, survivors and knockouts per team member.
- **FR-011**: Users MUST be able to open any finished battle and read its log one turn at a time: the two leads with HP, then the current turn's events as readable lines in order (with HP shown), with Previous/Next buttons to move between turns (Previous disabled on the first turn, Next disabled on the last). No animation. The last turn shows the outcome.
- **FR-012**: The app MUST list all simulations the simulator currently remembers ("All simulations from the simulator, newest first."), newest first, and let users open any of them; each simulation and battle MUST have its own shareable address.
- **FR-013**: Users MUST be able to start a new team from a past simulation's team.
- **FR-014**: The app MUST work with no internet access: all data and pictures come from the local stand-ins or the app itself.
- **FR-015**: The work-in-progress team MUST survive a page reload.
- **FR-016**: The app MUST be startable with one command and serve on port 3000.

## Clarifications

### Session 2026-12-20

- Q: Move pool? → A: Moves learnable in version group red-blue (any learn method), sorted by English name.
- Q: Level / battles? → A: Level fixed at 50 for every member; "Battles" field per simulation, default 20, range 1–100.
- Q: History after simulator restart? → A: History is whatever the simulator remembers; the app keeps no copy. List heading: "All simulations from the simulator, newest first."
- Q: Design material? → A: None; layout is free as long as stated rules hold.
- Q: Extras beyond simulator data? → A: Builder's judgement.
- Q: Battle log playback? → A: One turn at a time as readable lines, Previous/Next buttons, disabled at first/last turn; no animation.

### Key Entities

- **Pokémon**: species name, Dex number, picture, types (1–2, in order), six base stats, learnable moves.
- **Move**: name, type, power (or none), accuracy (or none), category.
- **Team**: name, ordered list of 1–6 members; a member is a Pokémon, its level and its 1–4 moves.
- **Gym leader**: id, name, badge, badge order, team.
- **Simulation**: id, creation time, status, team, gym leader, number of battles, progress, start/finish times, results (W/L/D and per-battle summaries).
- **Battle**: number, winner, turns, leads at start, turn-by-turn log of events.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A trainer can compose a 6-member team with 4 moves each and start a simulation in under 5 minutes on first use.
- **SC-002**: While a simulation runs, the live view reflects a newly finished battle within 2 seconds.
- **SC-003**: For every finished simulation, the displayed W/L/D totals equal the per-battle list 100% of the time.
- **SC-004**: Any remembered simulation and any of its battles can be reached from the history in at most 2 clicks.
- **SC-005**: 100% of features work with the machine disconnected from the internet.

## Assumptions

- Extras (builder's judgement): the results view adds a win-rate figure and per-member total KOs across all finished battles; the leader picker shows the leader's team so the trainer can plan matchups.
- Single trainer per installation; no accounts or login.
- Types, stats and moves are those the local Pokémon data source gives today (current generation values), as the simulator expects.
- The gym leaders and their teams come from the simulator.
- Desktop browser is the primary target; layout remains usable on narrow screens.
- English names only.
