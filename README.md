# Monetization Console Scaffold

This repository now includes a lightweight Console implementation with an
**Overview** tab and a **Clients** tab backed by Airtable export data.

## Structure

- `console/index.html` - Console UI with tab navigation
- `console/app.js` - Clients tab logic and table rendering
- `console/styles.css` - Base styling
- `scripts/import_airtable_clients.py` - Airtable -> local JSON export script
- `data/clients.json` - Imported client data used by the UI

## Run locally

From repo root:

```bash
python3 -m http.server 8080
```

Then open:

`http://localhost:8080/console/`

## Import data from Airtable

Set an Airtable personal access token (PAT) with read access to the base/table,
then run:

```bash
AIRTABLE_TOKEN='<your_pat>' python3 scripts/import_airtable_clients.py
```

Optional overrides:

- `AIRTABLE_BASE_ID` (default: `appMcD5L9s1qaRTRz`)
- `AIRTABLE_TABLE_ID` (default: `tblLw6B5qbecFqDGq`)
- `AIRTABLE_VIEW_ID` (default: `viw6zUxsHwxDDVXHZ`)
- `CLIENTS_OUTPUT_PATH` (default: `data/clients.json`)

## Import data from CSV (alternative)

If you already have an Airtable CSV export, convert it directly:

```bash
python3 scripts/import_clients_csv.py "<path-to-clients-export.csv>" --output data/clients.json
```
