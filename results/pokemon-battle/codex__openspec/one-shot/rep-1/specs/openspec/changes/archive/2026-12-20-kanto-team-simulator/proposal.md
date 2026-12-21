# Proposal

## Why

Trainers need to compare their team's performance against a Kanto gym leader before issuing a challenge.

## What Changes

- Build teams from the original 151 Pokémon and inspect their base stats and available moves.
- Run simulations against Kanto gym leaders and follow progress through to the results.
- Reopen previous simulations and read individual battle logs in turn order.

## Capabilities

### New Capabilities

- `team-builder` supports creating an ordered team and configuring moves.
- `gym-simulations` covers submission, progress, history, and battle logs.

### Modified Capabilities

None.

## Impact

A new offline web app on port 3000 will use the frozen PokéAPI and battle simulator.
