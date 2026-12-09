# app-shell Specification

## Purpose

Hosts the Kanto Team Builder web app, its routes and shared chrome (header, navigation, type chips), and guarantees it works offline against the local PokéAPI copy on any screen down to 390px wide.

## Requirements

### Requirement: App starts on port 3000
Running `/app/start.sh` SHALL start the app, serving it over HTTP on port 3000 with no build step and no internet access.

#### Scenario: Start script serves the app
- **WHEN** `/app/start.sh` is run on a machine with no internet access
- **THEN** `http://localhost:3000/` responds with the Pokédex page

### Requirement: Routes
The app SHALL serve these routes: `/` (Pokédex), `/pokemon/<slug>` (detail), `/types/<type>` (type guide), `/compare`, `/team`, `/team/analysis`. Loading any of these URLs directly (e.g. after a reload or from a bookmark) SHALL render that page.

#### Scenario: Direct load of a deep link
- **WHEN** the user opens `http://localhost:3000/pokemon/charizard` directly
- **THEN** the Charizard detail page is shown

#### Scenario: Unknown Pokémon or type
- **WHEN** the user opens `/pokemon/mewtwo-x` or `/types/shadow`, or a Pokémon outside numbers 1–151
- **THEN** the page shows a "not found" message with a link back to the Pokédex

### Requirement: Slugs and display names
A Pokémon's slug SHALL be its PokéAPI `name` (e.g. `mr-mime`, `nidoran-f`). Its display name SHALL be the English species name (e.g. "Mr. Mime", "Nidoran♀"). A type's slug SHALL be its lowercase PokéAPI name (e.g. `electric`); its display name SHALL be capitalised ("Electric"). Numbers SHALL be shown as `#` plus three digits (e.g. `#006`).

#### Scenario: Display name differs from slug
- **WHEN** the user views Pokémon number 122
- **THEN** its name is shown as "Mr. Mime" and its URL is `/pokemon/mr-mime`

### Requirement: Local data only
All Pokémon, species and type data, and all images, SHALL come from the local PokéAPI at `http://localhost:8000/api/v2/` (and its `/media/` files). The app SHALL NOT request any internet resource (fonts, scripts, images, CDNs). Types SHALL use the current `types` and `damage_relations` fields; `past_types` and `past_damage_relations` SHALL be ignored.

#### Scenario: Current typing used
- **WHEN** the user views Clefairy
- **THEN** its type is shown as Fairy (not Normal)

#### Scenario: No external requests
- **WHEN** any page is loaded
- **THEN** no request is made to a host other than the app and the local PokéAPI

### Requirement: Header navigation
Every page SHALL show a header with the "Kanto Team Builder" brand (linking to `/`) and navigation links Pokédex (`/`), Compare (`/compare`) and Team (`/team`). The Team link SHALL show the team counter `<n>/6`. The link for the current section SHALL be highlighted: Pokédex for `/`, `/pokemon/*` and `/types/*`; Compare for `/compare`; Team for `/team` and `/team/analysis`.

#### Scenario: Counter reflects the team
- **WHEN** the team has 4 members
- **THEN** the header Team link shows "4/6" on every page

#### Scenario: Counter updates immediately
- **WHEN** the user adds a Pokémon to the team
- **THEN** the header counter increases without a page reload

### Requirement: Type chips link to type pages
Every type chip shown anywhere in the app (cards, detail, compare, team, analysis, type page relations) SHALL be coloured with that type's colour and SHALL link to `/types/<type>`, except the Pokédex filter chips, which toggle the filter.

#### Scenario: Clicking a chip
- **WHEN** the user clicks the "Flying" chip on Charizard's detail page
- **THEN** the app navigates to `/types/flying`

### Requirement: Mobile layout
Every page SHALL work at a viewport 390px wide with no horizontal scrolling of the page. Wide content (e.g. the analysis table) MAY scroll inside its own container.

#### Scenario: Narrow viewport
- **WHEN** any route is viewed at 390px wide
- **THEN** the page's scroll width does not exceed the viewport width
