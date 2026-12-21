# simulation-progress Specification

## Purpose

The page for one simulation: it follows a queued or running simulation live and shows the results (score and one row per battle), and lets the trainer cancel it.

## Requirements

### Requirement: Simulation page
Each simulation SHALL have its own page with a stable address that includes the simulation id, so it can be reloaded, bookmarked or reached from the history. The page SHALL show the team name and members, the leader's name and badge, the number of battles and the creation time.

#### Scenario: Opening by address
- **WHEN** the trainer opens the address of simulation `sim-3`
- **THEN** that simulation's page is shown, with its team, leader and battle count

#### Scenario: Unknown simulation
- **WHEN** the address names a simulation the simulator does not know
- **THEN** the page says the simulation was not found and links to the history

### Requirement: Status and progress
The page SHALL show the status as "Queued", "Running F/T" (F finished battles, T total), "Done" or "Cancelled", and a progress bar of F out of T.

#### Scenario: Running
- **WHEN** 7 of 20 battles are finished and the simulation is running
- **THEN** the status reads "Running 7/20" and the bar is 35% full

#### Scenario: Queued
- **WHEN** the simulation waits for another one to finish
- **THEN** the status reads "Queued" and the bar is empty

### Requirement: Live updates
While the simulation is queued or running, the page SHALL refresh its status, progress, score and battle rows on its own at least every 2 seconds, without a page reload. It SHALL stop refreshing once the simulation is done or cancelled, and it SHALL keep working when the simulator clock is sped up or moved forward.

#### Scenario: Battle finishes while watching
- **WHEN** a battle finishes while the page is open
- **THEN** within 2 seconds the progress, the score and the battle rows show it, without a reload

#### Scenario: Clock moved forward
- **WHEN** the simulator clock is moved forward so the whole simulation finishes at once
- **THEN** within 2 seconds the page shows "Done" with every battle

### Requirement: Score
As soon as at least one battle is finished, the page SHALL show the wins out of the finished battles, the win rate (wins ÷ finished battles, as a whole percentage) and the losses and draws. Before that, it SHALL show no score.

#### Scenario: Partial score
- **WHEN** 5 of 7 finished battles are won, 2 lost
- **THEN** the page shows 5 wins of 7, a 71% win rate, 2 losses, 0 draws

#### Scenario: No battle yet
- **WHEN** no battle is finished
- **THEN** no score or win rate is shown

### Requirement: Battle rows
The page SHALL list one row per finished battle, in battle order, with its number, the result (Won, Lost or Draw), the number of turns, the number of team members still standing, and a link to its replay. Rows SHALL appear as battles finish.

#### Scenario: Rows growing
- **WHEN** battle 3 finishes
- **THEN** a row for battle 3 is added after battles 1 and 2, with a link to its replay

### Requirement: Cancelling
While the simulation is queued or running, the page SHALL show a "Cancel" button. Cancelling SHALL make the status "Cancelled", hide the button and keep the battles already finished, with their score and rows. The button SHALL NOT be shown for done or cancelled simulations.

#### Scenario: Cancel a running simulation
- **GIVEN** a running simulation with 4 finished battles
- **WHEN** the trainer clicks "Cancel"
- **THEN** the status becomes "Cancelled", the 4 battle rows and the score remain, and no more battles are added

#### Scenario: Cannot cancel any more
- **WHEN** the simulation finished just before the click and the simulator refuses
- **THEN** the page shows the current status (Done) without an error that blocks the page

### Requirement: Simulator unreachable while watching
If a refresh fails, the page SHALL keep the last known data, say the simulator cannot be reached, and keep trying.

#### Scenario: Temporary outage
- **WHEN** one refresh fails and the next one succeeds
- **THEN** the warning disappears and the data is current again
