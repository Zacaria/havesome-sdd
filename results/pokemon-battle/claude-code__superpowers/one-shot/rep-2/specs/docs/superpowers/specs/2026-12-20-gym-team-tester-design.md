# Gym Team Tester — design

## Intent
Pokémon trainers want to try out a team against a Kanto gym leader before they challenge
them for real. In the app they build a team (up to 6 of the 151 original Pokémon, up to
4 moves each), send it to the battle simulator against one gym leader, watch the simulation
run, and then read the results: how many battles they won and how each battle went, turn by
turn. They can come back to any past simulation.

## Goals
- Team builder: pick up to 6 of the 151 Pokémon (no duplicates) and up to 4 different
  moves for each, chosen from the moves that Pokémon can learn according to PokéAPI. The
  builder shows each Pokémon's types and six base stats, and each move's type and power
  (plus accuracy and damage class).
- Pick one of the 8 gym leaders (badge order, from `GET /v1/opponents`) and a battle count
  (default 20, range 1–100), name the team (1–20 characters, defaults to "My team"), then start.
- Live view of the simulation: status (queued → running → done/cancelled), progress
  (finished/total), and the running wins/losses/draws. Results fill in as battles finish.
  The user can cancel while it is queued or running.
- Results: totals for wins/losses/draws, plus one row per battle (winner, turns,
  survivors, KOs per member). Opening a battle shows its turn-by-turn log as readable
  sentences, e.g. "Pikachu used Thunder Shock — it's super effective! Starmie lost 38 HP
  (42/120)."
- History: a list of every simulation the simulator has (newest first) with status, team
  name, opponent, and score. Any of them can be opened, including ones still running.

## Non-goals
- No storage of our own: no database, no localStorage copy of simulations. The simulator's
  list is the only record. If the simulator restarts and loses its data, that's accepted.
- No backend logic. The only server is a static file server.
- No saved-team library or accounts. No editing levels.
- No battle animation or replays. The log is shown as text.

## Anti-goals
- The app must not depend on the internet: no CDNs, fonts, or remote images.
- The app must not reimplement the battle engine or its rules.

## Constraints
- PokéAPI: `http://localhost:8000/api/v2/`; simulator: `http://localhost:8100` (see
  `/opt/simulator/API.md`). Both allow CORS. No npm registry is available offline, so
  there are no dependencies: plain Node 22 and vanilla HTML/CSS/JS (ES modules).
- `/app/start.sh` starts the app on port 3000.
- Every member is sent at **level 50, always** (fixed, not shown as editable).
- Data is sent exactly as PokéAPI gives it: current types in slot order (e.g. Clefairy =
  fairy) and the six current base stats (`hp`, `attack`, `defense`, `special-attack`,
  `special-defense`, `speed`). For each move: name (slug), type, power, accuracy, and
  damage_class, from `/move/<name>`.
- The simulator clock can be sped up, frozen, or advanced. The UI must not assume real-time
  durations. It polls and shows whatever state the simulator reports.

## Approaches
1. **Browser-only app + tiny static file server (chosen).** A ~30-line Node script serves
   `/app/public` on port 3000, and the page calls PokéAPI and the simulator directly. It's the
   simplest option and holds no data, which matches "the simulator keeps simulations". Cost:
   the first load fetches the Pokémon and move details (~300 local requests, cached by the
   browser and in memory).
2. Node server that aggregates PokéAPI data for the page. First load is a little faster, but
   it adds a second program and drifts toward "a server of our own". Rejected.
3. A framework (React etc.). It can't be installed offline. Rejected.
The PO left the choice to us. Option 1 was picked for simplicity and fit.

## Decided how
- Service base URLs default to `http://localhost:8000/api/v2` and `http://localhost:8100`,
  and can be overridden with env vars in `start.sh` (`POKEAPI_URL`, `SIMULATOR_URL`). They
  reach the page through a generated `/config.js`.
- Routing uses the URL hash, so views are linkable and survive a reload:
  - `#/` (or `#/new`): team builder + opponent + battles + Start.
  - `#/simulations`: history list.
  - `#/simulations/<id>`: live progress and results.
  - `#/simulations/<id>/battles/<n>`: battle log.
- Polling: while a simulation is queued or running, `GET /v1/simulations/<id>` about once a
  second. Stop when it's done or cancelled, or when the user leaves the view. The history list
  also refreshes while any listed simulation is unfinished.
- Errors: a 422 from the simulator is shown next to the field it names, using its `message`.
  If a service is unreachable, a clear banner says so and offers Retry. A 404 for a simulation
  shows exactly "Simulation not found".
- After Start succeeds, the app goes straight to that simulation's live view.

## Screen sketches
```
[ New simulation ]  [ Past simulations ]
Team name: [My team      ]
Opponent:  [1 Brock — Boulder Badge v]   Battles: [20]
+-------------------------------------------------+
| #025 Pikachu  ELECTRIC   Lv 50        [remove]  |
| HP 35 Atk 55 Def 40 SpA 50 SpD 50 Spe 90        |
| Moves: Thunderbolt ELECTRIC 90 | Quick Attack NORMAL 40 | + add move |
+-------------------------------------------------+
[ + Add Pokémon (search 151) ]           [ Start simulation ]

sim-3 · My team vs Brock · RUNNING  7/20  [cancel]
Wins 5  Losses 2  Draws 0
#  Winner  Turns  Survivors  KOs
1  Team    12     3          Pikachu 2, Bulbasaur 0   [view log]
```

## Left to the builder
- Visual style and layout details, type colour badges, using the local sprites
  (`front_default` from PokéAPI, served by the local PokéAPI).
- How the Pokémon picker and move picker work (search/filter), how moves are sorted.
- Readable display names (capitalised slug or the PokéAPI `names` English entry).
- Test strategy (unit tests for pure formatting/validation modules with `node --test`;
  end-to-end checks with Playwright from `/opt/e2e` if useful).

## Builder's calls (settled during review, open to PO correction)
- Learnable moves are taken as-is from each Pokémon's PokéAPI `moves` list (the local data
  is Gen 1 / red-blue only). Status moves (power `null`) can be picked and show power "—".
- (PO) Start is disabled in exactly two cases, with the reason shown: empty team ("Add a
  Pokémon to start.") or a member with no move ("Pikachu needs at least one move."). The
  team name is not a condition; it defaults to "My team". A 422 from the simulator is shown
  next to its field.
- (PO) In the battle log, the team's Pokémon are written plainly ("Pikachu") and only the
  opponent's are prefixed ("Brock's Onix").
- (PO) The history list shows the win rate as a percentage. Builder's call: wins / finished
  battles, rounded to a whole percent, with progress shown for unfinished runs and "—" when
  no battle has finished.
- Cancel: a 409 (already finished) just refreshes the view and doesn't show an error.
