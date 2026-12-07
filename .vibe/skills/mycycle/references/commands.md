# Référence des commandes MyCycle CLI

> Source de vérité : `node cli/mycycle.js --help` (résumé auto, toujours à jour).
> Ce fichier est la doc détaillée pour l'agent. Lancer depuis la racine du projet :
> `npm run cli -- <commande>` ou `node cli/mycycle.js [options globales] <commande>`.

## Options globales (AVANT la commande)

| Option | Effet |
|---|---|
| `--file <path>` | fichier de données JSON (défaut `~/.mycycle/data.json`) |
| `--json`, `-j` | sortie JSON brute (pour parser côté agent) |
| `--force`, `-f` | confirmation automatique (commandes dangereuses : `clear`) |
| `--help`, `-h` / `--version`, `-v` | aide / version |

## Commandes

| Commande | Options | Description |
|---|---|---|
| `today` | | Phase + jour du cycle aujourd'hui, règles en cours ?, symptômes du jour |
| `predict` | | Prochaines règles, ovulation, fenêtre fertile |
| `add-period` | `--start YYYY-MM-DD` (requis), `--end YYYY-MM-DD`, `--flow light\|medium\|heavy\|spotting` | Ajoute une période |
| `add-symptom` | `--date YYYY-MM-DD` (requis), `--type <id>` (requis), `--severity mild\|medium\|severe`, `--notes "..."` | Ajoute un symptôme |
| `list <type>` | `periods` ou `symptoms` | Liste les périodes ou symptômes enregistrés |
| `stats` | | Moyennes cycle/règles, régularité, stats symptômes |
| `export [file]` | | Exporte en JSON (stdout ou fichier) — même schéma que l'export web |
| `import <file>` | | Importe un JSON (remplace les données) |
| `settings` | | Affiche/modifie les paramètres |
| `clear` | nécessite `--force` | Supprime toutes les données |

## Valeurs contrôlées

- `--flow` : `light` (Léger), `medium` (Normal), `heavy` (Abondant), `spotting` (Spotting)
- `--severity` : `mild` (Léger), `medium` (Modéré), `severe` (Sévère)
- `--type` (symptôme) : ids du catalogue dans `src/constants/cycle.js` (`SYMPTOM_CATEGORIES`),
  ex. `cramps`, `headache`, `fatigue`, `mood_swings`, `sleep_issues`…

## Schéma du fichier de données

```json
{ "periods": [{ "id", "startDate", "endDate", "flowLevel", "createdAt" }],
  "symptoms": [{ "id", "date", "type", "severity", "notes", "createdAt" }],
  "settings": { "averageCycleLength", "averagePeriodLength", ... } }
```

`flowLevel`/`severity` en **minuscules**. Même schéma que l'export web
(Paramètres > Données) : interchangeables via `export`/`import`.

## Exemples

```bash
node cli/mycycle.js today
node cli/mycycle.js --json predict
node cli/mycycle.js add-period --start 2026-12-01 --end 2026-12-05 --flow medium
node cli/mycycle.js add-symptom --date 2026-12-07 --type cramps --severity severe --notes "fortes"
node cli/mycycle.js --file ./backup.json list periods
node cli/mycycle.js stats
node cli/mycycle.js export backup.json && node cli/mycycle.js --file backup.json stats
```
