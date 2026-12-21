# simulation-history Specification

## Purpose
Lets a trainer come back to any past simulation by listing, at `/simulations`, every simulation the battle simulator still holds.

## Requirements

### Requirement: Past simulations list (L1)
`/simulations` SHALL list every simulation the simulator returns, newest first. Each entry SHALL show the team name, the leader's name, the status (`Queued`, `Running <finished>/<total>`, `Done`, `Cancelled`), the win rate (G6) once at least one of its battles is finished, and a link to `/simulations/<id>`. The app SHALL NOT store simulations itself: the list is whatever the simulator still holds.

#### Scenario: Newest first
- **WHEN** simulations `sim-1` and then `sim-2` were started
- **THEN** `sim-2`'s entry comes before `sim-1`'s

#### Scenario: Entry content
- **WHEN** `sim-2` is the team `Sparky` against Misty, done, with 13 wins of 20
- **THEN** its entry shows `Sparky`, `Misty`, `Done`, `65%` and links to `/simulations/sim-2`

#### Scenario: No battle finished
- **WHEN** a simulation is queued
- **THEN** its entry shows `Queued` and no win rate

### Requirement: Empty list (L2)
When the simulator holds no simulations, `/simulations` SHALL say `No simulations yet.` and link to the team builder (`/`).

#### Scenario: Empty
- **WHEN** the simulator holds no simulations
- **THEN** `No simulations yet.` is shown with a link to `/`

### Requirement: List refreshes while simulations run
While any listed simulation is queued or running, the list SHALL refresh from the simulator at least every 2 seconds without a reload.

#### Scenario: Status changes on the list
- **WHEN** a listed simulation goes from `Queued` to `Running 1/20`
- **THEN** its entry shows `Running 1/20` within 2 seconds, with no reload
