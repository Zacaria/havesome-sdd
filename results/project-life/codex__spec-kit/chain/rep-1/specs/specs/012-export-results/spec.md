# Feature Specification: Export the Results

**Feature**: 012-export-results  
**Created**: 2026-12-14  
**Status**: Draft

## Clarifications

### Session 2026-12-14

- Q: Which run statuses count as finished? → A: Done and Failed (R12.1).
- Q: Which fields and formatting does the CSV require? → A: Use the fixed column order in R12.2 and the IDs, number formatting, failed test cells, and RFC 4180 escaping in R12.3.

## User Scenarios & Testing

### User Story 1 - Download run results (Priority: P1)

As someone reviewing runs, I want to export finished runs from the list so I can work on their results in a spreadsheet.

**Independent Test**: Open the runs list with a mix of finished and active runs, select Export, and open the downloaded CSV in a spreadsheet.

1. Given the list contains eligible finished runs, when the user selects Export, then the browser downloads a CSV with a header and one row per eligible run.
2. Given the list contains active runs, when the user exports results, then the active runs are excluded.
3. Given exported text contains commas, quotes, line breaks, or Unicode, when the file is opened, then each value stays in its intended cell.

### Edge Cases

- A list with zero eligible runs must make it clear that there are no results to export.
- A missing result value must be distinguishable from a recorded zero.

## Requirements

- **FR-001**: The runs list must offer a button labeled Export.
- **R12.1**: Export all Done and Failed runs from the list. Exclude all other statuses.
- **R12.2**: Use this exact header and column order: `id,label,case,harness,approach,model,status,tests_passed,tests_total,input_tokens,output_tokens,cached_tokens,duration_s,cost_usd`.
- **R12.3**: Use stored IDs for case, harness, and model. Format numbers without grouping separators or unit suffixes and format available USD costs to four decimal places. Leave both test counts empty for Failed runs. Quote CSV fields containing commas, double quotes, or line breaks, double embedded quotes, and use CRLF record endings per RFC 4180.

### Key Entities

- **Run**: A list entry with an identifier, status, configuration, and available results.
- **CSV export**: A downloadable spreadsheet input containing eligible run rows.

## Success Criteria

- **SC-001**: A user can download a spreadsheet-readable file in one action from the runs list.
- **SC-002**: The CSV contains exactly one row per eligible run and zero active runs in a mixed-status acceptance fixture.
- **SC-003**: Numeric results in the acceptance fixture can be summed directly after import.

## Assumptions

- Export applies to the runs list as a whole. Compare selections are used for comparison.
