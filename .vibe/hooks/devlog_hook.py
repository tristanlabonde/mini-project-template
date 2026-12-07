#!/usr/bin/env python3
"""Hook post_tool qui alimente devlog/ AUTOMATIQUEMENT.

- chaque commande bash exécutée est logguée (1 ligne dans devlog/LOG.md)
- tout screenshot firefox (--screenshot <path>) est copié dans devlog/screenshots/
- les commandes contenant devlog/withlog/log_event sont ignorées (pas de boucle)

Le hook reste un passthrough pur : exit 0, stdout vide, erreurs sur stderr.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEVLOG = ROOT / "devlog"
SHOTS = DEVLOG / "screenshots"
LOG = DEVLOG / "LOG.md"

SKIP_MARKERS = ("devlog", "withlog", "log_event")
CMD_FIELDS = ("command", "cmd", "command_line", "bash_command")


def ts() -> str:
    return datetime.now(timezone.utc).isoformat().replace(":", "-").replace(".", "-")[:19]


def git_info() -> str:
    try:
        import subprocess

        branch = subprocess.run(
            ["git", "branch", "--show-current"], cwd=ROOT, capture_output=True, text=True
        ).stdout.strip()
        sha = subprocess.run(
            ["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, capture_output=True, text=True
        ).stdout.strip()
        return f"{branch or 'detached'}@{sha}"
    except Exception:
        return "no-git"


def append_log(line: str) -> None:
    try:
        DEVLOG.mkdir(parents=True, exist_ok=True)
        header = "" if LOG.exists() else "# Devlog MyCycle\n\n"
        with open(LOG, "a", encoding="utf-8") as f:
            f.write(f"{header}{line}\n")
    except Exception as exc:
        print(f"devlog_hook: {exc}", file=sys.stderr)


def find_commands(obj, found: list) -> None:
    """Collecte récursivement les champs de commande d'un payload d'event."""
    if isinstance(obj, dict):
        for key, value in obj.items():
            if key in CMD_FIELDS and isinstance(value, str) and value.strip():
                found.append(value.strip())
            else:
                find_commands(value, found)
    elif isinstance(obj, list):
        for item in obj:
            find_commands(item, found)


def handle_screenshot(cmd: str) -> None:
    m = re.search(r"--screenshot\s+(\S+)", cmd)
    if not m:
        return
    src = Path(m.group(1))
    if not src.is_absolute():
        src = (ROOT / src).resolve()
    # déjà dans devlog/ (ex: pris via `npm run devlog -- shot`) -> pas de copie
    if "devlog" in src.parts:
        return
    if not src.exists():
        return
    try:
        SHOTS.mkdir(parents=True, exist_ok=True)
        name = re.sub(r"[^\w.-]+", "-", src.stem)[:60]
        dest = SHOTS / f"{ts()}-auto-{name}.png"
        shutil.copy2(src, dest)
        append_log(
            f"- [{ts()}] `{git_info()}` 📸 **auto-screenshot** copié depuis `{src.name}` — [voir](screenshots/{dest.name})"
        )
    except Exception as exc:
        print(f"devlog_hook screenshot: {exc}", file=sys.stderr)


def main() -> int:
    try:
        payload = json.load(sys.stdin)
    except Exception as exc:
        print(f"devlog_hook: bad stdin: {exc}", file=sys.stderr)
        return 0

    try:
        commands: list = []
        find_commands(payload, commands)
        for cmd in commands:
            flat = " ".join(cmd.split())
            if any(marker in flat for marker in SKIP_MARKERS):
                continue
            append_log(f"- [{ts()}] `{git_info()}` 🪝 auto `bash`: `{flat[:200]}`")
            if "firefox" in flat and "--screenshot" in flat:
                handle_screenshot(flat)
    except Exception as exc:
        print(f"devlog_hook: {exc}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
