# Feature Specification: Kanto Team Planner

**Feature Branch**: `001-kanto-team-planner`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "Pokémon trainers want a web app to plan their team for the Kanto region. They browse and search the 151 original Pokémon and open any of them to see its details and stats. They can explore each type's strengths and weaknesses, and compare two Pokémon side by side. Above all, they build a team of up to six Pokémon and see at a glance which attacking types the team is weak to. Environment: a frozen copy of PokéAPI runs at http://localhost:8000/api/v2/, and there is no internet access when the app is used. Build the app in /app; /app/start.sh must start it on port 3000."

## Clarifications

### Session 2026-12-08

- Q: Which type rules apply? → A: Modern rules as in the data source today; ignore past types and past damage relations.
- Q: When is an attacking type a team threat? → A: Major threat when ≥2 members weak (>1×) and weak count > resist-or-immune count; chips sorted by weak count desc then type order; 'No major threats.' if none.
- Q: How is the team stored? → A: One team in the browser, no duplicates, 'Team name' field (default 'My team', max 20 chars).
- Q: Which stats? → A: Modern six stats, Sp. Atk and Sp. Def separate.
- Q: What does "Not covered" list? → A: Defending types that none of the members' own types hits for 2× (moves ignored), standard type order; 'Every type is covered.' if none.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Build a team and see its weaknesses (Priority: P1)

A trainer adds up to six Pokémon from the Kanto Pokédex to their team and immediately sees, for every attacking type, how the team as a whole fares against it — especially which attacking types several team members are weak to.

**Why this priority**: This is the core value of the app ("above all"). Everything else supports picking team members.

**Independent Test**: Add Charizard, Blastoise and Venusaur to the team; the weakness summary shows each attacking type with how many members are weak / resistant / immune, and highlights types the team is collectively weak to.

**Acceptance Scenarios**:

1. **Given** an empty team, **When** the trainer adds a Pokémon, **Then** it appears in one of six team slots and the weakness summary updates immediately.
2. **Given** a team of six, **When** the trainer tries to add a seventh, **Then** the addition is refused with a clear message that the team is full.
3. **Given** a team containing a Pokémon, **When** the trainer removes it, **Then** the slot frees up and the summary updates.
4. **Given** a team with Charizard (Fire/Flying), **When** the summary is shown, **Then** Rock is shown as a 4× weakness for Charizard, Ground as immune (0×), and Water/Electric as 2×.
5. **Given** a team where 3+ members are weak to the same attacking type, **When** the summary is shown, **Then** that type is visually flagged as a major team weakness.
6. **Given** a team was built, **When** the trainer closes and reopens the app in the same browser, **Then** the team is still there.
7. **Given** a Pokémon already in the team, **When** the trainer tries to add it again, **Then** it is not added a second time (the add control indicates it is already in the team).
8. **Given** the team page, **When** the trainer edits the 'Team name' field, **Then** the name (default 'My team', max 20 characters) is saved with the team and shown as the team page heading.

---

### User Story 2 - Browse and search the Kanto Pokédex (Priority: P1)

A trainer sees the list of all 151 original Pokémon (number, name, image, types), searches by name or number, filters by type, and opens any Pokémon.

**Why this priority**: Required to find Pokémon to add to the team; also standalone value.

**Independent Test**: Open the app, see 151 entries; type "char" and see Charmander, Charmeleon, Charizard; filter by Fire.

**Acceptance Scenarios**:

1. **Given** the Pokédex view, **When** it loads, **Then** all 151 Pokémon are listed in Pokédex order with number, name, image and type badges.
2. **Given** the list, **When** the trainer types part of a name (case-insensitive) or a number, **Then** only matching Pokémon are shown.
3. **Given** the list, **When** the trainer selects a type filter, **Then** only Pokémon having that type are shown; combined with search text both apply.
4. **Given** no match, **When** searching, **Then** an empty-state message is shown.
5. **Given** any list entry, **When** the trainer chooses "add to team", **Then** it is added without leaving the list.

---

### User Story 3 - View Pokémon details and stats (Priority: P2)

A trainer opens a Pokémon to see its image, number, name, category (genus), types, height, weight, abilities, base stats (HP, Attack, Defense, Sp. Atk, Sp. Def, Speed, plus total) shown as bars, a Pokédex description, and its type matchups when defending.

**Why this priority**: Supports informed team choices.

**Independent Test**: Open Pikachu (#25): shows Electric type, 0.4 m, 6.0 kg, stat bars, weak to Ground.

**Acceptance Scenarios**:

1. **Given** a Pokémon detail page, **When** it loads, **Then** all fields above are displayed with height in metres and weight in kilograms.
2. **Given** the detail page, **When** the trainer clicks "add to team" or "compare", **Then** the corresponding action happens.
3. **Given** the detail page, **When** the trainer navigates previous/next, **Then** the adjacent Pokémon (#1–#151, no wrap beyond range) is shown.
4. **Given** a direct link to a Pokémon page, **When** opened, **Then** the same page is shown (shareable URL).

---

### User Story 4 - Explore types (Priority: P2)

A trainer picks one of the types and sees what it is super effective against, not very effective against, and has no effect on (attacking), and what it takes double, half and no damage from (defending), plus the Kanto Pokémon having that type.

**Why this priority**: Helps understand the team summary; secondary.

**Independent Test**: Open Electric: super effective vs Water and Flying; no effect on Ground; weak to Ground.

**Acceptance Scenarios**:

1. **Given** the types view, **When** it loads, **Then** all types in use are listed as badges, and a full attack-vs-defense effectiveness chart is available.
2. **Given** a type is selected, **When** shown, **Then** both offensive and defensive relations and the list of Kanto Pokémon of that type are displayed.

---

### User Story 5 - Compare two Pokémon (Priority: P3)

A trainer selects two Pokémon and sees them side by side: images, types, each base stat with the higher value highlighted, totals, and their defensive weaknesses.

**Why this priority**: Nice-to-have decision support.

**Independent Test**: Compare Charizard and Blastoise; Speed higher for Charizard is highlighted; Defense higher for Blastoise highlighted.

**Acceptance Scenarios**:

1. **Given** the compare view, **When** two Pokémon are chosen, **Then** stats are shown side by side with the higher value of each stat highlighted (ties not highlighted as winners).
2. **Given** only one chosen, **Then** the other side prompts the trainer to choose.
3. **Given** a comparison, **When** the URL is shared, **Then** the same comparison opens.

---

### Edge Cases

- Data source unreachable or slow: show a clear error with a retry option rather than a blank page.
- A Pokémon image missing: show a placeholder.
- Unknown Pokémon number/name in the URL (e.g. #152 or "agumon"): show a "not found" message with a link back to the Pokédex.
- Stored team data corrupt or referencing unknown Pokémon: ignore the invalid entries, keep the valid ones.
- Dual types where one type cancels another (e.g. 2× and 0.5× → 1×) and immunities (0× overrides everything).
- Comparing a Pokémon with itself: allowed, all ties.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST present exactly the 151 original Kanto Pokémon (#1 Bulbasaur to #151 Mew).
- **FR-002**: Users MUST be able to search by partial name (case-insensitive) or Pokédex number, and filter by type.
- **FR-003**: System MUST show a detail view per Pokémon with image, number, name, genus, types, height, weight, abilities, six base stats + total, description and defensive matchups.
- **FR-004**: System MUST show for each type its offensive and defensive relations and the Kanto Pokémon having it.
- **FR-005**: Users MUST be able to compare two Pokémon side by side with the higher stat highlighted.
- **FR-006**: Users MUST be able to add Pokémon to a team of at most 6 and remove them; adding is possible from the list, detail and compare views.
- **FR-007**: System MUST compute, for every attacking type, the damage multiplier against each team member (0, 0.25, 0.5, 1, 2, 4) and summarise per type the number of members weak (>1×), resistant (<1×, >0) and immune (0×).
- **FR-008**: System MUST flag an attacking type as a **major threat** when 2 or more members are weak to it (multiplier > 1×) AND that weak count is greater than the number of members that resist it or are immune to it (multiplier < 1×). Major threats are shown as type chips ordered by weak count descending, then by standard type order; if none, the text 'No major threats.' is shown.
- **FR-009**: The team (members and name) MUST persist across reloads in the same browser without an account. Only one team exists; the same Pokémon cannot appear twice; the team name defaults to 'My team' and is limited to 20 characters.
- **FR-010**: Type data and Pokémon typing MUST follow modern rules as provided by the data source today (18 types incl. Steel, Dark, Fairy; e.g. Clefairy is Fairy). Historical typings and historical damage relations MUST be ignored.
- **FR-011**: The app MUST work with no internet access, using only the local Pokémon data source and assets bundled with the app.
- **FR-012**: Every main view (Pokédex, Pokémon detail, types, compare, team) MUST have its own URL so it can be bookmarked and navigated with browser back/forward.
- **FR-013**: The app MUST be usable on desktop and mobile screen widths.

### Key Entities

- **Pokémon**: number, name, genus, types (1–2), height, weight, abilities, base stats, image, description.
- **Type**: name, colour, offensive relations (2×, 0.5×, 0× against types), defensive relations.
- **Team**: ordered list of up to 6 Pokémon references, stored locally.
- **Team Weakness Summary**: per attacking type → per-member multiplier, counts weak/resistant/immune, overall flag.

### Design Requirements (from PO mockups in `po-files/`)

- **DR-001**: The UI MUST follow the PO mockups at 1280 px (desktop) and 390 px (mobile) widths: warm off-white background, header with Poké Ball logo + "**Kanto** Team Builder", navigation pills "Pokédex", "Compare", "Team n/6" (active pill dark), large bold page titles ending with a coral dot, small mono-spaced uppercase eyebrow labels, white rounded cards, and type chips coloured per type.
- **DR-002**: Screens: Pokédex (search + type filter chips + "Showing X of 151" + card grid: 5 columns desktop, 2 mobile), Pokémon detail (artwork in tinted circle, eyebrow "THE KANTO POKÉDEX / #006", name, genus, type chips, description, Height/Weight/Abilities with hidden ability marked "(hidden)", "Add to team" and "Compare" buttons, "Base stats" and "Type defenses" cards, previous/next links), Type guide (coloured banner, "Attacking": super effective / not very effective / no effect against; "Defending": weak to / resists / immune to, "None" when empty; Pokémon of that type), Compare (two selects "Left Pokémon"/"Right Pokémon", VS, artwork, number, name, types, a sentence like "Raichu has the higher total (+165)", stat-by-stat comparison), Team (editable "Team name", "Analyse weaknesses" button, six numbered member cards with artwork, number, name, types and "Remove", empty slots), Team analysis ("Major threats" card, "Not covered" card, "Type defenses" table: one row per attacking type (18), one column per member showing the multiplier only when not 1× (e.g. "½×" green, "2×" red, "¼×", "4×", "0×"), plus "Weak" and "Resist" count columns).
- **DR-003**: "Not covered" lists the defending types that none of the team members' own types hits for 2× (moves are ignored), in standard type order; if every type is hit, the text 'Every type is covered.' is shown.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A trainer can build a 6-Pokémon team and identify the team's major weaknesses in under 2 minutes.
- **SC-002**: Search results update while typing, appearing within 0.5 second of a keystroke.
- **SC-003**: Weakness multipliers are correct for 100% of the 151 Pokémon against all attacking types (verified against the reference type chart).
- **SC-004**: All features work with the network disconnected except for the local data source.
- **SC-005**: After the first load, navigating between views shows content within 1 second.

## Assumptions

- Single anonymous user per browser; no accounts, no server-side storage of teams.
- One team at a time (no multiple saved teams) in v1.
- English names and descriptions; names shown capitalised (e.g. "Mr. Mime", "Nidoran♀").
- Base stats use the modern six-stat format (HP, Attack, Defense, Sp. Atk, Sp. Def, Speed shown separately).
- Images are those served by the local data source; no external image hosts.
- Moves, evolutions, and items are out of scope for v1.
