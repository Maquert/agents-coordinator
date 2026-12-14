#!/usr/bin/env python3
"""Verify the local Codex automation name-to-ID registry."""

from __future__ import print_function

import json
import os
import re
import sys
from pathlib import Path

HOME = Path.home()
CODEX_HOME = Path(os.environ.get("CODEX_HOME") or (HOME / ".codex"))
AUTOMATIONS = CODEX_HOME / "automations"
REGISTRY = AUTOMATIONS / "README.md"
ROUTINES = HOME / ".agents" / "routines"
REQUIRED_KEYS = ("id", "name", "prompt", "status")


def parse_registry(path):
    if not path.is_file():
        raise ValueError("Missing registry: {}".format(path))
    rows = []
    in_table = False
    for line in path.read_text().splitlines():
        if line.strip() == "## Active automations":
            in_table = True
            continue
        if in_table and line.startswith("## "):
            break
        if not in_table or not line.strip().startswith("|"):
            continue
        cells = [cell.strip().strip("`") for cell in line.strip().strip("|").split("|")]
        if len(cells) != 3 or cells[0] == "Task name" or set("".join(cells[0])) <= {"-", ":", " "}:
            continue
        if cells[0] and cells[1] and cells[2]:
            rows.append({"name": cells[0], "id": cells[1], "routine": cells[2]})
    if not rows:
        raise ValueError("No automation rows found in {}".format(path))
    return rows


def parse_top_level_strings(text):
    """Read required top-level scalar fields without external TOML packages."""
    fields = {}
    for line in text.splitlines():
        match = re.match(r'^([A-Za-z0-9_-]+)\s*=\s*(.*?)\s*(?:#.*)?$', line)
        if not match:
            continue
        key, raw = match.group(1), match.group(2)
        if key not in REQUIRED_KEYS:
            continue
        if raw.startswith('"'):
            try:
                value = json.loads(raw)
            except Exception as exc:
                raise ValueError("Cannot decode TOML string {}: {}".format(key, exc))
        else:
            value = raw
        fields[key] = value
    return fields


def load_automation(path):
    text = path.read_text()
    try:
        import tomllib  # Python 3.11+
        data = tomllib.loads(text)
        mode = "TOML"
    except ImportError:
        try:
            import tomli
            data = tomli.loads(text)
            mode = "TOML"
        except ImportError:
            data = parse_top_level_strings(text)
            mode = "required-field fallback"
    missing = [key for key in REQUIRED_KEYS if not isinstance(data.get(key), str)]
    if missing:
        raise ValueError("{} missing required string fields: {}".format(path, ", ".join(missing)))
    return data, mode


def main():
    problems = []
    try:
        rows = parse_registry(REGISTRY)
    except Exception as exc:
        print("ERROR: {}".format(exc), file=sys.stderr)
        return 1

    ids = [row["id"] for row in rows]
    names = [row["name"] for row in rows]
    if len(ids) != len(set(ids)):
        problems.append("Registry contains duplicate ID directories")
    if len(names) != len(set(names)):
        problems.append("Registry contains duplicate task names")

    discovered = {
        folder.name
        for folder in AUTOMATIONS.iterdir()
        if folder.is_dir() and (folder / "automation.toml").is_file()
    }
    indexed = set(ids)
    for folder_id in sorted(discovered - indexed):
        problems.append("Automation directory is not indexed: {}".format(folder_id))
    for folder_id in sorted(indexed - discovered):
        problems.append("Indexed automation directory is missing: {}".format(folder_id))

    parse_modes = set()
    for row in rows:
        automation_dir = AUTOMATIONS / row["id"]
        toml_path = automation_dir / "automation.toml"
        if not toml_path.is_file():
            continue
        try:
            data, mode = load_automation(toml_path)
            parse_modes.add(mode)
        except Exception as exc:
            problems.append(str(exc))
            continue

        if automation_dir.name != data["id"]:
            problems.append("Folder ID {} differs from TOML id {}".format(automation_dir.name, data["id"]))
        if data["id"] != row["id"]:
            problems.append("Registry ID {} differs from TOML id {}".format(row["id"], data["id"]))
        if data["name"] != row["name"]:
            problems.append("Registry name {!r} differs from TOML name {!r}".format(row["name"], data["name"]))

        routine_path = ROUTINES / row["routine"] / "SKILL.md"
        if not routine_path.is_file():
            problems.append("Canonical routine is missing: {}".format(routine_path))
        prompt = data["prompt"]
        if row["routine"] not in prompt or "SKILL.md" not in prompt:
            problems.append("Prompt for {} does not reference routine {}".format(row["name"], row["routine"]))

        print("{} | {} | {} | {}".format(data["status"], row["name"], row["id"], row["routine"]))

    if problems:
        for problem in problems:
            print("ERROR: {}".format(problem), file=sys.stderr)
        return 1

    mode_label = ", ".join(sorted(parse_modes)) or "no automations"
    print("Verified {} automation(s) using {}.".format(len(rows), mode_label))
    return 0


if __name__ == "__main__":
    sys.exit(main())
