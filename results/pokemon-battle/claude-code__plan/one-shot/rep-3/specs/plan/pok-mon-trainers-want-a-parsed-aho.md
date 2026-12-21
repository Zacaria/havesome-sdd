# Plan: Gym-leader team tester web app (/app, port 3000)

## Context
Trainers want to test a team of up to 6 of the original 151 Pokémon against a Kanto gym leader before they challenge one. They:
1. build the team in a team builder that shows types, stats and move type/power;
2. send it to the battle simulator at `localhost:8100` (see `/opt/simulator/API.md`);
3. follow progress live;
4. read the results and replay each battle turn by turn;
5. come back to any past simulation.

The data source is the frozen PokéAPI at `localhost:8000/api/v2/`, which has 151 Pokémon and 163 moves, all offline. `/app` is empty (scaffold commit only). Node 22 is available but there's no npm registry, so the app uses **zero dependencies**: a Node `http` server plus static vanilla HTML/CSS/JS.

### Decisions from the PO
- Level is fixed at 50 for every member, with no level field.
- The `Battles` number field defaults to 20, range 1–100.
- The `Team name` field defaults to "My team" and keeps only the first 20 characters (`maxlength=20` plus a slice when sending).
- The team (name, members, moves) is kept in `localStorage` and survives a reload. There's no other save system.
- Moves are only those learned in version group `red-blue` (any learn method), sorted by English name. Status moves are allowed with no warning.
- Types and stats are today's values. Ignore `past_types` and `past_stats`.
- No app-side history: the simulator's `GET /v1/simulations` is the source of truth.
- While a simulation runs:
  - status label: Queued / Running x/y / Done / Cancelled;
  - a progress bar that polls at least every 2 s (I'll use 1 s) without a reload;
  - the score appears as soon as one battle finishes;
  - a Cancel button only while queued or running.
- Battle view: artwork, HP bars, and a turn-by-turn text log with Previous turn / Next turn buttons, disabled at the ends.
- Results:
  - W/L/D score with win rate;
  - one row per battle (outcome, turns, survivors left);
  - an MVP line: most total KOs, ties go to the earlier team member.
- Several simulations can run at once; the simulator queues them. This was left to me, so I'll allow it.

## Architecture
```
/app/start.sh          -> exec node /app/server.mjs (PORT default 3000)
/app/server.mjs        -> static files + JSON API + proxy
/app/lib/pokeapi.mjs   -> loads & caches PokéAPI data (lazy, memoized, in memory)
/app/public/index.html, app.js, style.css  -> single-page app, hash router
```

### Server (`server.mjs`)
**`GET /api/pokemon`**: the list of the 151 Pokémon. Each entry has:
- `id`, `name` (slug), `displayName` (English, from `pokemon-species` `names`);
- `types` (slot order);
- `stats` (the 6 base stats, keyed `hp`, `attack`, `defense`, `special-attack`, `special-defense`, `speed`);
- `sprite` and `artwork`, rewritten to go through `/media/...`;
- `moves`: red-blue move slugs.

It's built once from `pokemon/{1..151}` and `pokemon-species/{id}`, with concurrency of about 10, then cached.

**`GET /api/moves`**: every move used by a red-blue learnset. Each entry has:
- `name`, `displayName` (English);
- `type`, `power`, `accuracy`, `damage_class`.

It's built from `move/{id}` and cached.

**`/media/*`**: proxied to `localhost:8000/media/*` so the images work offline and from the same origin.

**`/sim/*`**: a pass-through to `localhost:8100/*` (method, body, status), covering:
- `v1/opponents`;
- `v1/simulations` (GET and POST);
- `v1/simulations/:id`;
- `v1/simulations/:id/cancel`;
- `v1/simulations/:id/battles/:n`.

This keeps the browser on a single origin and makes it easy to change the simulator URL with an env var: `SIMULATOR_URL` (default `http://localhost:8100`). `POKEAPI_URL` works the same way.

When an upstream is down, the server returns 502 with `{error, message}` so the UI can show it.

Warming starts in the background at boot. It's about 470 small local requests, under 2 s.

### Front end (vanilla JS, hash routes)
**`#/` Team builder**
- `Team name` input and `Battles` number input.
- Opponent select: the 8 gym leaders in badge order, showing name and badge. A preview of the leader's team (types) would be nice to have.
- Pokémon picker: a searchable list of the 151 (number, name, sprite, type badges), disabled when the team has 6 or when the Pokémon is already in the team, since the simulator rejects duplicate species.
- Each team slot card shows:
  - artwork, types, the 6 base stats as bars;
  - up to 4 move selects, from that Pokémon's red-blue moves sorted by English name, each option showing type and power (or "—"), with no duplicates;
  - a list of the chosen moves with type badge, power, accuracy and class;
  - remove, and reorder up/down, because order sets the lead.
- Validation before sending:
  - 1–6 members;
  - each member has 1–4 moves;
  - name 1–20 characters;
  - battles is an integer from 1 to 100.
- Simulator 422 errors are shown next to their `field` using `message`.
- "Simulate" builds the members, each one: `{species, level: 50, types, stats, moves:[{name,type,power,accuracy,damage_class}]}`. It then calls POST `/sim/v1/simulations` and routes to `#/simulations/:id`.
- The team is saved to `localStorage` (`team-v1`) on every change and restored on load. Opponent and battles are saved too.

**`#/simulations` History**
- A list from GET `/v1/simulations`, newest first, showing:
  - id, created time, team name, opponent and badge;
  - status, progress, score.
- The list refreshes on a poll while any simulation is queued or running.
- Each row links to its detail page.

**`#/simulations/:id` Simulation detail**
- Status label: `Queued`, `Running x/y`, `Done` or `Cancelled`.
- A `<progress>` bar showing finished/total.
- Score W–L–D with win rate (wins/finished, as %), shown as soon as `finished ≥ 1`.
- Cancel button, only when status is `queued` or `running`. It POSTs cancel, then refreshes.
- Polls every 1 s while queued or running, then stops.
- Shows the team and the opponent.
- Per-battle table: #, outcome (Won / Lost / Draw), turns, survivors left, and a link to the battle.
- MVP line: sum `kos` over the battles; the highest total wins, ties go to the earlier member in team order. It shows the Pokémon and its total KOs, and is hidden if there are no battles yet.
- 404 shows "Simulation not found".

**`#/simulations/:id/battles/:n` Battle view**
- Fetches the battle and the simulation, for the team and opponent rosters and artwork.
- The state is rebuilt by replaying events up to the current turn: `switch`/`damage` update the active Pokémon and its HP, and `faint` marks it fainted.
- Turn 0 is the start (`start` leads).
- Shows both active Pokémon with artwork, name, and an HP bar plus number (colour by %).
- Text log of the current turn's events in plain English, for example:
  - "Pikachu used Thunderbolt."
  - "It's super effective (×2)."
  - "Critical hit!"
  - "Geodude lost 34 HP (73/107)."
  - "Geodude fainted."
  - "Opponent sends in Onix."
  - "You won!"
- Previous turn / Next turn buttons, disabled at the ends, and a "Turn k of N" indicator.
- Links back to the simulation, plus previous and next battle.

## Key details and edge cases
- Moves with `power: null` are shown as "—". Accuracy `null` is shown as "—" (it always hits).
- Pokémon and move names come from the English `names` entry, falling back to a capitalised slug.
- Dates are shown in local time from the ISO strings.
- If the simulator is unreachable, the page shows a banner and the poll keeps retrying.
- Escape all text rendered into the DOM: build elements with `textContent`.

## Verification
1. `./start.sh &`, then:
   - `curl localhost:3000/api/pokemon | jq length` → 151;
   - check Pikachu's moves contain only red-blue moves, and Clefairy's types show `fairy`.
2. Create a simulation through `/sim/v1/simulations` with a 2-member team. `POST localhost:8100/_admin/advance {"seconds":60}`, then check that the detail JSON reaches `done`.
3. Browser check (Playwright/chromium if present, otherwise manual curl of the static files and a JS syntax check with `node --check`):
   - build a team, reload, and the team persists;
   - simulate; the progress bar updates without a reload;
   - Cancel shows only while queued or running;
   - results show W/L/D, win rate, rows and MVP;
   - the battle view's Prev/Next buttons are disabled at the ends;
   - History lists the past simulations.
4. Commit on a feature branch (the current branch is `master`).
