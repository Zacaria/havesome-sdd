# Tasks

No headless browser is installed, so page views are written as pure functions `(data, state) → HTML string` in `public/views.js` and unit-tested in Node with `node --test`. The DOM wiring in `public/app.js` stays thin.

## 1. Server, data and startup

- [x] 1.1 Create `server.js` (Node built-ins only): static serving of `public/`, SPA fallback for `/`, `/pokemon/*`, `/types/*`, `/compare`, `/team`, `/team/analysis`, and `/media/*` proxy to the PokéAPI host. Verify with curl that each route returns `index.html` and `/media/sprites/pokemon/other/official-artwork/6.png` returns `image/png`
- [x] 1.2 Implement the data builder (`lib/build-data.js`): fetch 151 pokemon + species and 18 types with limited concurrency and retries; produce the compact records from design §2 (English name, genus, last English flavor text with `\n`/`\f` runs collapsed to one space, current types only, six stats, height, weight, abilities with hidden flag, artwork path, Kanto Pokémon per type); cache to `data/kanto.json`; serve at `GET /api/data` (503 while building). Verify with `test/build-data.test.js` (flavor cleaning, Mr. Mime name, Clefairy = fairy) and by curling `/api/data` (151 Pokémon, 18 types)
- [x] 1.3 Write `start.sh` (executable, runs `node server.js` on port 3000) and verify `/app/start.sh` then `curl localhost:3000/` returns 200

## 2. Domain logic (`public/logic.js`)

- [x] 2.1 Search/filter: name substring case-insensitive, exact number with optional `#` and leading zeros, all-selected-types match, max 2 types. Verify with `test/logic.test.js` ("CHU" → Pikachu, Raichu; "1" → only #001; Fire+Flying → Charizard, Moltres; Ghost → 3)
- [x] 2.2 Type maths: defensive multiplier, grouped defenses (4×, 2×, ½×, ¼×, 0×, empty hidden), multiplier labels, Weak/Resist counts, major threats (Weak ≥ 2 and Weak > Resist), not covered. Verify with tests (Charizard defenses per spec; the six-member example team → threats [rock], not covered [normal, ghost, electric, psychic, dragon, dark]; Snorlax 0× Ghost counts as resist)
- [x] 2.3 Stats/compare helpers: stat labels, total, per-row higher value + difference, verdict text. Verify with tests (Charizard total 534; Pikachu vs Raichu "+165"; equal totals text)
- [x] 2.4 Team store (`public/team-store.js`, storage injected): unique members, max 6 with a "full" result, remove, name truncated to 20, blank → "My team" on load, subscribers notified, corrupt storage tolerated. Verify with `test/team-store.test.js` using a fake storage

## 3. Shell and styling

- [x] 3.1 `public/index.html`, router in `public/app.js` (History API, link interception, popstate, not-found view), header with brand, nav, active-section highlight and live `n/6` counter, loading/error state while `/api/data` is unavailable. Verify with view tests for header active state and counter, and manual curl/route checks
- [x] 3.2 `public/styles.css` per the mockups (tokens, type colours, chips, cards, eyebrows, buttons, grids) with a ≤640px layout. Verify by reviewing every page's CSS for fixed widths and confirming that wide tables are wrapped in `overflow-x: auto` (390px rule); document the check result in the task notes. Result: all fixed widths are max-widths or reset at ≤640px; grids use minmax(0,1fr) on mobile; the compare and analysis tables scroll inside `.table-wrap`; long names wrap (`overflow-wrap: anywhere`)

## 4. Pages (views in `public/views.js`, wiring in `app.js`)

- [x] 4.1 Pokédex `/`: heading, search, 18 filter chips, "Showing n of 151", cards (artwork, number, name, chips, link), empty state with "Clear filters", filter state in the URL query. Verify with view tests (count text, empty state, cards link to `/pokemon/<slug>`)
- [x] 4.2 Detail `/pokemon/<slug>`: identity, genus, chips, description, height/weight/abilities, base stats bars + Total, grouped type defenses, prev/next at the bottom, Add/Remove team button with full message, Compare → `/compare?left=<slug>`, not-found for unknown slugs. Verify with view tests for Charizard (1.7 m, 90.5 kg, "Blaze, Solar Power (hidden)", 534) and Bulbasaur/Mew prev/next edges
- [x] 4.3 Type page `/types/<type>`: coloured banner with id, Attacking and Defending lists ("None" when empty), Kanto Pokémon cards with count linking to detail, empty message. Verify with view tests (Electric relations; Ghost 3; Dark 0)
- [x] 4.4 Compare `/compare`: two pickers synced to `?left=&right=`, "Choose a Pokémon" for empty sides, side cards, stats table with highlighted higher value + diff, verdict. Verify with view tests (empty, left only, Pikachu vs Raichu)
- [x] 4.5 Team `/team`: heading, `n / 6`, name field (maxlength 20, saved on input), Analyse weaknesses button, member cards with slot label and Remove, empty state. Verify with view tests (cards in order, empty state)
- [x] 4.6 Analysis `/team/analysis`: Back to team, Major threats (or "No major threats."), Not covered (or "Every type is covered."), 18-row table in a scroll wrapper with member columns and Weak/Resist, empty-team state. Verify with view tests for the six-member example team and the empty team

## 5. Integration checks

- [x] 5.1 Run `node --test` (all green) and `openspec validate kanto-team-builder --strict`
- [x] 5.2 Fresh start smoke test: delete `data/kanto.json`, run `/app/start.sh`, curl every route plus `/api/data` and an artwork image, and grep `public/` to confirm there are no external URLs

## Workflow follow-up

- Archive the change with the `openspec-archive-change` workflow once implementation is verified, and verify that `openspec/specs/` contains the seven capabilities.
