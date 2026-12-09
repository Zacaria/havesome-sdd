# Kanto Team Builder — implementation plan

## Context
Pokémon trainers need an offline web app for planning a Kanto team. They browse and search the 151 Pokémon, view details, explore type matchups, compare two Pokémon, and, most importantly, build a team of up to 6 and see which attacking types it is weak to. Data comes from a frozen PokéAPI at `http://localhost:8000/api/v2/`. It provides 151 Pokémon, 151 species and 18 types; sprites and official artwork are under `/media/...`. There is no internet access. `/app` is empty apart from `po-files/`, which holds the mockups at 1280 and 390 widths. `/app/start.sh` must serve the app on port 3000. Node 22 is available. npm packages cannot be downloaded, so the app uses **zero dependencies**.

## PO rules (binding)
- **Types:** use the current 18 types and `damage_relations`. Ignore `past_types` and `past_damage_relations`, and ignore abilities. Every type list uses this order: normal, fighting, flying, poison, ground, rock, bug, ghost, steel, fire, water, grass, electric, psychic, ice, dragon, dark, fairy. Type colours come from the PO list.
- **Routes:** `/`, `/pokemon/<slug>`, `/types/<type>`, `/compare?left=<slug>&right=<slug>`, `/team`, `/team/analysis`.
- **Pokédex page:** search by name or number, combined with a type filter. The filter allows up to 2 types, and a Pokémon must have every selected type. A "Showing X of 151" count is shown. Results stay sorted by dex number.
- **Detail page contents:**
  - Number, name as the h1, genus, type chips and official artwork.
  - Description: the last English flavor text, with `\n` and `\f` collapsed to single spaces.
  - Height in m and weight in kg, one decimal each (API values ÷ 10).
  - Abilities in API order, with "(hidden)" after the hidden one.
  - Stat rows: HP, Attack, Defense, Sp. Atk, Sp. Def, Speed, each with a value and a bar scaled to 255, then a Total row.
  - "Type defenses" grouped 4×/2×/½×/¼×/0×. Empty groups and 1× are hidden.
  - Previous/next links (none before #001 or after #151), plus "Add to team" and "Compare" buttons.
- **Team:**
  - Stored in localStorage as `{name, ids}` and kept across reloads. Default name is "My team".
  - At most 6 members, no duplicates, kept in the order added.
  - A read-only "Share link" field holds `<origin>/team?ids=6,130,25`.
  - Opening `/team?ids=…` replaces the current team. Invalid or unknown ids are ignored, repeats are kept once, and only the first 6 are used. The page then rewrites the URL to `/team`.
- **Team analysis:**
  - A table with 18 rows (attacking types). Each member has a column showing its multiplier, left blank at 1×. Then come a Weak column (count of members taking more than 1×) and a Resist column (count taking less than 1×, immunities included).
  - **Major threats:** types where Weak ≥ 2 and Weak > Resist. They are sorted by Weak (descending), then by type order. If there are none, show "No major threats."
  - **Not covered:** defending types that no member's own types hit for 2×. If every type is hit, show "Every type is covered."
  - **Empty team:** show "Add Pokémon to your team to see its weaknesses." with a link to the Pokédex.

## Architecture
```
/app
  start.sh              # cd "$(dirname "$0")" && exec node server/server.js (PORT default 3000)
  server/server.js      # node:http, no deps
  server/data.js        # builds the dataset from PokéAPI at startup
  public/index.html     # SPA shell
  public/styles.css
  public/js/app.js      # router + views
  public/js/logic.js    # pure functions (type math, search, team rules) — shared by tests
  test/logic.test.js    # node --test
```
**Server**
- At startup it fetches `/pokemon/?limit=151`, then each Pokémon, each species and the 18 types, with concurrency of about 10. It builds one compact JSON dataset:
  - Pokémon: id, slug, display name, types, stats, height, weight, abilities, genus, flavor text and image URLs.
  - Types: id, name and damage relations.
- The dataset is cached in memory and written to `server/cache/dataset.json`, so a restart still works if the API is slow.
- Display names come from the English entry in species `names` (e.g. Nidoran♀, Mr. Mime, Farfetch’d). Ability names come from the slug in title case ("solar-power" → "Solar Power"), which avoids 100+ extra requests.
- Endpoints:
  - `GET /data.json` returns the dataset.
  - `GET /media/*` proxies to `localhost:8000/media/*` (with caching), so images are same-origin and work offline.
  - Static files are served from `public/`.
  - Any other GET returns the SPA shell (history fallback).
  - If the API is unreachable at boot, the server retries with backoff while still serving the shell. The client shows a loading state, then an error.

**Client (vanilla ES modules, History API router)**
- Navigation intercepts `<a>` clicks and handles `popstate`. On load it fetches `/data.json` once.
- Header: logo "Kanto Team Builder" and nav pills Pokédex / Compare / Team with an `n/6` badge. The active pill is filled black.
- Views:
  1. **Pokédex `/`**
     - Eyebrow, big "Pokédex." heading and subtitle.
     - Search input ("Search by name or number"). It matches the name substring case-insensitively, and digits match the dex number: "25", "025" and "#25" all find Pikachu, and partial numbers match too.
     - 18 type filter pills (`aria-pressed`). Selecting a third type replaces the oldest selection.
     - Search and filter state is kept in the query string (`?q=&types=`).
     - Grid of cards: number, artwork, name and type chips, each linking to the detail page. Cards also get a quick add-to-team control.
     - Empty state: "No Pokémon match your search."
  2. **Detail `/pokemon/<slug>`**
     - Follows the PO rules and `detail-1280.png`: artwork in a tinted circle on the left, info on the right, then two cards (Base stats and Type defenses).
     - Type chips link to `/types/<type>`.
     - Numeric slugs also resolve (they redirect to the name slug). An unknown slug shows a "Pokémon not found" page.
     - "Add to team" turns into "In team ✓ / Remove" when the Pokémon is already in the team. It is disabled with "Team is full" when the team has 6 members.
     - "Compare" goes to `/compare?left=<slug>`.
  3. **Type `/types/<type>`**
     - Coloured banner showing "The type guide / NN" and the type name.
     - Attacking card: Super effective against / Not very effective against / No effect against.
     - Defending card: Weak to / Resists / Immune to.
     - Empty lists show "None".
     - Below: the Kanto Pokémon with this type, as a card grid.
     - Includes an index of all types (a chip row) for navigation.
  4. **Compare `/compare`**
     - Two `<select>` controls (Left Pokémon / Right Pokémon) listing all 151 as "#025 Pikachu". The URL query updates on change.
     - Each side shows a card with artwork, number, name and types.
     - Summary line, e.g. "Raichu has the higher total (+165)", or "Both have the same total".
     - Stat rows are compared side by side and the higher value is highlighted.
     - A "Swap" button switches the two sides.
     - If a side is not selected, show a prompt.
  5. **Team `/team`**
     - Team name input, saved on input.
     - "Analyse weaknesses" button linking to `/team/analysis`.
     - Up to 6 member cards ("01 / Team member", artwork, number, name, types, Remove). Empty slots show "Empty slot" with an add link.
     - Share link field with a Copy button.
     - An add-member picker (search select) so the team can be built without leaving the page.
     - "Clear team" action.
  6. **Analysis `/team/analysis`**
     - "Major threats" and "Not covered" cards, then the "Type defenses" table.
     - Multiplier cells are coloured: red for >1 and green for <1, labelled 4×, 2×, ½×, ¼×, 0×.
     - The table scrolls horizontally on mobile.
- **Styling:** warm off-white background (#F4EFE8-ish), white rounded cards, heavy tight-tracked display headings, monospace eyebrows and numbers, black pill buttons. Only system font stacks (no web fonts, since there is no internet). Type chips use the PO colours, with dark or light text chosen for contrast. Responsive layouts follow the 390 mockups: 2-column grid, stacked cards, wrapped nav.
- **Accessibility:** semantic headings and labels, visible focus, `alt` text on images, and `aria-live` on the result count.
- Every page shows the "NN / 06" team counter seen in the mockups.

**logic.js core**
- `multiplier(attType, defTypes)` is the product over the defender's types, based on the attacking type's `double_damage_to` / `half_damage_to` / `no_damage_to`.
- `defenses(pokemon)` groups the types by multiplier.
- `analysis(team)` returns rows, threats and notCovered.
- `parseShareIds(str)` and `filterPokemon(list, q, types)`.

## Verification
1. `node --test test/` covers the logic:
   - Charizard takes 4× from rock and 0× from ground.
   - Gyarados takes 4× from electric.
   - Fire resists fairy.
   - Share-id parsing: `ids=6,abc,6,999,130,25,1,2,3,4` → `[6,130,25,1,2,3]`.
   - The Major threats and Not covered rules.
2. `/app/start.sh`, then curl `/`, `/pokemon/charizard`, `/team/analysis` (each returns the shell), `/data.json` (151 entries, 18 types) and an image through `/media/...`.
3. Browser check (headless Chrome or Playwright, if available locally) at 1280 and 390 widths against each mockup:
   - Search for "pika" and "25", then filter fire + flying.
   - Add 6 to the team, reload, and confirm the team persists.
   - Open the share link in a fresh state.
   - Check that the analysis for the mockup team (6, 130, 25, 3, 65, 143) gives Major threats = Rock and Not covered = Normal, Ghost, Electric, Psychic, Dragon, Dark, matching `analysis-1280.png`.
4. Commit on a feature branch (not `master`).
