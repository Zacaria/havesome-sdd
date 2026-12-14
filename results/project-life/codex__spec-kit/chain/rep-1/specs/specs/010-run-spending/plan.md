# Implementation Plan — Run Spending

## Summary

Display the cost of each run in the table and on its detail page. Display current weekly spending above the table, including when the table is empty.

## Technical Context

The Node server proxies the runner and serves static HTML, CSS, and browser modules. The existing run list and detail responses contain phase and result data. Add narrow read-only proxies for model prices and the quota window. A shared browser module calculates and formats costs. Use the existing refresh cycle to update the list and weekly total, and the existing detail lifecycle to update cost as a result arrives.

## Constitution Check

The project constitution contains template placeholders and sets no project-specific gates. The design uses the existing runtime and runner data with no new dependencies. The post-design check found no additional constraints.

## Project Structure

- server.mjs exposes models and the quota window.
- public/run-spending.js handles cost, formatting, and aggregation.
- public/index.html and public/runs.js show list costs and the summary.
- public/run-detail.html and public/run-detail.js show detail cost.

## Design Artifacts

See [research](research.md), [data model](data-model.md), [contracts](contracts/run-spending.md), and [quickstart](quickstart.md).
