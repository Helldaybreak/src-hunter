#!/usr/bin/env python3
"""Validate every JSON file under references/payloader/.

Usage: python scripts/validate_payloader_json.py
Exits non-zero if any file fails to parse.
"""
from __future__ import annotations

import json
import pathlib
import sys


def main() -> int:
    root = pathlib.Path("references/payloader")
    if not root.is_dir():
        print(f"ERROR: {root} not found; run from the repository root", file=sys.stderr)
        return 2
    files = sorted(root.rglob("*.json"))
    bad = 0
    for path in files:
        try:
            json.loads(path.read_text(encoding="utf-8"))
        except Exception as exc:  # noqa: BLE001 - report the parser error as-is
            bad += 1
            print(f"INVALID {path}: {exc}")
    print(f"checked {len(files)} json file(s) under {root}: {len(files) - bad} ok, {bad} invalid")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main())