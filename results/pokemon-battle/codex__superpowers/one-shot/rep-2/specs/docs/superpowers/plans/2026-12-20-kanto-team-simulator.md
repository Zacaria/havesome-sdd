# Kanto Team Simulator Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans for inline execution.

**Goal:** Build and verify the four approved trainer pages.

**Architecture:** A dependency-free Node HTTP server serves the frontend and forwards requests to the two localhost services. Browser modules manage the editor, rendering, and service-backed navigation.

**Tech Stack:** Node.js, HTML, CSS, ES modules, Playwright for browser verification.

**Spec:** docs/superpowers/specs/2026-12-20-kanto-team-simulator-design.md

## Global constraints

Local runtime only. Serve port 3000 with /app/start.sh. Use the first 151 Pokémon, red-blue moves from any acquisition method, a fixed level of 50, and simulator-owned history.

## Review focus

- Null power remains null in the submitted data.
- Invalid team or battle counts keep submission unavailable.
- A jump of the simulator clock refreshes finished battle links.
- A freshly loaded history and replay work without browser state.
- A missing replay returns a readable error.

## Tasks

- [x] Write domain tests for learnset filtering, payload metadata, and the 1–100 battle-count boundaries. Run them red. Implement web/model.mjs with eligibleMoves, memberPayload and canSubmit. Run node --test green.
- [x] Add server.mjs and start.sh. Serve web/index.html, web/styles.css and browser modules, proxy /api/pokemon, /api/simulator and /media with fixed upstreams, and support direct page loads.
- [x] Build the search, roster, move picker and submission in web/team.mjs using the tested domain functions. Show loading and request errors and preserve drafts during app navigation.
- [x] Build history, status polling, cancellation and ordered replay events in web/runs.mjs. Connect routes via web/app.mjs.
- [x] Verify submission, clock advancement, results, replay, and direct history navigation with Playwright and the local services. Review the complete branch against the spec.
