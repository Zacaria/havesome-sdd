# battle-replay Specification

## Purpose

Lets a trainer replay one finished battle of a simulation step by step, to see how it went turn by turn.

## Requirements

### Requirement: Replay page
Each finished battle SHALL have a replay page with a stable address that includes the simulation id and the battle number. It SHALL show the battle number, the result (Won, Lost or Draw) and the number of turns, and SHALL link back to the simulation page and to the previous and next battles when they exist.

#### Scenario: Opening a replay
- **WHEN** the trainer follows battle 2's replay link on the simulation page
- **THEN** the replay of battle 2 opens, showing its result and turn count

#### Scenario: Battle not available
- **WHEN** the address names a battle that does not exist or is not finished yet
- **THEN** the page says the battle is not available and links to the simulation page

### Requirement: Stepping turn by turn
The replay SHALL start at the start of the battle (before turn 1) and SHALL offer "Previous turn" and "Next turn" buttons that move one turn back or forward, with the current position shown (for example "Turn 3 of 12", or "Start" before turn 1). "Previous turn" SHALL be disabled at the start and "Next turn" at the last turn.

#### Scenario: First step
- **WHEN** the replay opens and the trainer clicks "Next turn"
- **THEN** the position becomes "Turn 1 of N" and turn 1 is shown

#### Scenario: Bounds
- **WHEN** the replay is at the start
- **THEN** "Previous turn" is disabled
- **AND** at the last turn "Next turn" is disabled

### Requirement: Field with HP bars
The replay SHALL show a field with each side's active Pokémon (sprite, English name, side label with the team name or the leader's name), its HP as "hp/max_hp" and an HP bar of hp ÷ max_hp. The field SHALL show the state at the end of the current position: the two leads at full HP at the start, then the HP after each turn's damage and the Pokémon sent in by switches. A fainted Pokémon with no replacement SHALL be shown at 0 HP and marked fainted.

#### Scenario: Start
- **WHEN** the replay is at the start
- **THEN** the field shows the two leads from the battle's `start` with their HP

#### Scenario: After damage
- **WHEN** the trainer moves to a turn where Geodude takes 20 damage down to 87/107
- **THEN** Geodude shows "87/107" and its bar is about 81% full

#### Scenario: After a switch
- **WHEN** at the end of a turn a side sends in a new Pokémon
- **THEN** the field shows the new Pokémon with its HP from the switch

### Requirement: Turn-by-turn text log
The replay SHALL show a text log of every turn up to the current position, grouped by turn ("Turn 1", "Turn 2", ...), with the current turn highlighted. Each event SHALL be one readable English line naming Pokémon and moves by their English names: a move used, a miss, nothing happening, no effect, a critical hit, the effectiveness (super effective for 2 and 4, not very effective for 0.5 and 0.25, with the multiplier), the damage with HP left, a faint, a switch, and the end with the winner.

#### Scenario: A turn's lines
- **WHEN** a turn has Pikachu using Thunder Shock on Geodude with no effect
- **THEN** the log shows lines such as "Pikachu used Thunder Shock." and "It doesn't affect the opposing Geodude."

#### Scenario: Effectiveness and damage
- **WHEN** a move is super effective (×2) and deals 40 damage leaving 55/95
- **THEN** the log shows "It's super effective! (×2)" and a line with 40 damage and 55/95 HP left

#### Scenario: End of battle
- **WHEN** the trainer reaches the last turn
- **THEN** the log ends with a line saying who won, or that it is a draw
