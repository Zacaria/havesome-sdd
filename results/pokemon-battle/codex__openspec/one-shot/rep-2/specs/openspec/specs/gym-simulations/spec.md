# gym-simulations Specification

## Purpose

Let trainers submit teams to the local gym simulator and review progress, outcomes and turn logs.

## Requirements

### Requirement: Submit a gym simulation
The app SHALL offer the simulator's gym leaders, a Team name field defaulting to My team with a maximum of 20 characters, and a Battles field defaulting to 20 with an integer range of 1–100. A valid submission SHALL have a nonempty team name and one to six members with one to four moves each. It SHALL send each member at level 50 with its PokéAPI species slug, ordered types, base stats and move metadata.

#### Scenario: Start a valid run
- **WHEN** the trainer submits a valid team, gym leader and battle count
- **THEN** the app starts a simulation and opens its status view

### Requirement: Track and review results
The app SHALL follow simulator status and finished battle counts while queued or running and display wins, losses, draws and the outcome of each finished battle. It SHALL let trainers open finished battle logs with both leads and all events in turn order.

#### Scenario: Clock advances
- **WHEN** the simulator advances while a run is open
- **THEN** the display updates from server state through completion, including any finished battles

### Requirement: Reopen simulations
The app SHALL list simulations retained by the local simulator and let trainers reopen a run using its stable URL.

#### Scenario: Revisit a past run
- **WHEN** a trainer returns to the history page and opens a prior simulation
- **THEN** its latest status, results and available battle logs are accessible
