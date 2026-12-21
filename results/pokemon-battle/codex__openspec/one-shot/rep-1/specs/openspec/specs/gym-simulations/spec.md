# gym-simulations Specification

## Purpose

Let trainers test their teams against gym leaders and review how each battle unfolded.

## Requirements

### Requirement: Submit a gym simulation

The app SHALL allow trainers to select a Kanto gym leader and submit a team with at least one member and one move per member.

#### Scenario: Start a valid simulation

- **WHEN** a trainer submits a valid team, leader and battle count
- **THEN** the simulator receives the ordered team and PokéAPI battle metadata
- **AND** the app opens the resulting simulation

### Requirement: Follow progress and review results

The app SHALL display the simulator's reported status, finished battle count, win totals and individual finished battles.

#### Scenario: Simulation advances

- **WHEN** the simulator reports newly finished battles or a terminal status
- **THEN** the open simulation updates automatically from the reported state
- **AND** each finished battle can be opened to read the starting matchup and each turn's ordered events

### Requirement: Reopen simulation history

The app SHALL list previous simulations retained by the simulator and allow a trainer to reopen their progress, summaries and battle logs.

#### Scenario: Return after leaving

- **WHEN** a trainer returns to the app and chooses a previous simulation
- **THEN** the app loads its current status and results from the simulator
