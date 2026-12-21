# simulation-history Specification

## Purpose

Lets a trainer come back to any past simulation by listing every simulation the battle simulator knows.

## Requirements

### Requirement: History list
The app SHALL have a history page listing every simulation the simulator returns, newest first. Each row SHALL show the team name, the leader's name, the status (as on the simulation page), the win rate once at least one battle is finished, and a link to the simulation page. With no simulation, the page SHALL say there are none yet and link to the team builder.

#### Scenario: Rows
- **GIVEN** sim-1 (done, 12 wins of 20) and sim-2 (queued)
- **WHEN** the trainer opens the history
- **THEN** sim-2 comes first with status "Queued" and no win rate, then sim-1 with status "Done" and win rate 60%
- **AND** each row links to its simulation page

#### Scenario: Empty
- **WHEN** the simulator knows no simulation
- **THEN** the history says there is no simulation yet

### Requirement: History is the simulator's
The history SHALL be read from the simulator each time it is shown; the app SHALL NOT keep its own copy of simulations. Simulations the simulator has forgotten are no longer listed.

#### Scenario: Simulator reset
- **WHEN** the simulator has been reset and the history is opened
- **THEN** the list is empty

### Requirement: History stays current
While the history page is open and any listed simulation is queued or running, the list SHALL refresh on its own at least every 2 seconds.

#### Scenario: Status change
- **WHEN** a listed simulation finishes while the history is open
- **THEN** within 2 seconds its row shows "Done" and its win rate
