# Implementation Plan — Gym Team Simulator

**Feature** `001-gym-team-simulator`  
**Date** 2026-12-20  
**Spec** [Feature specification](spec.md)

## Summary

Build a team composition screen, a live simulation and battle results screen, and a history screen. A small same-origin web server serves the interface and relays requests to the two local services.

## Technical Context

- Node.js 22, browser JavaScript modules, HTML, and CSS.
- Dependencies are the local frozen PokéAPI and simulator. Use only the Node standard library at runtime.
- The draft lives in browser memory. The simulator owns simulations, history, and transcripts.
- Target modern desktop and mobile browsers with the app listening on port 3000.
- Refresh the live run about once per second and render authoritative progress even if states are skipped.
- Verify with API probes, browser interaction, and an isolated clock-controlled simulator.

## Constitution Check

The repository constitution is an unfilled template without ratified gates. The design has no constitution exceptions before research or after design.

## Project Structure

```text
start.sh
server.mjs
public/
  index.html
  styles.css
  app.js
specs/001-gym-team-simulator/
  plan.md
  research.md
  data-model.md
  contracts/web.md
  quickstart.md
  tasks.md
```
