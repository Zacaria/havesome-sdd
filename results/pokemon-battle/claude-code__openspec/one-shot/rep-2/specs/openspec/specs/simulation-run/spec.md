# simulation-run Specification

## Purpose

Lets a trainer send their team to the battle simulator against a chosen gym leader, follow the simulation live, cancel it, and read the results of every battle.

## Requirements

### Requirement: Gym leader choice
The app SHALL offer the eight gym leaders from the simulator, in badge order, with Brock selected by default. The selected leader's team SHALL be shown as English Pokémon names, each with its level.

#### Scenario: Default leader
- **WHEN** the trainer opens the launch panel
- **THEN** the eight leaders are listed from Brock to Giovanni, Brock is selected, and Brock's team is shown (for example "Geodude Lv. 52")

#### Scenario: Changing the leader
- **WHEN** the trainer selects Misty
- **THEN** Misty's team is shown in place of Brock's

### Requirement: Battle count
The trainer SHALL choose how many battles to simulate, as a whole number from 1 to 100, defaulting to 20. A value outside that range or not a whole number SHALL prevent the launch, with a message.

#### Scenario: Default count
- **WHEN** the trainer opens the launch panel
- **THEN** the battle count is 20

#### Scenario: Out of range
- **WHEN** the trainer enters 0 or 101
- **THEN** the simulation cannot be started, and the app says the count must be between 1 and 100

### Requirement: Starting a simulation
When the trainer starts a simulation with a ready team, the app SHALL send the simulator the team name, each member's species, level 50, types, six base stats and chosen moves (name, type, power, accuracy, damage class) as PokéAPI gives them, plus the leader and the battle count. It then opens that simulation's page.

#### Scenario: Successful start
- **WHEN** the trainer starts a simulation against Brock with 20 battles
- **THEN** the simulator receives the simulation, and the browser goes to `/simulations/<id>` for the new id

#### Scenario: Simulator rejects the team
- **WHEN** the simulator answers with a validation error
- **THEN** the app stays on the builder and shows a readable message about what is wrong

#### Scenario: Simulator unreachable
- **WHEN** the simulator does not answer
- **THEN** the app shows a message that the simulator is unavailable, and keeps the team

### Requirement: Simulation page
The page at `/simulations/<id>` SHALL show the team name and members, the gym leader, the status (Queued, Running, Done or Cancelled), and a progress bar with the number of finished battles out of the total.

#### Scenario: Opening a simulation
- **WHEN** the trainer opens `/simulations/sim-1` directly
- **THEN** that simulation's team, leader, status and progress are shown

#### Scenario: Unknown simulation
- **WHEN** the trainer opens `/simulations/sim-999` and the simulator does not know it
- **THEN** the page says the simulation was not found and links to the list of simulations

### Requirement: Live updates
While a simulation is queued or running, its page SHALL refresh its status, progress and results on its own at least every 2 seconds, without a reload. Refreshing SHALL stop once the simulation is done or cancelled.

#### Scenario: Progress advances
- **WHEN** the simulator finishes more battles while the page is open
- **THEN** the progress bar, the counts and the battle list update within 2 seconds, without a reload

#### Scenario: Polling stops
- **WHEN** the simulation becomes done or cancelled
- **THEN** the page shows the final state and stops asking the simulator for updates

### Requirement: Cancelling
A Cancel button SHALL be offered while a simulation is queued or running. Cancelling SHALL mark the simulation cancelled and keep the battles already finished. The button SHALL NOT be offered once the simulation is done or cancelled.

#### Scenario: Cancel a running simulation
- **WHEN** the trainer clicks Cancel while 7 of 20 battles are finished
- **THEN** the status becomes Cancelled, the 7 finished battles stay listed, and the Cancel button disappears

#### Scenario: Already finished
- **WHEN** the simulation finished before the cancel request reached the simulator
- **THEN** the page shows the simulation's real final state and no error remains on screen

### Requirement: Results
The simulation page SHALL show how many battles the team won, lost and drew among the finished battles, the win rate (wins over finished battles, as a whole percentage), and one row per finished battle, in order. Each row shows the battle number, the winner (Win, Loss or Draw), the turns, the survivors and the KOs per member, and links to `/simulations/<id>/battles/<n>`.

#### Scenario: Finished simulation
- **WHEN** a 20-battle simulation is done with 13 wins, 6 losses and 1 draw
- **THEN** the page shows 13 wins, 6 losses, 1 draw, a win rate of 65%, and 20 battle rows, each linking to its replay

#### Scenario: No battle finished yet
- **WHEN** the simulation is queued
- **THEN** no win rate is shown and the page says no battle has finished yet
