#!/usr/bin/env python3
"""Hook post_tool "ui-shot" : dès qu'un fichier d'UI est modifié, prend
AUTOMATIQUEMENT un screenshot de la page concernée et rappelle à l'agent
de vérifier le rendu visuel.

- détecte les éditions de fichiers UI (src/**/*.jsx|css, src/styles/*, index.html)
- mappe le fichier vers la/les page(s) à capturer
- prend les screenshots (firefox headless, base = dev server 5173 ou dist statique
  4180 via scripts/serve-dist.js ; localhost est réécrit en IP conteneur) dans
  devlog/screenshots/ avec un throttle (pas 2 shots de la même page en <30s)
- loggue un rappel ⚠️ dans devlog/LOG.md
- écrit un message de rappel sur stdout (vu par l'agent)

Toujours exit 0 (ne casse jamais la chaîne de hooks).
"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEVLOG = ROOT / "devlog"
SHOTS = DEVLOG / "screenshots"
LOG = DEVLOG / "LOG.md"
STATE = DEVLOG / ".shot-state.json"
DEV_URL = os.environ.get("DEVLOG_DEV_URL", "http://localhost:5173")

def _host_ip():
    try:
        out = subprocess.run(["hostname", "-I"], capture_output=True, text=True).stdout.split()
        return out[0] if out else None
    except Exception:
        return None


def resolve_dev_url(url):
    """Firefox headless de ce sandbox ne joint pas le loopback :
    localhost/127.0.0.1 sont réécrits en IP du conteneur."""
    ip = _host_ip()
    if not ip:
        return url
    return re.sub(r"^(https?://)(localhost|127\.0\.0\.1)", lambda m: m.group(1) + ip, url, flags=re.IGNORECASE)


DEV_URL = resolve_dev_url(DEV_URL)
DIST_URL = resolve_dev_url(os.environ.get("DEVLOG_DIST_URL", "http://localhost:4180"))
THROTTLE_S = 30

PAGES = {
    "dashboard": "/",
    "calendar": "/calendar",
    "symptoms": "/symptoms",
    "stats": "/stats",
    "settings": "/settings",
}
ALL_PAGES = list(PAGES.values())

UI_PATTERN = re.compile(r"(src/(components|pages)/.+\.(jsx|css)$|src/styles/.+\.css$|index\.html$|src/main\.jsx$|src/App\.jsx$)")
PATH_FIELDS = ("file_path", "path", "filename")
SKIP_MARKERS = ("devlog/", "events/", ".vibe/", "node_modules", "android/", "dist/")


def ts() -> str:
    return datetime.now(timezone.utc).isoformat().replace(":", "-").replace(".", "-")[:19]


def git_info() -> str:
    try:
        branch = subprocess.run(["git", "branch", "--show-current"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
        sha = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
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
        print(f"ui_shot_hook: {exc}", file=sys.stderr)


def find_paths(obj, found: list) -> None:
    if isinstance(obj, dict):
        for key, value in obj.items():
            if key in PATH_FIELDS and isinstance(value, str) and value.strip():
                found.append(value.strip())
            else:
                find_paths(value, found)
    elif isinstance(obj, list):
        for item in obj:
            find_paths(item, found)


def urls_for(paths: list) -> list:
    """Mappe les fichiers modifiés vers les pages à capturer."""
    urls = []
    for p in paths:
        low = p.lower()
        if any(k in low for k in ("styles/", "navbar", "app.jsx", "index.html", "main.jsx")):
            return ALL_PAGES  # fichier global -> toutes les pages
        for key, url in PAGES.items():
            if key in low:
                urls.append(url)
                break
        else:
            if "components/" in low or "pages/" in low:
                urls.append("/")
    # dédoublonne en gardant l'ordre
    seen = set()
    return [u for u in urls if not (u in seen or seen.add(u))]


def pick_base_url() -> str | None:
    """Retourne la première base qui répond : dev server (5173) puis dist statique (4180)."""
    for base in (DEV_URL, DIST_URL):
        try:
            urllib.request.urlopen(base, timeout=2)
            return base
        except Exception:
            continue
    return None


def load_state() -> dict:
    try:
        return json.loads(STATE.read_text(encoding="utf-8"))
    except Exception:
        return {}


def save_state(state: dict) -> None:
    try:
        STATE.write_text(json.dumps(state), encoding="utf-8")
    except Exception:
        pass


def take_shot(url_path: str, dest: Path, base: str) -> bool:
    profile = tempfile.mkdtemp(prefix="devlog-ui-")
    try:
        # "timeout 45" borne dure externe : firefox est tué quoi qu'il arrive
        subprocess.run(
            ["timeout", "45", "firefox", "--headless", "--profile", profile, "--screenshot", str(dest),
             "--window-size=390,844", base + url_path],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=55,
        )
        return dest.exists() and dest.stat().st_size > 1000
    except Exception as exc:
        print(f"ui_shot_hook shot: {exc}", file=sys.stderr)
        return False
    finally:
        shutil.rmtree(profile, ignore_errors=True)
        try:
            subprocess.run(["pkill", "-f", "/usr/lib/firefox/firefox"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except Exception:
            pass


def main() -> int:
    reminder = ""
    try:
        payload = json.load(sys.stdin)
        paths: list = []
        find_paths(payload, paths)
        ui_paths = [p for p in paths if UI_PATTERN.search(p) and not any(m in p.lower() for m in SKIP_MARKERS)]
        if not ui_paths:
            return 0

        urls = urls_for(ui_paths)
        if not urls:
            return 0

        append_log(
            f"- [{ts()}] `{git_info()}` ⚠️ **UI modifiée** (`{', '.join(ui_paths)}`) → vérification visuelle recommandée"
        )

        base = pick_base_url()
        if not base:
            append_log(f"- [{ts()}] ⚠️ aucun serveur up (dev {DEV_URL} / dist {DIST_URL}) → screenshots sautés")
            reminder = (
                f"⚠️ UI modifiée ({', '.join(ui_paths)}) mais aucun serveur ne répond : "
                "lance `npm run dev` (5173) ou `npm run build && node scripts/serve-dist.js 4180`, "
                "puis refais un screenshot (`npm run devlog -- shot <nom> http://localhost:4180/...`)."
            )
            print(reminder)
            return 0

        state = load_state()
        now = time.time()
        taken = []
        for u in urls:
            if now - state.get(u, 0) < THROTTLE_S:
                continue
            SHOTS.mkdir(parents=True, exist_ok=True)
            page = u.strip("/") or "dashboard"
            dest = SHOTS / f"{ts()}-uifix-{page}.png"
            if take_shot(u, dest, base):
                state[u] = now
                taken.append((u, dest.name))
        save_state(state)

        if taken:
            listing = ", ".join(f"`{u}` → screenshots/{n}" for u, n in taken)
            append_log(f"- [{ts()}] `{git_info()}` 📸 **screenshots auto après modif UI** : {listing}")
            reminder = (
                f"📸 UI modifiée ({', '.join(ui_paths)}) : {len(taken)} screenshot(s) auto pris "
                f"({', '.join(u for u, _ in taken)}). Regarde-les dans devlog/screenshots/ / devlog/index.html "
                "et ajuste le CSS si le rendu ne va pas."
            )
        else:
            reminder = f"⚠️ UI modifiée ({', '.join(ui_paths)}) — screenshots throttlés (pris il y a <{THROTTLE_S}s),pense à vérifier le rendu."
        print(reminder)
    except Exception as exc:
        print(f"ui_shot_hook: {exc}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
