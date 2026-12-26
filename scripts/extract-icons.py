#!/usr/bin/env python3
"""Regenerate the binary icon files from scripts/icons.b64.part*.

Why: this repository is kept as plain UTF-8 text (icons are stored
base64-encoded in icons.b64.part*, and assets/icon.svg / src/icon.svg embed
the PNG as a data URI), so it can be pushed through text-only tooling.
The generated PNG/ICO files are gitignored build inputs.

Usage (once after cloning, and in CI before building):
    python scripts/extract-icons.py

Stdlib only. Files are written byte-identical and verified against the
sha256 recorded in icons.b64.part*.
"""

import base64
import hashlib
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PARTS = sorted((ROOT / "scripts").glob("icons.b64.part*"))


def main() -> int:
    data = json.loads("".join(part.read_text(encoding="utf-8") for part in PARTS))
    for rel, entry in data["files"].items():
        raw = base64.b64decode(entry["base64"])
        digest = hashlib.sha256(raw).hexdigest()
        if digest != entry["sha256"]:
            print(f"ERROR: sha256 mismatch for {rel}", file=sys.stderr)
            return 1
        dest = ROOT / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(raw)
        print(f"wrote {rel} ({len(raw)} bytes)")
    print("All icons extracted and verified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
