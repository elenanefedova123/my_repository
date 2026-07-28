#!/usr/bin/env python3
"""Export Airtable client records into local JSON for the Console."""

from __future__ import annotations

import json
import os
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone

BASE_ID = os.getenv("AIRTABLE_BASE_ID", "appMcD5L9s1qaRTRz")
TABLE_ID = os.getenv("AIRTABLE_TABLE_ID", "tblLw6B5qbecFqDGq")
VIEW_ID = os.getenv("AIRTABLE_VIEW_ID", "viw6zUxsHwxDDVXHZ")
OUTPUT_PATH = os.getenv("CLIENTS_OUTPUT_PATH", "data/clients.json")


def fetch_airtable_records(token: str) -> list[dict]:
  records = []
  offset = None

  while True:
    query = {"pageSize": 100, "view": VIEW_ID}
    if offset:
      query["offset"] = offset

    encoded_query = urllib.parse.urlencode(query)
    url = f"https://api.airtable.com/v0/{BASE_ID}/{TABLE_ID}?{encoded_query}"
    request = urllib.request.Request(url)
    request.add_header("Authorization", f"Bearer {token}")

    with urllib.request.urlopen(request) as response:
      payload = json.loads(response.read().decode("utf-8"))

    records.extend(payload.get("records", []))
    offset = payload.get("offset")
    if not offset:
      break

  return records


def write_output(records: list[dict]) -> None:
  output = {
    "exported_at": datetime.now(timezone.utc).isoformat(),
    "source": {
      "base_id": BASE_ID,
      "table_id": TABLE_ID,
      "view_id": VIEW_ID,
      "record_count": len(records),
    },
    "records": records,
  }

  os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
  with open(OUTPUT_PATH, "w", encoding="utf-8") as file_handle:
    json.dump(output, file_handle, indent=2, ensure_ascii=False)


def main() -> int:
  token = os.getenv("AIRTABLE_TOKEN")
  if not token:
    print("Missing AIRTABLE_TOKEN environment variable.", file=sys.stderr)
    return 1

  try:
    records = fetch_airtable_records(token)
  except Exception as error:  # noqa: BLE001
    print(f"Airtable export failed: {error}", file=sys.stderr)
    return 1

  write_output(records)
  print(f"Exported {len(records)} records to {OUTPUT_PATH}")
  return 0


if __name__ == "__main__":
  raise SystemExit(main())
