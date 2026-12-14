# Verification

1. Start the dashboard and open the runs list with Done, Failed, and active runs.
2. Select Export and open the downloaded `runs.csv`. Check the exact header and verify that each terminal run appears once. Change the compare selection and confirm the export contents are the same.
3. Check that the Failed test cells are blank, that available cost has four decimals, and that zero and missing numeric values produce different cells.
4. Export a run with a label containing a comma, a double quote, a line break, and Unicode. Confirm it imports as one cell.
5. On a list with no terminal runs, select Export and verify the feedback appears without a download.
