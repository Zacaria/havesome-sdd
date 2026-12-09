# Quickstart / Validation

Prereq: PokéAPI at `http://localhost:8000/api/v2/`, Node 22.

1. `cd /app && ./start.sh` → server on http://localhost:3000
2. `npm test` → all unit + server tests pass.
3. Manual checks:
   - `/` shows "Showing 151 of 151"; typing "char" → 3 results; Ghost chip → Gastly, Haunter, Gengar.
   - `/pokemon/6` → Charizard, Flame Pokémon, Fire/Flying, 1.7 m, 90.5 kg, Blaze, Solar Power (hidden).
   - `/type/electric` → matches spec US4 test.
   - `/compare?a=25&b=26` → "Raichu has the higher total (+165)".
   - `/team?ids=6,130,25,3,65,143` → team of 6; Analyse → Major threats: Rock; Not covered: Normal, Ghost, Electric, Psychic, Dragon, Dark.
   - Add a 7th / a duplicate → refused with message. Reload → team kept.
