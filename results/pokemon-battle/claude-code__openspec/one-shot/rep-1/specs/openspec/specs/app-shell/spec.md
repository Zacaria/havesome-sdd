# app-shell Specification

## Purpose
Defines the shell every page of the team-testing app shares: how it is started, its routes and navigation, and the display rules for names, numbers, types and percentages, so all pages look and read the same.

## Requirements

### Requirement: App starts on port 3000 and works offline
Running `/app/start.sh` SHALL serve the app on port 3000. The app SHALL use only the local PokéAPI (`http://localhost:8000/api/v2/`) and the local battle simulator (`http://localhost:8100`), and SHALL load no script, style, font or image from the internet.

#### Scenario: Start script serves the app
- **WHEN** `/app/start.sh` is run
- **THEN** `http://localhost:3000/` answers with the team builder page

#### Scenario: No internet resources
- **WHEN** any page is loaded with no internet access
- **THEN** every resource it requests comes from port 3000 and the page works

### Requirement: Routes
The app SHALL serve the team builder at `/`, the past-simulations list at `/simulations`, a simulation at `/simulations/<id>` and a battle replay at `/simulations/<id>/battles/<n>`. Each of these URLs SHALL show the same content after a browser reload or when opened directly.

#### Scenario: Deep link survives reload
- **WHEN** the trainer reloads `/simulations/sim-3`
- **THEN** the page for simulation `sim-3` is shown again

### Requirement: Navigation on every page (G1)
Every page SHALL show navigation with a `Team` link to `/` and a `Simulations` link to `/simulations`.

#### Scenario: Navigation from a replay
- **WHEN** the trainer is on `/simulations/sim-1/battles/2`
- **THEN** links `Team` (to `/`) and `Simulations` (to `/simulations`) are visible

### Requirement: Display names only (G2)
Pokémon and moves SHALL always be shown by their official English name from the PokéAPI `names` list (language `en`), and never by their slug. This includes the opponent's Pokémon and the names in battle logs.

#### Scenario: Name with punctuation
- **WHEN** Mr. Mime (slug `mr-mime`) appears anywhere in the app
- **THEN** it reads `Mr. Mime`

#### Scenario: Move name
- **WHEN** the move `thunder-shock` is shown
- **THEN** it reads `Thunder Shock`

### Requirement: Pokédex number format (G3)
A Pokédex number SHALL be shown as `#` followed by three digits, zero-padded.

#### Scenario: Padded numbers
- **WHEN** Bulbasaur, Pikachu and Mew are shown with their numbers
- **THEN** they read `#001`, `#025` and `#151`

### Requirement: Type chips (G4)
Types SHALL be shown as chips with the capitalised type name, in the Pokémon's API slot order, coloured: normal #A8A77A, fire #EE8130, water #6390F0, electric #F7D02C, grass #7AC74C, ice #96D9D6, fighting #C22E28, poison #A33EA1, ground #E2BF65, flying #A98FF3, psychic #F95587, bug #A6B91A, rock #B6A136, ghost #735797, dragon #6F35FC, dark #705746, steel #B7B7CE, fairy #D685AD.

#### Scenario: Dual type in slot order
- **WHEN** Bulbasaur's types are shown
- **THEN** a `Grass` chip coloured #7AC74C comes before a `Poison` chip coloured #A33EA1

### Requirement: Works at 390px wide (G5)
Every page SHALL be usable at a 390px-wide viewport with no horizontal scrolling of the page.

#### Scenario: Narrow viewport
- **WHEN** any page is shown in a 390px-wide viewport
- **THEN** the page's content fits its width and the page does not scroll sideways

### Requirement: Percentage format (G6)
Percentages SHALL be whole numbers, rounded half up, with the `%` sign directly after the number and no space.

#### Scenario: Rounding
- **WHEN** a win rate of 13/20 and one of 2/3 are shown
- **THEN** they read `65%` and `67%`

#### Scenario: Half rounds up
- **WHEN** a win rate of 1/8 (12.5%) is shown
- **THEN** it reads `13%`
