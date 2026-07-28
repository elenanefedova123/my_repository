#!/usr/bin/env python3
"""Convert a Clients CSV export into Console JSON format."""

from __future__ import annotations

import argparse
import csv
import json
import os
from datetime import datetime, timezone


def build_parser() -> argparse.ArgumentParser:
  parser = argparse.ArgumentParser(
    description="Import CSV client records into data/clients.json format."
  )
  parser.add_argument("csv_path", help="Path to source CSV file")
  parser.add_argument(
    "--output",
    default="data/clients.json",
    help="Output JSON path (default: data/clients.json)",
  )
  return parser


def convert_csv_to_records(csv_path: str) -> list[dict]:
  records: list[dict] = []
  with open(csv_path, "r", encoding="utf-8-sig", newline="") as handle:
    reader = csv.DictReader(handle)
    for index, row in enumerate(reader, start=1):
      fields = {key: value for key, value in row.items()}
      records.append(
        {
          "id": f"csv-row-{index:04d}",
          "createdTime": None,
          "fields": fields,
        }
      )
  return records


def write_output(records: list[dict], output_path: str, csv_path: str) -> None:
  payload = {
    "exported_at": datetime.now(timezone.utc).isoformat(),
    "source": {
      "type": "csv",
      "file": os.path.basename(csv_path),
      "record_count": len(records),
    },
    "records": records,
  }
  os.makedirs(os.path.dirname(output_path), exist_ok=True)
  with open(output_path, "w", encoding="utf-8") as handle:
    json.dump(payload, handle, indent=2, ensure_ascii=False)


def main() -> int:
  parser = build_parser()
  args = parser.parse_args()
  records = convert_csv_to_records(args.csv_path)
  write_output(records, args.output, args.csv_path)
  print(f"Imported {len(records)} records into {args.output}")
  return 0


if __name__ == "__main__":
  raise SystemExit(main())
