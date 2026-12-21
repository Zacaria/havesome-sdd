# battle-replay Specification

## Purpose

Lets a trainer see how one simulated battle went, turn by turn: who was on the field, how their HP changed, and what happened in each turn.

## Requirements

### Requirement: Replay page
The page at `/simulations/<id>/battles/<n>` SHALL show battle `n` of that simulation: the team name against the gym leader, the battle's outcome (Win, Loss or Draw from the team's point of view), its number of turns, and a link back to `/simulations/<id>`.

#### Scenario: Opening a replay
- **WHEN** the trainer opens `/simulations/sim-1/battles/3` for a finished battle
- **THEN** battle 3's outcome and turn count are shown, with a link back to sim-1

#### Scenario: Battle not available
- **WHEN** the simulation is unknown, the battle does not exist, or it has not finished yet
- **THEN** the page says the battle is not available and links back to the simulation page

### Requirement: One turn at a time
The replay SHALL show one turn at a time, starting at turn 1, with the label "Turn X of N". A Previous turn button and a Next turn button move one turn back or forward. Previous turn is disabled on turn 1 and Next turn is disabled on the last turn.

#### Scenario: Stepping forward
- **WHEN** the trainer is on turn 1 of 12 and clicks Next turn
- **THEN** turn 2 of 12 is shown

#### Scenario: Bounds
- **WHEN** the trainer is on the last turn
- **THEN** Next turn is disabled, and Previous turn is enabled

### Requirement: Field view
For the shown turn, the field view SHALL show, for each side, the Pokémon on the field at the end of that turn: its official artwork, English name, and an HP bar with its HP as "hp / max_hp". The bar reflects every damage, faint and switch event up to the end of that turn, starting from the two leads in the battle's start.

#### Scenario: HP after damage
- **GIVEN** the opponent's Geodude starts at 107/107 HP and loses 30 HP in turn 1
- **WHEN** turn 1 is shown
- **THEN** the opponent's side shows Geodude at 77 / 107 with the bar about 72% full

#### Scenario: Switch after a faint
- **WHEN** a turn ends with the team's Pikachu fainting and Bulbasaur being sent in
- **THEN** the team's side shows Bulbasaur with its HP at the end of that turn

#### Scenario: Going back
- **WHEN** the trainer goes from turn 5 back to turn 4
- **THEN** the field shows the state at the end of turn 4

### Requirement: Turn event log
Under the field, the replay SHALL list the events of the shown turn in the order they happened, as plain readable sentences that use English Pokémon and move names. Each event type from the simulator (move, miss, nothing, no effect, critical hit, effectiveness, damage, faint, switch, end) is described.

#### Scenario: Turn log
- **WHEN** a turn has Squirtle using Water Gun, which is super effective (×4) and deals 30 damage to Geodude
- **THEN** the log lists, in order, lines like "Your Squirtle used Water Gun.", "It's super effective (×4)." and "Brock's Geodude lost 30 HP (77 / 107)."

#### Scenario: Last turn
- **WHEN** the last turn is shown
- **THEN** its log ends with the outcome of the battle
