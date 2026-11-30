# Référence complète des commandes MyCycle CLI

Lancer depuis la racine du projet : `npm run cli -- <commande>` ou `node cli/mycycle.js <commande>`.

Options globales : `--json` (sortie JSON), `--file <chemin>` (défaut `~/.mycycle/data.json`).

## Commandes

| Commande | Usage | Description |
|---|---|---|
| `help` | `help` | Aide résumée |
| `today` | `today [--json]` | Date, jour du cycle, phase du jour (+ nom/icône), règles en cours ?, symptômes du jour, prédictions |
| `predict` | `predict [--json]` | Prochaines règles, ovulation, fenêtre fertile (+ jours restants). Erreur si aucune période |
| `add-period` | `add-period --start YYYY-MM-DD [--end YYYY-MM-DD] [--flow F] [--json]` | Enregistre une période. `--start` ≤ aujourd'hui, `--end` ≥ `--start`. Warning (non bloquant) si chevauchement |
| `edit-period` | `edit-period <id> [--start ...] [--end ...] [--flow ...] [--json]` | Modifie une période existante |
| `delete-period` | `delete-period <id> [--json]` | Supprime une période |
| `add-symptom` | `add-symptom --date YYYY-MM-DD --type <id> [--severity S] [--notes "..."] [--json]` | Enregistre un symptôme (`--severity` défaut `medium`) |
| `delete-symptom` | `delete-symptom <id> [--json]` | Supprime un symptôme |
| `list` | `list periods\|symptoms\|symptom-types [--json]` | Liste les périodes (triées, avec id), les symptômes (plus récent d'abord, avec id), ou le catalogue des types de symptômes |
| `stats` | `stats [--json]` | Moyennes (cycle, règles), régularité, intervalles entre cycles, stats symptômes (total, par type, plus fréquents) |
| `export` | `export [--out fichier.json]` | Export JSON complet (stdout si `--out` absent) — même schéma que l'export web |
| `import` | `import <fichier.json> [--json]` | Remplace les données par le contenu du fichier (normalisé) |
| `reset` | `reset --yes` | Supprime le fichier de données (confirmation `--yes` obligatoire) |

## Valeurs contrôlées

- **Flux** (`--flow`) : `light` (Léger), `medium` (Normal), `heavy` (Abondant), `spotting` (Spotting)
- **Sévérité** (`--severity`) : `mild` (Léger), `medium` (Modéré), `severe` (Sévère)
- **Types de symptômes** (`--type`) : ids du catalogue `list symptom-types`, ex. :
  - Physique : `cramps`, `backache`, `headache`, `fatigue`, `bloating`, `breast_tenderness`, `nausea`, `acne`
  - Émotionnel : `mood_swings`, `anxiety`, `irritability`, `sadness`, `stress`, `happy`, `energetic`, `calm`
  - Autre : `high_libido`, `low_libido`, `food_cravings`, `sleep_issues`, `digestive_issues`, `other`

## Codes de sortie

- `0` : succès
- `1` : commande inconnue
- `2` : erreur de validation (date invalide, option requise manquante, valeur hors liste, id introuvable, fichier illisible…). Le message d'erreur est sur stderr.

## Schéma du fichier de données (`~/.mycycle/data.json` ou export web)

```json
{
  "periods": [
    { "id": "...", "startDate": "2026-11-24", "endDate": "2026-11-28|null", "flowLevel": "medium", "createdAt": "ISO" }
  ],
  "symptoms": [
    { "id": "...", "date": "2026-11-27", "type": "cramps", "severity": "severe", "notes": "...", "createdAt": "ISO" }
  ],
  "settings": { "averageCycleLength": 28, "averagePeriodLength": 5, "lastPeriodStart": null, "notificationsEnabled": true, "darkMode": false }
}
```

`flowLevel` et `severity` sont stockés en **minuscules** (les anciennes valeurs en
majuscules sont normalisées à la lecture).

## Exemples concrets

```bash
# Journée type : consulter puis enregistrer
npm run cli -- today --json
npm run cli -- add-symptom --date $(date +%F) --type headache --severity mild --json

# Début de règles aujourd'hui, fin prévue dans 4 jours
npm run cli -- add-period --start $(date +%F) --end $(date -d "+4 days" +%F) --flow heavy

# Pipeline agent : récupérer les prédictions en JSON et les exploiter
npm run cli -- predict --json | jq '.daysUntilNextPeriod'

# Synchroniser avec l'app web : importer l'export du navigateur
npm run cli -- import ~/Téléchargements/mycycle-export-2026-11-27.json
npm run cli -- stats --json
```
