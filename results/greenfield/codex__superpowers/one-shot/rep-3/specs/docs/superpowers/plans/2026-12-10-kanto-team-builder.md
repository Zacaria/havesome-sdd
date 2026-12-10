# Kanto Team Builder Implementation Plan

Use executing-plans for inline execution and test-driven-development for the matchup rules.

**Goal** Deliver six responsive pages backed by the local Kanto data.

**Architecture** A dependency-free Node server normalizes PokéAPI data and proxies artwork. Browser modules render the pages and compute matchups.

**Spec** [Kanto Team Builder](../specs/2026-12-10-kanto-team-builder-design.md)

- [x] Write and run failing tests for dual-type multiplication, immunity, threats, and offensive coverage.
- [x] Implement matchup functions in public/matchups.mjs and run the tests.
- [x] Implement server.mjs and start.sh. Check that the catalog has 151 Pokémon, 18 types, and retrievable artwork.
- [x] Implement the six responsive pages in public/app.mjs and public/style.css. Verify navigation, search, details, compare, team persistence, and analysis in a browser.
- [x] Review the implementation and rerun verification.
