---
description: "Task list for exporting run results"
---

# Tasks: Export the Results

**Input**: Design documents from `specs/012-export-results/`

## Phase 1 - Setup

- [X] T001 Verify the export checklist and existing list payload and cost helper in `specs/012-export-results/checklists/requirements.md`, `public/runs.js`, and `public/run-spending.js`.

## Phase 2 - Foundation

- [X] T002 Implement fixed columns, numeric formatting, and field escaping in `public/run-export.js`.
- [X] T003 Serve the export module through the existing asset map in `server.mjs`.

## Phase 3 - User Story 1 (P1)

**Independent test**: Download a CSV from a mixed-status runs list and check the exported values against the run records.

- [X] T004 [US1] Add the Export button and its feedback in `public/index.html`.
- [X] T005 [US1] Export finished rows from the latest successful list load in `public/runs.js`.

## Phase 4 - Verification

- [X] T006 Run the Chromium download and empty-state scenarios in `specs/012-export-results/quickstart.md` and check syntax for the changed JavaScript.

## Dependencies

Complete setup, foundation, the user story, and verification in that order. T005 uses the module served by T003 and the controls added by T004.
