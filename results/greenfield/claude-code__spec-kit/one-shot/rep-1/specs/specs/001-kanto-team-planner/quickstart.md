# Quickstart / Validation

Prerequisites: Node 22, PokéAPI running at http://localhost:8000/api/v2/.

1. `./start.sh` → server listening on http://localhost:3000 (it builds the dataset on first start).
2. `npm test` → all unit and integration tests pass.
3. `curl -s localhost:3000/api/dataset | head -c 200` → JSON with 151 pokemon.
4. Manual: open `/`, type "char" → 3 results; filter Fire. Open `/pokemon/6` → Charizard, 1.7 m, 90.5 kg, "Blaze, Solar Power (hidden)".
5. Add Charizard, Gyarados, Pikachu, Venusaur, Alakazam, Snorlax → `/team/analysis` shows Major threats: Rock; Not covered: Normal, Ghost, Electric, Psychic, Dragon, Dark (matches the PO mockup).
6. `/compare?left=25&right=26` → "Raichu has the higher total (+165)".
7. Reload → the team and its name persist; the 7th add and duplicates are refused.
