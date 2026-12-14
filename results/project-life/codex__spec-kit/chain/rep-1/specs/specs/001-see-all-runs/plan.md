# Implementation Plan: See all runs

Serve a responsive run history at the root URL. A local Node.js server serves the page and proxies the read-only run list from the runner. Browser JavaScript renders the list, with local CSS and no external assets or runtime package dependencies.

## Constitution Check

The repository constitution is an unfilled template with no project-specific gates.

## Project Structure

- `start.sh` starts the app on port 3000.
- `server.mjs` serves assets and adapts the runner list.
- `public/` contains the home page and run list rendering.
