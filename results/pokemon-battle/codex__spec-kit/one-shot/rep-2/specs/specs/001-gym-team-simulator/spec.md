# Feature Specification — Gym Team Simulator

**Created** 2026-12-20  
**Status** Clarified

## Clarifications

### Session 2026-12-20

- Q: How long should past simulations remain available in the app? → A: For as long as the simulator retains them. The app has no independent persistence for simulations or turn logs.

## User Scenarios & Testing

### User Story 1 — Build a team (Priority P1)

A trainer selects up to six of the original 151 Pokémon and equips up to four moves per Pokémon while inspecting their details.

**Independent test** Build a team from an empty roster, inspect stats and move details, and edit the roster.

1. Given the team builder, when the trainer browses the roster, then the 151 original Pokémon are available.
2. Given a selected Pokémon, when the trainer inspects it, then its types, six base stats, and move types and powers are visible.
3. Given six members or four moves on a member, when the trainer tries to add another, then the limit is enforced and existing selections can be removed or replaced.

### User Story 2 — Run a gym simulation (Priority P1)

A trainer picks a gym leader, submits the team, and follows the simulation as it runs.

**Independent test** Submit a valid team and observe its progress until completion.

1. Given a valid team and gym leader, when the trainer submits it, then the simulator uses that team and opponent.
2. Given an active simulation, when the simulator changes state or finishes battles, then the app refreshes the state and progress without manual reload.
3. Given an incomplete team or failed submission, then the trainer can see the problem and retain the draft.

### User Story 3 — Review results and reopen a simulation (Priority P1)

A trainer reads the win count, opens individual battles, and returns to a previous simulation on a later visit.

**Independent test** Complete two simulations and reopen each from history after refreshing the app.

1. Given a completed simulation, then its wins, losses, draws, and ordered battle summaries are visible.
2. Given a finished battle, when the trainer opens it, then the opening Pokémon and all turns and events are presented in order.
3. Given previous simulations, when the trainer returns to the app, then each run can be opened from history with its team, opponent, status and available results.

### Edge Cases

- A move can have no listed power.
- A simulation may finish between status updates or while the trainer is away.
- A finished battle can be opened while the rest of the simulation is running.
- A local service can be unavailable. The app shows a recoverable error and preserves the draft.

## Requirements

### Functional Requirements

- **FR-001** Offer all 151 original Pokémon from the local catalog.
- **FR-002** Allow up to six distinct Pokémon in a team and show each Pokémon's types and six base stats.
- **FR-003** Allow up to four distinct moves per Pokémon and show move type and power, including when a move has no power.
- **FR-004** Let the trainer select a Kanto gym leader and submit a team with at least one member and one move per member.
- **FR-005** Track simulation state and completed battles using the simulator's reported progress.
- **FR-006** Show wins, losses, draws, and battle summaries, and allow every finished battle to be read turn by turn.
- **FR-007** Provide simulation history that can be reopened after navigating away or returning to the app, while the simulator retains those runs.
- **FR-008** All runtime flows work offline with the supplied local services.

### Key Entities

- **Team** — An ordered roster and each member's selected moves.
- **Pokémon** — An original species with types, six base stats and available moves.
- **Move** — A named move with a type and optional power.
- **Gym leader** — An opponent available for a simulation.
- **Simulation** — A submitted team and opponent with status, progress and results.
- **Battle** — An ordered outcome with initial combatants and a chronological turn log.

## Success Criteria

- **SC-001** All 151 original Pokémon are selectable, with limits of six members and four moves per member.
- **SC-002** Within five seconds of an observable simulator update on a healthy local connection, the open simulation displays the new state or completed battle count.
- **SC-003** Each finished battle can be opened and its turn sequence matches the simulator's log.
- **SC-004** After a browser reload, each previous simulation available in history can be reopened.
- **SC-005** The team-to-results flow succeeds with internet access disabled.

## Assumptions

- The local simulator is authoritative for battle outcomes and progress.
- The roster and moves are sourced from the frozen catalog.
- The initial release is intended for a local trainer using the supplied environment.
