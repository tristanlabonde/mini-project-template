---
name: mycycle
description: Use this skill whenever the user talks about their menstrual cycle, periods, symptoms, ovulation, fertility window, or asks to log / read / predict cycle data in this project. MyCycle ships a React web app (npm run dev) and a Node CLI (npm run cli) that share the same business logic in src/utils/ — agents must use the CLI to read or write cycle data.
---

# MyCycle — suivi de cycle menstruel (web + CLI)

MyCycle est une app de suivi de cycle menstruel. Dans ce projet il y a **deux interfaces** :

- **Web** : app React/Vite (`npm run dev` → écoute sur 0.0.0.0:5173 grâce à `--host`, données en `localStorage`).
  Pour les screenshots headless (firefox ne joint pas le loopback ici), servir le build :
  `npm run build` + `node scripts/serve-dist.js 4180` puis `npm run devlog -- shot <nom> http://localhost:4180/...`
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
node cli/mycycle.js [options globales] <commande> [options]
```

> ⚠️ Les **options globales vont AVANT la commande** : `node cli/mycycle.js --json today`

Options globales :

| Option | Effet |
|---|---|
| `--json`, `-j` | sortie JSON brute sur stdout (à parser, jamais de texte mélangé) |
| `--file <chemin>` | fichier de données à utiliser (défaut : `~/.mycycle/data.json`) |
| `--force`, `-f` | confirmation auto pour les commandes dangereuses (`clear`) |
| `--help`, `-h` | aide complète (liste auto des commandes — toujours à jour) |

## Commandes (10 — voir `node cli/mycycle.js --help`)

```bash
npm run cli -- today                        # phase + jour du cycle aujourd'hui, symptômes du jour
npm run cli -- --json predict               # prochaines règles, ovulation, fenêtre fertile (JSON)
npm run cli -- add-period --start 2026-12-07 [--end 2026-12-11] [--flow medium]
npm run cli -- add-symptom --date 2026-12-07 --type cramps --severity severe --notes "..."
npm run cli -- list periods                 # ou: list symptoms
npm run cli -- stats                        # moyennes, régularité, symptômes fréquents
npm run cli -- export backup.json           # export JSON (même schéma que l'export web)
npm run cli -- import backup.json           # import JSON (remplace les données)
npm run cli -- settings                     # affiche/modifie les paramètres
npm run cli -- --force clear                # supprime TOUTES les données (dangereux)
```

Référence détaillée (options de chaque commande, schéma JSON, exemples) :
`references/commands.md`. Édition/suppression d'une entrée = UI web uniquement
(pas de commande edit/delete dans la CLI).

## Règles à respecter impérativement

1. **Lire avant d'écrire** : lancer `--json today` (ou `list periods`) pour connaître
   l'état courant avant toute modification.
2. **Dates au format strict `YYYY-MM-DD`** en heure locale (ex: `2026-12-07`).
   La date du jour s'obtient avec `date +%F`.
3. **Valeurs contrôlées** :
   - `--flow` : `light | medium | heavy | spotting`
   - `--severity` : `mild | medium | severe`
   - `--type` (symptôme) : id du catalogue `SYMPTOM_CATEGORIES` dans
     `src/constants/cycle.js` (ex: `cramps`, `headache`, `fatigue`, `mood_swings`…)
4. **Codes de sortie** : `0` = OK · `1` = commande inconnue / confirmation manquante
   (message sur stderr).
5. **Interopérabilité web ↔ CLI** : le fichier JSON de la CLI a exactement le même
   schéma que l'export de l'app web (Paramètres > Données). On peut donc importer
   un export du navigateur dans la CLI et réciproquement.
6. **Chevauchement de périodes interdit (bloquant)** : `add-period` refuse
   (exit 1) toute période qui chevauche une période existante — même règle dans
   l'app web (bouton « Mes règles commencent aujourd'hui » désactivé si des
   règles couvrent déjà aujourd'hui, modale PeriodTracker bloque le submit).
   Ne jamais cumuler de périodes sur un même jour (ça fausse les prédictions).
7. **Contenu de santé = sourcé** : toute information médicale/éducative ajoutée ou
   modifiée (phases du cycle, ovulation, fenêtre fertile, SPM, prédictions,
   symptômes expliqués…) doit être accompagnée d'une source fiable vérifiée —
   charge le skill **`health-sourcing`** (`.vibe/skills/health-sourcing/SKILL.md`) :
   source déclarée dans `SOURCES` (`src/constants/cycle.js`, URL vérifiée HTTP 200),
   lien « Source : … » affiché dans l'UI à côté du texte, test ajouté dans
   `src/utils/cycle.test.js`. Le hook `source-check-post-tool` rappelle cette règle
   automatiquement à chaque édition concernée.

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
