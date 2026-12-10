# Kanto team planner

Use the frozen PokéAPI for the original 151 Pokémon, modern typings, artwork, base stats and damage relations. Provide a responsive searchable Pokédex, Pokémon details, type explorer, two-Pokémon comparison, a six-slot /team page with sharing, and /team/analysis with an attacking-type table and offensive coverage. Major threats have Weak >= 2 and Weak > Resist, sorted by Weak descending and API type order. Not covered lists defending types no member's own type hits for double damage.

A same-origin Node server supplies compact data and proxies local artwork, keeping browser access independent of the API host address. Direct browser requests would require access to the API's localhost origin from the browser. The team is stored locally and share URLs encode the occupied slots.
