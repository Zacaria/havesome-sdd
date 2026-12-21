# simulation-launch Specification

## Purpose

Lets a trainer choose a gym leader and a number of battles, preview the leader's team, and send the current team to the battle simulator.

## Requirements

### Requirement: Opponent picker
The app SHALL offer a picker labelled "Opponent" with the eight gym leaders the simulator returns, in badge order, each shown with its name and badge (for example "Brock — Boulder Badge"). Brock SHALL be selected by default.

#### Scenario: Leaders listed
- **WHEN** the trainer opens the Opponent picker
- **THEN** eight leaders are listed in badge order, starting with Brock

### Requirement: Leader team preview
Below the Opponent picker, the app SHALL show the chosen leader's team, in order, as English names with level (for example "Geodude Lv. 52"), and SHALL update it when another leader is chosen.

#### Scenario: Brock's team
- **WHEN** Brock is selected
- **THEN** the preview lists his team, starting with "Geodude Lv. 52"

#### Scenario: Changing leader
- **WHEN** the trainer selects another leader
- **THEN** the preview shows that leader's team instead

### Requirement: Battle count
The app SHALL have a number field labelled "Battles", 20 by default, that accepts whole numbers from 1 to 100. A value outside that range or not a whole number SHALL block sending, with a message saying the range.

#### Scenario: Default
- **WHEN** the trainer opens the launch form
- **THEN** "Battles" holds 20

#### Scenario: Out of range
- **WHEN** the trainer enters 0 or 101
- **THEN** the app says the number of battles must be from 1 to 100 and does not send

### Requirement: Team ready check
Sending SHALL be possible only when the team has at least one member, every member has at least one move, and the team name is 1 to 20 characters long and not only spaces. Otherwise the app SHALL say what is missing.

#### Scenario: Empty team
- **WHEN** the team has no member
- **THEN** sending is blocked and the app says to add at least one Pokémon

#### Scenario: Member without moves
- **WHEN** a member has no move
- **THEN** sending is blocked and the app names that member as needing a move

### Requirement: Sending the team to the simulator
On "Run simulation", the app SHALL create a simulation with the team name, each member in team order with species, level 50, types, the six base stats and its moves (name, type, power, accuracy, damage class) as PokéAPI gives them, the chosen leader and the battle count. On success it SHALL open that simulation's page.

#### Scenario: Successful launch
- **GIVEN** a ready team, Misty chosen, Battles 10
- **WHEN** the trainer clicks "Run simulation"
- **THEN** the simulator receives a simulation against `misty` with 10 battles and the team's data
- **AND** the app opens the new simulation's page

### Requirement: Launch errors
If the simulator rejects the request or cannot be reached, the app SHALL stay on the form, keep the team, and show a plain-language message (using the simulator's message and field when there is one). The trainer SHALL be able to try again.

#### Scenario: Simulator down
- **WHEN** the trainer runs a simulation and the simulator does not answer
- **THEN** the app says the battle simulator cannot be reached, and the team is unchanged

#### Scenario: Rejected request
- **WHEN** the simulator answers 422
- **THEN** the app shows the error message without leaving the form
