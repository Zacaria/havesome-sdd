# Implementation Plan — Gym Team Simulator

## Summary

Build a browser application for the team builder, live simulation, history, and detailed battle logs. Use the supplied local services and launch the app at port 3000.

## Technical Context

- HTML, CSS and browser JavaScript with no runtime package installation.
- A Node standard-library static launcher relays read-only catalog data and sprites for stable same-origin access. Browser requests go directly to the simulator.
- Draft state is in memory. Simulation history and logs come directly from the simulator.
- Poll open active runs every second. Take all progress from responses and stop polling terminal runs.
- Support keyboard controls, responsive layouts, and readable status text.

## Constitution Check

The repository constitution is an unfilled template. No active project gates apply. The planned integration meets the offline and simulator ownership constraints.

## Project Structure

- `start.sh` and `server.mjs` serve the application on port 3000.
- `public/` holds the browser application.
- Design and validation artifacts live alongside this plan.
