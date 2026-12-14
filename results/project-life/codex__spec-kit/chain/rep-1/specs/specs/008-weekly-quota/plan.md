# Implementation Plan — Weekly Harness Quota

## Summary

Show the selected harness's current weekly usage on New run and block starts when current usage plus in-flight estimates and the estimated run exceeds 90%. Verify the decision again before forwarding the start.

## Technical Context

- Node.js HTTP server and browser ES modules with native controls.
- Runner quota, model, and case endpoints supply the inputs. No application persistence is needed.
- Validate through the existing New run page and HTTP entry points, using controlled quota responses for boundary and failure cases.

## Constitution Check

The repository constitution is an unfilled template. The design uses the existing HTTP server, browser modules, and runner integration.

## Project Structure

- `server.mjs` serves the quota snapshot and enforces the start rule.
- `public/run-quota.js` shares the quota estimate and threshold calculation.
- `public/new-run.html` and `public/new-run.js` display usage, update the Start run control, and handle refreshes and refusals.
- The data model, HTTP contract, and validation guide accompany this plan.
