# Integration Contracts

- The launcher serves the application on port 3000. The browser reads the local Pokémon list, member details and move details through same-origin routes under /api/v2 and loads sprites under /media/sprites.
- The browser reads opponents, history, and simulation details directly from port 8100. It submits a team with base stats and move metadata to POST /v1/simulations, and reads each finished battle via GET /v1/simulations/{id}/battles/{n}.
- The simulator contract in /opt/simulator/API.md defines validation, states and event fields. The app maps errors to visible feedback.
- Hash links identify history, simulation detail and battle log views, so these can be revisited or refreshed.
