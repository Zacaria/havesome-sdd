# gym-simulations Specification

## Purpose

Trainers can run batches against Kanto gym leaders, track progress, and revisit results and turn logs.

## Requirements

### Requirement: Submit a gym simulation
The app SHALL allow a trainer to select a gym leader and battle count and submit a valid team to the simulator with its PokéAPI types, base stats, and move metadata.

#### Scenario: Start a batch
- **WHEN** a trainer submits a valid team of one to six members with one to four moves each and a battle count of one to 100
- **THEN** the app opens the new simulation using the ID returned by the service

#### Scenario: Invalid submission
- **WHEN** a trainer attempts to submit an incomplete team or the simulator rejects the submission
- **THEN** the app explains the problem and preserves the draft

### Requirement: Follow simulator progress
The app SHALL update the status, finished battle count, and win, loss, and draw totals from the simulator.

#### Scenario: Simulator advances independently
- **WHEN** an open queued or running simulation advances
- **THEN** the app displays the updated progress automatically and shows the final totals when the simulator finishes

### Requirement: Reopen simulation history
The app SHALL list past simulations from the simulator and allow a trainer to open each through a stable URL.

#### Scenario: Return after reloading
- **WHEN** a trainer opens a past simulation from history or reloads its URL
- **THEN** the app shows the simulation's team, opponent, status, and available results

### Requirement: Read battle turns
The app SHALL show each finished battle's outcome and let the trainer read the lead matchup and all logged events in turn order.

#### Scenario: Open a battle
- **WHEN** a trainer selects a finished battle
- **THEN** the app shows the starting Pokémon and HP and groups the service's events under their chronological turns
