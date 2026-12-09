# Tasks

## 1. Server and data layer

- [x] 1.1 Create `package.json` (type module, `npm test` → `node --test`), `.gitignore`, and `start.sh` (executable, `exec node server.js`, PORT 3000); verify `bash start.sh` listens on 3000
- [x] 1.2 Implement `server/pokeapi.js`: fetch and normalise 151 pokemon + species and 18 types (English names/genus, cleaned last English flavour text, metres/kilograms, abilities with hidden flag, stats, artwork, types, damage relations, Kanto Pokémon per type), cached in memory with retry on failure; verify with `test/pokeapi.test.js` (Charizard data, Clefairy is Fairy, Electric relations, Dark has no Kanto Pokémon)
- [x] 1.3 Implement `server.js`: static files from `public/`, `/api/pokemon`, `/api/pokemon/:id` (404 for unknown), `/api/types`, SPA fallback to `index.html`, 502 JSON error when upstream fails; verify with `test/server.test.js` hitting the endpoints and deep links

## 2. Shared logic

- [x] 2.1 Implement `public/js/logic.js` (multiplier, formatMultiplier, matchesQuery, toggleTypeFilter, filterPokemon, parseTeamIds, addToTeam, analyseTeam with major threats and not-covered, compareStats, formatting helpers); verify with `test/logic.test.js` covering every spec scenario (search `CHU`/`#25`/`025`, Fire+Flying, third-type drop, Charizard Rock 4×, Golem Electric 0×, mockup team → threats Rock and the six uncovered types, invalid share ids, Pikachu vs Raichu +165, tie)

## 3. Front-end shell

- [x] 3.1 Build `public/index.html`, `public/css/styles.css` (mockup look, type colours, responsive ≤700 px) and `public/js/app.js` router, header with active link and `n/6` badge, data loading with error state, team store in localStorage; verify in a browser that navigation works and deep links load

## 4. Pages

- [x] 4.1 Pokédex page: hero, search, 18 type filter chips, count, card grid, empty message; verify search/filter scenarios in the browser
- [x] 4.2 Detail page: identity, description, height/weight/abilities, base stats bars and Total, type defenses grouped 4×/2×/½×/¼×/0×, Add to team with joined/already/full message, Compare button, not-found state; verify Charizard and Pikachu scenarios
- [x] 4.3 Type guide page: coloured header, Attacking/Defending cards with "None", Pokémon cards with count; verify Electric and Dark scenarios
- [x] 4.4 Compare page: two selectors synced to URL, side cards, verdict line, stats table with highlight and difference; verify Pikachu vs Raichu and same-Pokémon tie
- [x] 4.5 Team page: count, team name field, Analyse button, member cards with Remove, empty slots, URL sync `?ids=`, shared-link import, copy share link; verify reload persistence and shared link scenarios
- [x] 4.6 Analysis page: Major threats, Not covered, Type defenses table with Weak/Resist, empty state; verify mockup team output matches the mockup

## 5. Integration

- [x] 5.1 Run `npm test`, start the app via `start.sh`, and check every page at 1280 px and 390 px against the mockups (screenshots if a headless browser is available); fix discrepancies
- [x] 5.2 Run `openspec validate kanto-team-builder --strict` and confirm it passes

## Workflow follow-up

- Archive the change once implementation is verified (`openspec archive kanto-team-builder`).
