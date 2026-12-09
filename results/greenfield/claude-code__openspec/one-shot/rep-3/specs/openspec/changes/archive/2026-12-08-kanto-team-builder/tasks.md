# Tasks

## 1. Server and data

- [x] 1.1 Create `package.json` (type module, `start`/`test` scripts, no dependencies), `start.sh` (executable, `exec node server.js`, port 3000) and `.gitignore`; verify `bash start.sh` listens on 3000
- [x] 1.2 Implement `server.js`: static files from `public/`, SPA fallback to `index.html`, `/media/*` proxy to `localhost:8000/media/*`; verify with curl that `/pokemon/charizard` returns HTML and `/media/sprites/pokemon/other/official-artwork/6.png` returns a PNG
- [x] 1.3 Implement the Kanto bundle builder (`lib/bundle.js`) and `/data/kanto.json` (151 Pokémon with English names, genus, last English description, current types, stats, height/weight, abilities, `/media` artwork; 18 types with current damage relations and Kanto ids; 503 + retry when PokéAPI is down; warmed at start); verify with `node --test` that the bundle has 151 entries, `Nidoran♀`/`Mr. Mime`/`Farfetch’d` names, Clefairy Fairy, and no `localhost:8000` URLs

## 2. Shared logic

- [x] 2.1 Implement `public/js/logic.js` (type order, multiplier, defenseGroups, formatMultiplier, teamDefenseTable, majorThreats, notCovered, parseTeamIds, matchesSearch, formatting helpers) with `test/logic.test.js`; verify `npm test` passes, including Charizard defenses, the example-team Fighting/Rock counts, threats = [Rock], not covered = Normal, Ghost, Electric, Psychic, Dragon, Dark, and messy `ids` parsing

## 3. App shell

- [x] 3.1 Create `public/index.html`, `public/styles.css` (type colour variables, layout, cards, chips, responsive breakpoints) and `public/js/app.js` (data loading with error/retry, router with link interception, header with active link and `n/6` counter, not-found view); verify `/nowhere` shows "Page not found" and the header renders on every route
- [x] 3.2 Implement `public/js/store.js` (localStorage team `{name, ids}`, add/remove/rename/replace, max 6, unique, listeners, in-memory fallback); verify via the browser that the counter updates and the team survives a reload

## 4. Pages

- [x] 4.1 Pokédex view: header, search, type filter (max 2, AND), `Showing n of 151`, empty message, card grid, URL `q`/`types` sync; verify the spec scenarios (`char` → 3, `#025` → Pikachu, Fire+Flying → Charizard, Moltres)
- [x] 4.2 Detail view: identity, description, data, abilities, base stats with bars and total, type defenses grouped by multiplier, Add/Remove/Team full button, Compare link, `/pokemon/<number>` redirect, not-found; verify Charizard and Pikachu pages match the spec
- [x] 4.3 Type guide view: coloured banner, attacking/defending groups with "None", Kanto Pokémon cards with count, not-found; verify `/types/electric` (9 Pokémon) and `/types/dark` (0 Pokémon)
- [x] 4.4 Compare view: two selectors, URL sync, "Choose a Pokémon", cards with VS, verdict (`+N` / `Same total`), stats table with highlight and difference; verify `/compare?left=pikachu&right=raichu` shows `Raichu has the higher total (+165)`
- [x] 4.5 Team view: name field, Analyse weaknesses, Share team (clipboard + "Link copied" + fallback), member cards with Remove, empty state, `?ids=` import with URL normalisation; verify `/team?ids=6,130,25` loads those members in order
- [x] 4.6 Team analysis view: back link, Major threats, Not covered, Type defenses table (multipliers, blank 1×, coloured cells, Weak/Resist), empty state; verify the example team shows Rock as the only threat and Fighting Weak 1 / Resist 4

## 5. Integration checks

- [x] 5.1 Run the app through `start.sh` and check every route at 1280 px and 390 px in a headless browser (if available) or with HTTP checks: no request leaves port 3000, no horizontal page scroll, and the screens match the wireframes in `po-files/`
- [x] 5.2 Write `README.md` (how to start, routes, test command) and verify `npm test` passes

## Workflow follow-up

- Archive the change with the OpenSpec archive workflow once all tasks are done, and verify the specs land in `openspec/specs/`.
