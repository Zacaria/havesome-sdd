# Gym Trials Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans for inline execution.

**Goal:** Build and verify the offline team-to-battle workflow.
**Architecture:** Node serves static assets and same-origin local API routes. The browser builds payloads, polls status, and renders history and logs.
**Tech stack:** Node, HTML, CSS, ES modules.
**Spec:** docs/superpowers/specs/2026-12-20-gym-trials-design.md

## Task 1 — Startup and API integration

- [x] Write an integration check for the homepage, species catalog, and opponents through port 3000.
- [x] Run it before implementation and verify connection fails.
- [x] Implement start.sh, server.mjs, and the static page shell.
- [x] Verify all three requests succeed.

## Task 2 — Team builder

- [x] Test fixed level, exact API field mapping, nullable moves, and invalid team and battle inputs.
- [x] Run the tests before implementing model.mjs.
- [x] Implement payload mapping, catalog, team and move editing, and submission.
- [x] Verify tests and the normal browser flow.

## Task 3 — Progress and history

- [x] Smoke-test a real submitted simulation through to a complete run and turn log.
- [x] Implement simulator-backed history, deep links, progress polling, battle outcomes and ordered event display.
- [x] Verify a completed run can be reopened and its battle log loaded.
