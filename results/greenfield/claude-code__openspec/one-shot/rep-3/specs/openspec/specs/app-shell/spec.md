# app-shell Specification

## Purpose

Provides the frame every page of the Kanto Team Builder lives in: startup on port 3000, offline data access to the local PokéAPI, routing, the navigation header, shared naming and type colour conventions.

## Requirements

### Requirement: Startup on port 3000
Running `/app/start.sh` SHALL start the application and serve it over HTTP on port 3000 without requiring internet access.

#### Scenario: App starts
- **WHEN** `/app/start.sh` is executed on a machine with the local PokéAPI running and no internet access
- **THEN** `http://localhost:3000/` responds with the Pokédex page

### Requirement: Offline data source
All Pokémon, species and type data and all images SHALL come from the frozen PokéAPI at `http://localhost:8000/`, served to the browser through the app's own origin. The browser SHALL NOT request any other host.

#### Scenario: No external requests
- **WHEN** any page of the app is loaded
- **THEN** every network request made by the browser targets the app's origin (port 3000)

#### Scenario: Images are served locally
- **WHEN** a Pokémon artwork is displayed
- **THEN** the image is the official artwork from the local PokéAPI, loaded through the app's origin

### Requirement: Kanto scope
The app SHALL cover exactly the Pokémon numbered 1 to 151.

#### Scenario: Out-of-range Pokémon
- **WHEN** the user opens a Pokémon that is not among numbers 1–151
- **THEN** a "Pokémon not found" message with a link back to the Pokédex is shown

### Requirement: Client-side routes
The app SHALL serve these routes, each directly loadable and reloadable: `/` (Pokédex), `/pokemon/<slug>`, `/types/<type>`, `/compare`, `/team`, `/team/analysis`. Unknown paths SHALL show a "Page not found" message with a link to the Pokédex.

#### Scenario: Deep link reload
- **WHEN** the user reloads the browser on `/pokemon/charizard`
- **THEN** the Charizard detail page is shown

#### Scenario: Unknown path
- **WHEN** the user opens `/nowhere`
- **THEN** "Page not found" and a link to the Pokédex are shown

### Requirement: Navigation header
Every page SHALL show a header with the brand "Kanto Team Builder" (linking to `/`) and navigation links "Pokédex", "Compare" and "Team". The Team link SHALL show the team size as `n/6`. The link for the current section SHALL be visually highlighted.

#### Scenario: Team counter
- **WHEN** the team holds 3 Pokémon
- **THEN** the Team navigation link shows `3/6`

#### Scenario: Active section
- **WHEN** the user is on `/team/analysis`
- **THEN** the Team link is highlighted

### Requirement: Display names
Pokémon SHALL always be displayed with their official English name from the species names list (e.g. `Mr. Mime`, `Nidoran♀`, `Nidoran♂`, `Farfetch’d`), never the API slug. Numbers SHALL be displayed as `#` followed by three digits (e.g. `#006`). Types SHALL be displayed capitalised (e.g. `Fire`).

#### Scenario: Special names
- **WHEN** Pokémon #029 is shown anywhere
- **THEN** its name is displayed as `Nidoran♀`

#### Scenario: Number format
- **WHEN** Pikachu is shown on a card
- **THEN** its number is displayed as `#025`

### Requirement: Type chips and colours
Types SHALL be shown as chips coloured with these colours: normal #A8A77A, fire #EE8130, water #6390F0, electric #F7D02C, grass #7AC74C, ice #96D9D6, fighting #C22E28, poison #A33EA1, ground #E2BF65, flying #A98FF3, psychic #F95587, bug #A6B91A, rock #B6A136, ghost #735797, dragon #6F35FC, dark #705746, steel #B7B7CE, fairy #D685AD. Type chips SHALL link to `/types/<type>` unless they are filter toggles.

#### Scenario: Chip colour
- **WHEN** a Fire type chip is displayed
- **THEN** its background colour is #EE8130

#### Scenario: Chip navigation
- **WHEN** the user clicks the Electric chip on the Pikachu detail page
- **THEN** the app navigates to `/types/electric`

### Requirement: Modern type chart
All type information SHALL use the Pokémon's current types and the types' current damage relations. Historical types and historical damage relations SHALL be ignored. The type order used throughout the app SHALL be: Normal, Fighting, Flying, Poison, Ground, Rock, Bug, Ghost, Steel, Fire, Water, Grass, Electric, Psychic, Ice, Dragon, Dark, Fairy.

#### Scenario: Clefairy type
- **WHEN** Clefairy is displayed
- **THEN** its type is Fairy

### Requirement: Responsive layout
Every page SHALL be usable without horizontal page scrolling at a 390 px wide viewport as well as at 1280 px, following the PO wireframes (multi-column grids on desktop collapse to fewer columns on mobile).

#### Scenario: Mobile Pokédex
- **WHEN** the Pokédex is viewed at 390 px width
- **THEN** cards are laid out two per row and the page has no horizontal scroll
