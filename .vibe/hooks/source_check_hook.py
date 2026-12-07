#!/usr/bin/env python3
"""Hook post_tool "source-check" : rappelle automatiquement de SOURCER tout
contenu de santé ajouté ou modifié dans src/ ou cli/.

- détecte les éditions de fichiers src/**/*.js(x) et cli/*.js (hors tests)
- scanne le contenu édité du payload (new_string / content / text / diff...)
  pour des termes de santé (ovulation, fertile, SPM, hormone, grossesse...)
- si un terme est trouvé SANS qu'une source accompagne l'édition (aucune URL
  http, ou pas de référence à SOURCES / PHASE_INFO / HEALTH_SOURCES /
  PREDICTION_NOTE), écrit un rappel sur stdout (vu par l'agent) et loggue
  dans devlog/LOG.md
- toujours exit 0 (ne casse jamais la chaîne de hooks)
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEVLOG = ROOT / "devlog"
LOG = DEVLOG / "LOG.md"

# Fichiers dont on surveille le contenu éducatif
TARGET_PATTERN = re.compile(r"^(src/|cli/).+\.(js|jsx)$")
SKIP_MARKERS = ("node_modules", "devlog/", "events/", ".vibe/", "android/", "dist/", ".test.js")

# Termes de santé : contenu affirmatif/éducatif qui doit être sourcé
HEALTH_TERMS = re.compile(
    r"(ovulation|fen[êe]tre fertile|fertile|f[ée]cond|spermatozo[ïi]de|SPM|syndrome pr[ée]menstruel|"
    r"pr[ée]menstruel(le)?|hormone|progest[ée]rone|[œoe]strog[èe]ne|corps jaune|glaire cervicale|"
    r"grossesse|contraception|dysm[ée]norrh[ée]e|endom[èe]tre|muqueuse ut[ée]rine|cycle menstruel|"
    r"r[èe]gles (sont|durent|arrivent)|jour 1 du cycle|14 jours avant)",
    re.IGNORECASE,
)

# Signes qu'une source accompagne déjà l'édition
SOURCE_PATTERN = re.compile(r"(https?://\S+|SOURCES\.|PHASE_INFO|HEALTH_SOURCES|PREDICTION_NOTE|MEDICAL_DISCLAIMER)")

# Domaines blacklistés (organismes à scandales documentés, ex. Merck/Vioxx).
# La liste source est BLOCKED_SOURCE_DOMAINS dans src/constants/cycle.js ;
# FALLBACK_BLOCKED sert de secours si le fichier est illisible.
FALLBACK_BLOCKED = ("msdmanuals.com", "merck.com", "purduepharma.com")
CONSTANTS_FILE = ROOT / "src" / "constants" / "cycle.js"


def blocked_domains() -> tuple:
    try:
        text = CONSTANTS_FILE.read_text(encoding="utf-8")
        m = re.search(r"BLOCKED_SOURCE_DOMAINS\s*=\s*\[(.*?)\]", text, re.DOTALL)
        if m:
            found = tuple(re.findall(r"['\"]([^'\"]+)['\"]", m.group(1)))
            if found:
                return found
    except Exception:
        pass
    return FALLBACK_BLOCKED

PATH_FIELDS = ("file_path", "path", "filename")
TEXT_FIELDS = ("new_string", "content", "text", "diff", "arguments", "code", "command")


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
        print(f"source_check_hook: {exc}", file=sys.stderr)


def walk(obj, paths: list, texts: list) -> None:
    if isinstance(obj, dict):
        for key, value in obj.items():
            if key in PATH_FIELDS and isinstance(value, str) and value.strip():
                paths.append(value.strip())
            elif isinstance(value, str) and key in TEXT_FIELDS and len(value) > 20:
                texts.append(value)
            else:
                walk(value, paths, texts)
    elif isinstance(obj, list):
        for item in obj:
            walk(item, paths, texts)


def main() -> int:
    try:
        payload = json.load(sys.stdin)
        paths: list = []
        texts: list = []
        walk(payload, paths, texts)

        target = [
            p for p in paths
            if TARGET_PATTERN.search(p) and not any(m in p for m in SKIP_MARKERS)
        ]
        if not target:
            return 0

        edited_text = "\n".join(texts)
        files = ", ".join(target)

        # Domaine blacklisté (organisme à scandale) = jamais une source valide :
        # on bloque AVANT tout, même sans terme de santé dans l'édition.
        for d in blocked_domains():
            if d in edited_text.lower():
                append_log(
                    f"- [{ts()}] `{git_info()}` 🚫 **Domaine source blacklisté** `{d}` dans `{files}` "
                    "→ organisme à scandale documenté (voir BLOCKED_SOURCE_DOMAINS), à remplacer par une "
                    "institution publique indépendante (NHS, Ameli, Santé publique France, INSERM)"
                )
                print(
                    f"🚫 Domaine blacklisté `{d}` détecté dans `{files}` : organisme à scandale documenté "
                    "(liste BLOCKED_SOURCE_DOMAINS dans src/constants/cycle.js, ex. Merck/Manuel MSD — affaire "
                    "Vioxx). Ce n'est PAS une source valide : utilise une institution publique indépendante "
                    "(NHS, Ameli.fr, Onsexprime/Santé publique France, INSERM) et vérifie l'URL en HTTP 200."
                )
                return 0

        hits = sorted(set(m.group(0).lower() for m in HEALTH_TERMS.finditer(edited_text)))
        if not hits:
            return 0

        # L'édition de la constante de sources elle-même est OK
        if any("constants/cycle.js" in p for p in target) and SOURCE_PATTERN.search(edited_text):
            return 0

        # RÈGLE DE CROISEMENT : un fait de santé citable doit être confirmé par
        # au moins 2 sources de domaines différents (hors blacklist).
        urls = re.findall(r"https?://[^\s'\"<>]+", edited_text)
        domains = {
            re.sub(r"^https?://(www\.)?", "", u).split("/")[0].lower()
            for u in urls
        } - set(blocked_domains())
        if len(domains) >= 2:
            return 0  # fait croisé par ≥2 sources indépendantes

        append_log(
            f"- [{ts()}] `{git_info()}` ⚠️ **Contenu santé insuffisamment croisé** dans `{files}` "
            f"(termes: {', '.join(hits[:5])} ; domaines vus: {', '.join(sorted(domains)) or 'aucun'}) → "
            "règle de croisement : ≥2 sources de domaines indépendants (verifiedBy) avant de citer"
        )
        print(
            f"⚠️ Contenu de santé dans `{files}` (termes: {', '.join(hits[:5])}) avec "
            f"{len(domains)} source(s) (domaines: {', '.join(sorted(domains)) or 'aucune URL'}). "
            "RÈGLE DE CROISEMENT (skill `health-sourcing`) : un fait ne peut être cité que s'il est "
            "confirmé par AU MOINS 2 sources de domaines différents, hors BLOCKED_SOURCE_DOMAINS, URLs "
            "vérifiées HTTP 200. Enregistre-les dans `verifiedBy` (src/constants/cycle.js), cite l'une "
            "d'elles via `citedSource`, affiche le croisement dans l'UI et couvre par un test "
            "(src/utils/cycle.test.js)."
        )
    except Exception as exc:
        print(f"source_check_hook: {exc}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
