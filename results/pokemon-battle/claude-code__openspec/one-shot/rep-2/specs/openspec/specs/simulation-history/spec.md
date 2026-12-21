# simulation-history Specification

## Purpose

Lets a trainer find and reopen any simulation the simulator still holds, with enough on each entry to recognise it.

## Requirements

### Requirement: Simulation list
The app SHALL list every simulation the simulator holds, newest first, on a page at `/simulations` that is reachable from every page of the app. The simulator is the only source: the app keeps no copy of simulations or battle logs.

#### Scenario: Listing simulations
- **GIVEN** the simulator holds three simulations
- **WHEN** the trainer opens the list
- **THEN** three rows are shown, newest first

#### Scenario: Nothing yet
- **WHEN** the simulator holds no simulation
- **THEN** the list says there are no simulations yet and links to the team builder

#### Scenario: Simulator restarted
- **WHEN** the simulator has forgotten its simulations
- **THEN** the list is empty; the app shows no simulation from its own storage

### Requirement: Simulation row content
Each row SHALL show the team name, the gym leader's name, the status, the win rate once at least one battle has finished (wins over finished battles, as a whole percentage), and a link to `/simulations/<id>`.

#### Scenario: Row with results
- **WHEN** a simulation has 3 wins out of 4 finished battles
- **THEN** its row shows the team name, the leader, the status and a win rate of 75%, with a link to its page

#### Scenario: Row without results
- **WHEN** a simulation has no finished battle
- **THEN** its row shows no win rate

### Requirement: List freshness
While any listed simulation is queued or running, the list SHALL refresh on its own at least every 2 seconds, and SHALL stop refreshing once none is.

#### Scenario: Status changes in the list
- **WHEN** a listed simulation moves from Queued to Running
- **THEN** its row shows Running within 2 seconds, without a reload

### Requirement: List availability
When the simulator cannot be reached, the list SHALL say that the simulator is unavailable rather than claiming there are no simulations.

#### Scenario: Simulator down
- **WHEN** the simulator does not answer
- **THEN** the list page shows that the simulator is unavailable
