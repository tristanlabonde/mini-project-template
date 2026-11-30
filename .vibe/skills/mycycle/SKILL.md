---
name: mycycle
description: Use this skill whenever the user talks about their menstrual cycle, periods, symptoms, ovulation, fertility window, or asks to log / read / predict cycle data in this project. MyCycle ships a React web app (npm run dev) and a Node CLI (npm run cli) that share the same business logic in src/utils/ — agents must use the CLI to read or write cycle data.
---

# MyCycle — suivi de cycle menstruel (web + CLI)

MyCycle est une app de suivi de cycle menstruel. Dans ce projet il y a **deux interfaces** :

- **Web** : app React/Vite (`npm run dev` → http://localhost:5173), données en `localStorage`
- **CLI** : `cli/mycycle.js` (Node, aucun dépendance externe), données dans un fichier JSON

👉 **Règle d'or : quand un agent doit lire ou écrire des données de cycle, il passe
obligatoirement par la CLI** (le `localStorage` du navigateur n'est pas accessible
depuis un script). La CLI et le web partagent exactement la même logique métier
(`src/utils/cycle.js`, `src/utils/dates.js`, `src/utils/storage.js`).

## Lancer la CLI

Toujours depuis la racine du projet :

```bash
npm run cli -- <commande> [options]
# ou directement :
node cli/mycycle.js <commande> [options]
```

Options globales (toutes les commandes) :

| Option | Effet |
|---|---|
| `--json` | sortie JSON brute sur stdout (à parser, jamais de texte mélangé) |
| `--file <chemin>` | fichier de données à utiliser (défaut : `~/.mycycle/data.json`) |

## Commandes essentielles

```bash
npm run cli -- today --json                 # jour du cycle, phase, symptômes du jour, prédictions
npm run cli -- predict --json               # prochaines règles, ovulation, fenêtre fertile
npm run cli -- add-period --start 2026-11-27 [--end 2026-11-30] [--flow medium]
npm run cli -- add-symptom --date 2026-11-27 --type cramps --severity severe --notes "..."
npm run cli -- list periods --json          # périodes avec leurs id
npm run cli -- list symptoms --json         # symptômes avec leurs id
npm run cli -- list symptom-types --json    # catalogue des types de symptômes connus
npm run cli -- stats --json                 # moyennes, régularité, symptômes fréquents
npm run cli -- edit-period <id> --end 2026-11-30
npm run cli -- delete-period <id>
npm run cli -- delete-symptom <id>
npm run cli -- export --out data.json       # export JSON (même format que l'export web)
npm run cli -- import data.json             # import JSON (remplace les données)
npm run cli -- reset --yes                  # supprime tout
npm run cli -- help                         # aide complète
```

Référence détaillée (toutes les commandes, options, exemples) : `references/commands.md`

## Règles à respecter impérativement

1. **Lire avant d'écrire** : lancer `today --json` (ou `list ... --json`) pour connaître
   l'état courant avant toute modification.
2. **Dates au format strict `YYYY-MM-DD`** en heure locale (ex: `2026-11-27`).
   La date du jour s'obtient avec `date +%F`.
3. **Valeurs contrôlées** :
   - `--flow` : `light | medium | heavy | spotting`
   - `--severity` : `mild | medium | severe`
   - `--type` (symptôme) : id du catalogue, obtenu via `list symptom-types --json`
     (ex: `cramps`, `headache`, `fatigue`, `mood_swings`…)
4. **Codes de sortie** : `0` = OK · `1` = commande inconnue · `2` = erreur de
   validation (message lisible sur stderr, ex: date invalide, `--end` avant `--start`).
5. **Ids** : les commandes `edit-*` / `delete-*` prennent l'`id` affiché par
   `list periods --json` / `list symptoms --json`.
6. **Interopérabilité web ↔ CLI** : le fichier JSON de la CLI a exactement le même
   schéma que l'export de l'app web (Paramètres > Données). On peut donc importer
   un export du navigateur dans la CLI et réciproquement.

## Workflows typiques

| Demande utilisateur | Commande |
|---|---|
| « Où en est mon cycle ? » | `npm run cli -- today --json` |
| « Mes prochaines règles c'est quand ? » | `npm run cli -- predict --json` |
| « Mes règles ont commencé aujourd'hui » | `npm run cli -- add-period --start $(date +%F)` |
| « J'ai mal au ventre » | `npm run cli -- add-symptom --date $(date +%F) --type cramps --severity medium` |
| « Montre-moi mes symptômes » | `npm run cli -- list symptoms --json` |
| « Quelles sont mes stats ? » | `npm run cli -- stats --json` |

## Fichiers utiles du projet

- `PLANNING.md` — fonctionnalités et planning
- `README.md` — section « Utilisation en ligne de commande (CLI / agent) »
- `src/utils/cycle.js` — logique métier (phases, prédictions, stats), en lecture seule
- `cli/mycycle.js` — code source de la CLI
