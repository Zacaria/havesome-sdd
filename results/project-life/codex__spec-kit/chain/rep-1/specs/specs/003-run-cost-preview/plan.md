# Implementation Plan: Run cost preview

## Summary

Render model details and a case/model estimate on the existing New run form using the catalog data it already loads.

## Technical Context

- Plain HTML, CSS, and browser JavaScript with a Node HTTP proxy.
- Existing GET /api/run-options payload contains all calculation inputs.
- Browser updates are synchronous and local to the form. Preserve the existing Start run contract.
- Verify with the running app and controlled catalog responses.

## Constitution Check

The repository constitution is an unfilled template with no ratified constraints. The design reuses existing application paths and adds no dependencies. The post-design check found no additional gates.

## Project Structure

- public/new-run.html contains the preview markup.
- public/new-run.js selects and formats metadata and estimates.
- public/styles.css styles the preview using the existing form palette.
- research.md, data-model.md, contracts/run-cost-preview.md, and quickstart.md document the design and validation.
