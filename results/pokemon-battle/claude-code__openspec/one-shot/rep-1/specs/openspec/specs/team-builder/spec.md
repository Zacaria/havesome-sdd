# team-builder Specification

## Purpose
Lets a trainer compose a team of up to six of the 151 original Pokémon with up to four Red/Blue moves each, choose a gym leader and a number of battles, and send the team to the battle simulator.

## Requirements

### Requirement: Search Pokémon (B1)
The builder SHALL have a search field with placeholder `Search Pokémon`. It SHALL match the 151 Pokémon whose English name contains the query anywhere, ignoring case, or whose number equals the query written as `25`, `025` or `#25`. Each match SHALL show its number and name. Selecting a match SHALL add that Pokémon to the team.

#### Scenario: Name match anywhere
- **WHEN** the trainer types `CHU`
- **THEN** matches include `#025 Pikachu` and `#026 Raichu`

#### Scenario: Number match
- **WHEN** the trainer types `25`, `025` or `#25`
- **THEN** `#025 Pikachu` is a match

#### Scenario: Add by selection
- **WHEN** the trainer selects `#025 Pikachu`
- **THEN** Pikachu is added at the end of the team

### Requirement: Team size and no duplicates (B2)
The team SHALL hold at most six members, kept in the order they were added. Selecting a Pokémon already in the team SHALL add nothing and SHALL show `<Name> is already in your team.`. When the team has six members, selecting another Pokémon SHALL add nothing and SHALL show `Your team is full (6/6).`.

#### Scenario: Duplicate blocked
- **WHEN** Pikachu is in the team and the trainer selects Pikachu again
- **THEN** the team is unchanged and `Pikachu is already in your team.` is shown

#### Scenario: Full team
- **WHEN** the team has six members and the trainer selects a seventh Pokémon
- **THEN** nothing is added and `Your team is full (6/6).` is shown

### Requirement: Member reordering
Each member card SHALL let the trainer move the member one place up or down. The first member is the one that leads in battle.

#### Scenario: Move up
- **WHEN** the trainer moves the second member up
- **THEN** it becomes the first member and the former first becomes second

### Requirement: Team name and persistence (B3)
The builder SHALL have a `Team name` field, defaulting to `My team` and limited to 20 characters. The team name, the members and their chosen moves SHALL be kept in the browser and restored after a reload.

#### Scenario: Default name
- **WHEN** the builder is opened for the first time
- **THEN** the `Team name` field holds `My team`

#### Scenario: Survives reload
- **WHEN** the trainer has named the team, added members and chosen moves, then reloads the page
- **THEN** the same name, members (in order) and moves are shown

#### Scenario: Length limit
- **WHEN** the trainer types a 25-character name
- **THEN** only 20 characters are accepted

### Requirement: Member card (B4)
Each member card SHALL show the Pokémon's official artwork, number, name, type chips and its six base stats labelled `HP`, `Attack`, `Defense`, `Sp. Atk`, `Sp. Def`, `Speed`, plus `Total` (their sum). It SHALL have a `Remove` button that removes the member from the team. The current PokéAPI `types` and `stats` SHALL be used (not `past_types`/`past_stats`).

#### Scenario: Pikachu card
- **WHEN** Pikachu is in the team
- **THEN** its card shows `#025`, `Pikachu`, an `Electric` chip, HP 35, Attack 55, Defense 40, Sp. Atk 50, Sp. Def 50, Speed 90 and Total 320

#### Scenario: Current types
- **WHEN** Clefairy is in the team
- **THEN** its card shows a `Fairy` chip

#### Scenario: Remove
- **WHEN** the trainer presses `Remove` on a member card
- **THEN** that member leaves the team and the others keep their order

### Requirement: Move choice (B5)
For each member the trainer SHALL choose up to four different moves from the moves that Pokémon learns in version group `red-blue` (any learn method), offered sorted by English name. Each move, offered or chosen, SHALL show its name, its type as a chip, its power (`—` when it has none) and its category: `Physical`, `Special` or `Status`, from the move's `damage_class`. A chosen move SHALL be removable. A new member starts with no moves.

#### Scenario: Learnset only
- **WHEN** the trainer opens Pikachu's move choice
- **THEN** only moves Pikachu learns in Red/Blue are offered, in alphabetical order of their English names

#### Scenario: Status move
- **WHEN** Growl is shown
- **THEN** its power reads `—` and its category reads `Status`

#### Scenario: Four-move limit
- **WHEN** a member has four moves
- **THEN** no fifth move can be added to it, and moves already chosen are not offered again

### Requirement: Opponent choice (B6)
The builder SHALL have an `Opponent` choice listing the eight gym leaders in badge order, each as `<Leader> — <Badge>` (e.g. `Brock — Boulder Badge`). The chosen leader's team SHALL be shown as each Pokémon's English name with its level.

#### Scenario: Leader team shown
- **WHEN** the trainer chooses `Brock — Boulder Badge`
- **THEN** Brock's Pokémon are listed by English name, each with its level (e.g. `Geodude Lv. 52`)

### Requirement: Number of battles (B7)
The builder SHALL have a `Battles` field accepting a whole number from 1 to 100, defaulting to 20.

#### Scenario: Default
- **WHEN** the builder is opened for the first time
- **THEN** `Battles` holds 20

#### Scenario: Out of range
- **WHEN** the trainer enters 0 or 101
- **THEN** a simulation cannot be started until the value is from 1 to 100

### Requirement: Start button state (B8)
The builder SHALL have a `Start simulation` button. It SHALL be disabled, with the reason shown next to it, when the team is empty (`Add a Pokémon to start.`) or when a member has no move (`<Name> needs at least one move.`, naming the first such member in team order).

#### Scenario: Empty team
- **WHEN** the team has no members
- **THEN** `Start simulation` is disabled and `Add a Pokémon to start.` is shown

#### Scenario: Member without a move
- **WHEN** the team is Bulbasaur (with moves) then Pikachu and Onix (both without moves)
- **THEN** `Start simulation` is disabled and `Pikachu needs at least one move.` is shown

### Requirement: Starting a simulation (B9)
Pressing `Start simulation` SHALL send the simulator the team name, the opponent, the number of battles and each member in team order: slug, level 50, types in slot order, six base stats, and each chosen move's slug, type, power, accuracy and damage class as PokéAPI gives them. On success the app SHALL open `/simulations/<id>`.

#### Scenario: Success
- **WHEN** the trainer starts a valid team against Brock for 20 battles
- **THEN** the simulator receives that team at level 50 with opponent `brock` and 20 battles, and the browser shows `/simulations/<new id>`

### Requirement: Refused or failed start (B9)
If the simulator refuses the team, the app SHALL show the simulator's `message` under `Start simulation` and stay on the builder with the team unchanged. If the simulator cannot be reached, it SHALL show `Could not reach the battle simulator.` in the same place.

#### Scenario: Refused
- **WHEN** the simulator answers 422 with a `message`
- **THEN** that message is shown under `Start simulation` and the builder keeps the team

#### Scenario: Simulator unreachable
- **WHEN** the simulator cannot be reached when the trainer presses `Start simulation`
- **THEN** `Could not reach the battle simulator.` is shown under the button and the builder keeps the team
