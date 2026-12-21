# Proposal

## Why

Kanto trainers need a way to try a team against a gym leader and review what happened before they challenge the gym.

## What Changes

- Build teams from the original 151 Pokémon and inspect base stats, types, and move power while choosing moves.
- Run a batch of battles against a Kanto gym leader, follow progress, and inspect battle outcomes and ordered turn logs.
- Provide links to past simulations and run the web app locally on port 3000.

## Capabilities

### New Capabilities

- `team-builder` covers the original Pokédex and team composition.
- `gym-simulations` covers submission, live progress, history, and battle logs.

### Modified Capabilities

## Impact

The new web app uses the frozen PokéAPI and the local battle simulator. Runtime assets and requests stay local.
