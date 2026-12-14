# MyCycle - Application de suivi du cycle menstruel

MyCycle est une application web **et une CLI Node.js** inspirée de Flo, conçue pour vous aider à suivre votre cycle menstruel, enregistrer vos symptômes et obtenir des insights personnalisés sur votre santé.

> 📋 **Planning du projet** : Voir [PLANNING.md](./PLANNING.md) pour les fonctionnalités détaillées, le planning jour par jour et l'état d'avancement.

> 📝 **Rapport de projet** : Voir [report.md](./report.md) pour la réflexion sur le processus de travail.

## 🚀 Fonctionnalités

### 📅 Suivi du cycle menstruel
- ✅ Enregistrez vos périodes avec date de début et de fin
- ✅ **Bouton rapide** "Mes règles commencent aujourd'hui" dans l'accueil
- ✅ Suivi du niveau de flux (léger, normal, abondant, spotting)
- ✅ **Édition et suppression** des périodes existantes
- ✅ Prédiction des prochaines règles
- ✅ Prédiction de l'ovulation et de la fenêtre fertile
- ✅ Compte à rebours "dans X jours"
- ✅ Jour du cycle (J1 = 1er jour des règles)
- ✅ Avertissement de chevauchement de périodes

### 💭 Journal des symptômes
- ✅ Enregistrez vos symptômes physiques et émotionnels
- ✅ Suivi de l'intensité (léger, modéré, sévère)
- ✅ Ajout de notes personnalisées
- ✅ Catégorisation des symptômes
- ✅ Filtres par catégorie + recherche textuelle
- ✅ **Édition et suppression** des symptômes

### 📊 Statistiques et insights
- ✅ Durée moyenne du cycle et des règles
- ✅ Analyse de la régularité du cycle
- ✅ Statistiques des symptômes par type et par phase
- ✅ Répartition des phases du cycle
- ✅ Historique des cycles
- ✅ Insights textuels personnalisés

### 📆 Calendrier
- ✅ Calendrier mensuel avec codes couleur par phase
- ✅ Navigation mois précédent/suivant + sélecteur de mois
- ✅ Bouton "Aujourd'hui" pour revenir à la date actuelle
- ✅ Détail du jour (période, symptômes, phase)
- ✅ Ajout rapide période/symptôme depuis le jour sélectionné
- ✅ Semaine commençant lundi

### ⚙️ Paramètres
- ✅ Réglage manuel des durées moyennes (cycle, règles)
- ✅ **Export / Import JSON** des données
- ✅ Réinitialisation des données (avec confirmation)
- ✅ Toggle mode sombre (à câbler)
- ⏳ Onboarding premier lancement

### 🎨 Interface intuitive
- Calendrier interactif avec indication des phases
- Navigation par onglets (Accueil, Calendrier, Symptômes, Statistiques, Paramètres)
- Design moderne avec 5 phases de cycle colorées
- Actions rapides dans l'accueil
- Dernière période affichée avec détails
- Symptômes récents visibles

## 🖥️ Installation (Application Web)

### Prérequis
- Node.js 18+ (recommandé : 20+)
- npm ou yarn

### Étapes

1. Clonez ce dépôt :
```bash
cd /home/debian/my_cycle
```

2. Installez les dépendances :
```bash
cd mycycle
npm install
```

3. Lancez l'application en développement :
```bash
npm run dev
```

4. Ouvrez votre navigateur à l'adresse :
```
http://localhost:5173
```

5. Pour build en production :
```bash
npm run build
```

## 💻 CLI Node.js (Utilisable par un agent)

La CLI permet d'interagir avec MyCycle **directement depuis un terminal**, en utilisant la même logique métier que l'application web. Parfaite pour les agents ou l'automatisation.

### Installation de la CLI

```bash
# Depuis la racine du projet
cd /home/debian/miniproj/mini-project-template

# La CLI est déjà incluse, utilisez-la directement :
node cli/mycycle.js <commande> [options]
```

### Commandes disponibles

| Commande | Description | Exemple |

| Commande | Description | Exemple |
|----------|-------------|---------|
| `today` | Affiche les informations du jour (phase, prédictions, symptômes) | `node cli/mycycle.js today` |
| `predict` | Affiche les prédictions (prochaines règles, ovulation, fenêtre fertile) | `node cli/mycycle.js predict` |
| `add-period` | Ajoute une période | `node cli/mycycle.js add-period --start 2026-11-27 --end 2026-12-01 --flow medium` |
| `add-symptom` | Ajoute un symptôme | `node cli/mycycle.js add-symptom --date 2026-11-29 --type crampes --severity moderate --notes "forces crampes"` |
| `list` | Liste toutes les périodes et symptômes | `node cli/mycycle.js list` |
| `list periods` | Liste uniquement les périodes | `node cli/mycycle.js list periods` |
| `list symptoms` | Liste uniquement les symptômes | `node cli/mycycle.js list symptoms` |
| `stats` | Affiche les statistiques (durées moyennes, régularité) | `node cli/mycycle.js stats` |
| `export` | Exporte les données au format JSON | `node cli/mycycle.js export --file ~/mycycle_backup.json` |
| `import` | Importe des données depuis un fichier JSON | `node cli/mycycle.js import --file ~/mycycle_backup.json` |

### Options globales

| Option | Description | Valeur par défaut |
|--------|-------------|-------------------|
| `--file, -f` | Chemin vers le fichier de données JSON | `~/.mycycle/data.json` |
| `--help, -h` | Affiche l'aide | - |
| `--version, -v` | Affiche la version | - |

### Exemples complets

```bash
# Ajouter une période qui commence aujourd'hui
node cli/mycycle.js add-period --start $(date +%Y-%m-%d)

# Ajouter un symptôme avec sévérité élevée
node cli/mycycle.js add-symptom --date 2026-11-29 --type migraines --severity severe

# Exporter les données vers un fichier personnalisé
node cli/mycycle.js export --file /tmp/mycycle_data.json

# Importer des données depuis un export web
node cli/mycycle.js import --file ~/Téléchargements/mycycle_export.json

# Voir les informations du jour
node cli/mycycle.js today

# Voir toutes les statistiques
node cli/mycycle.js stats
```

### Stockage CLI

La CLI stocke les données dans un fichier JSON local (par défaut : `~/.mycycle/data.json`). **Ce fichier utilise le même format que l'export web**, ce qui permet :
- D'exporter depuis l'app web et d'importer dans la CLI
- D'exporter depuis la CLI et d'importer dans l'app web
- D'avoir une interchangeabilité totale entre les deux interfaces

## 🌐 Site annexe de métadonnées (`npm run site`)

Un petit site statique autonome est généré dans `site/index.html` par `site/generate.js`. Il est **toujours à jour** car tout est analysé en direct à chaque génération :

- 🧪 **Tests** : exécution réelle de `npm test` (pass/fail/suites + fichiers de test)
- 💻 **CLI** : commandes et options parsées depuis `node cli/mycycle.js --help`
- 🏗️ **Architecture** : arborescence réelle de `src/` et de la racine
- 🗓️ **Planning** : backlog de `PLANNING.md` parsé (fonctionnalités faites/à faire avec priorités)
- 🤖 **Sous-agents** : liste des `.vibe/agents/*.toml` · 🌿 derniers commits git

Régénérer après chaque changement : `npm run site`, puis ouvrir `site/index.html` dans un navigateur.

## 🤖 Sous-agents de test comparatif CLI ↔ Web (`.vibe/agents/`)

Deux sous-agents Vibe réutilisables sont définis dans `.vibe/agents/` pour vérifier que la CLI et l'interface web produisent des résultats identiques sur les mêmes scénarios :

- **`testeur-cli`** (`.vibe/agents/testeur-cli.toml`) : exécute les scénarios via `node cli/mycycle.js --file <fichier isolé> --json`
- **`testeur-ui`** (`.vibe/agents/testeur-ui.toml`) : exécute les mêmes scénarios via la couche interface (localStorage shimé + `src/utils/*` + logique `CycleContext`)

Chaque agent retourne un rapport JSON normalisé (champs volatils `id`/`createdAt` retirés) permettant la comparaison champ par champ. Scénarios par défaut intégrés dans leurs instructions ; d'autres scénarios peuvent être fournis dans le message de lancement.

Lancement (depuis une session Vibe, dossier du projet trusté) : spawn avec `config_name = "testeur-cli"` / `"testeur-ui"`. Les agents projet sont chargés au démarrage de la session : relancer Vibe après ajout/modification d'un fichier `.vibe/agents/*.toml`.

## 🎯 Utilisation de l'application Web

### Accueil (Dashboard)
- **Actions rapides** : 3 boutons pour un accès rapide
  - 🩸 **Mes règles commencent aujourd'hui** - Crée une période commençant à la date du jour
  - 📅 **Enregistrer une période** - Ouvre la modale pour ajouter/modifier/supprimer une période
  - 💭 **Ajouter un symptôme** - Ouvre la modale pour ajouter un symptôme
- **Phase du jour** : Affiche la phase actuelle du cycle (Menstruation, Folliculaire, Ovulation, Lutéale, Pré-menstruel)
- **Prédictions** : Affiche les dates prévues pour les prochaines règles, ovulation et fenêtre fertile
- **Dernière période** : Affiche la période la plus récente avec sa durée
- **Symptômes récents** : Affiche les 3 derniers symptômes enregistrés

### Calendrier
- Navigation mois par mois avec flèches ou sélecteur
- Bouton "Aujourd'hui" pour revenir à la date actuelle
- Codes couleur pour chaque phase du cycle
- Cliquez sur un jour pour voir ses détails (périodes, symptômes, phase)
- Ajout rapide d'une période ou d'un symptôme depuis un jour sélectionné

### Symptômes
- Liste complète de tous vos symptômes
- Filtres par catégorie (physique, émotionnel, autres)
- Recherche textuelle
- Tri par date
- Ajout, édition et suppression de symptômes

### Statistiques
- Durée moyenne du cycle et des règles
- Régularité du cycle
- Répartition des phases du cycle
- Historique des cycles (graphique)
- Top symptômes par phase
- Insights personnalisés

### Paramètres
- **Paramètres du cycle** : Durées moyennes (cycle, règles) pour améliorer les prédictions
- **Données** : Export JSON, Import JSON, Réinitialisation
- **Apparence** : Toggle mode sombre (en développement)

## 🤖 Skill Vibe pour les agents

Une **Skill Vibe** est disponible dans `skills/mycycle/SKILL.md` pour permettre à un agent Mistral Vibe d'utiliser la CLI MyCycle.

### À quoi ça sert ?

La skill explique à l'agent :
- Quand utiliser la CLI MyCycle
- Comment utiliser chaque commande
- Quels paramètres fournir
- Comment interpréter les résultats
- Les bonnes pratiques (fichier de données, format des dates, etc.)

### Utilisation par un agent

L'agent peut :
```
- Lire les données de cycle de l'utilisateur via la CLI
- Ajouter des périodes ou symptômes pour l'utilisateur
- Exporter/importer des données
- Faire des prédictions
- Générer des statistiques
```

### Structure de la skill

La skill contient :
- **Contexte** : Présentation du projet et de la CLI
- **Capacités** : Liste des commandes disponibles avec descriptions
- **Instructions** : Comment et quand utiliser chaque commande
- **Exemples** : Cas d'usage concrets
- **Bonnes pratiques** : Gestion des données, formats, erreurs

### Activation

Pour qu'un agent utilise cette skill, placez le dossier `skills/mycycle/` dans le projet et référencez-le dans le `AGENTS.md` ou trustez le dossier.

## 🎨 Direction artistique « Warm Safe Place »

Identité chaude et accueillante, pensée pour une app de suivi de cycle :

- **Palette** dérivée de palettes chaudes publiées et vérifiées (colordrop.io
  palettes « Warm Peach » #55288 et « Warm Terracotta » #38297, et
  thebrandalchemists.com « soulful/boho 2025 ») : crème pêche `#fbf1e6`,
  terracotta `#eb7a5a` (couleur principale), cacao `#5c3a2a` (texte), sauge
  `#7f9a83`, miel `#d9a05b`. Thème sombre « cacao » `#241811`.
  Les 5 couleurs de phases et les choix de couleur principale (Paramètres) suivent
  la même gamme chaude (`PRIMARY_COLORS` dans `src/constants/cycle.js`).
- **Typographie** : Fraunces (titres, serif chaleureux) + Nunito (texte, sans
  arrondie douce), **self-hostées** dans `public/fonts/` + `public/fonts.css`
  (aucun appel réseau externe → fonctionne offline, APK comprise, et ne bloque
  pas les rendus headless).
- **Icônes** : plus d'emoji — composant `src/components/Icon/Icon.jsx` (SVG inline
  style feather, `stroke: currentColor`), pastilles rondes assorties
  (`color-mix(in srgb, currentColor 13%, transparent)`), ombres chaudes
  (brun cacao), coins très arrondis.
- **Formes « fancy » et cohérentes** — plus d'ovales : les boutons, filtres,
  badges et onglet actif utilisent le token `--border-radius-chip: 12px`
  (rectangle arrondi, jamais ovale car < hauteur/2), les champs 14px, les cartes
  22–30px ; seuls les vrais cercles restent en `50%` : pastilles d'icônes,
  pastilles de couleur, points indicateurs, switch, barres de progression.
  Navbar translucide floutée (`backdrop-filter`), actions rapides en cartes chip
  horizontales avec pastille d'icône, cellules du calendrier arrondies avec
  « aujourd'hui » en pastille pleine terracotta, cartes en `border-radius-xl`.
- **Lisibilité** : `--text-secondary` assombri à `#7d5a45` (contraste ≈ 4,8:1 sur
  le fond crème), badges de sévérité/catégorie en fond clair + texte cacao (au lieu
  de blanc sur couleur), chiffres des cartes en Fraunces. Piège évité : pour
  écraser un `background: linear-gradient(...)` il faut réécrire `background:`
  (shorthand), pas `background-color` — une image de fond opaque recouvre toute
  couleur de fond.
- Tokens centralisés dans `src/styles/global.css` (`:root` + `[data-theme="dark"]`),
  couleur principale et taille de police surjectées en inline sur `<html>` par
  `ThemeContext`.

## 📓 Devlog — feedback de développement

Le projet embarque un **devlog** (`scripts/devlog.js`) pour tracer ce qui est fait et
observé en travaillant dessus. Tout est committé dans `devlog/` (visible sur Git) :

```bash
npm run devlog -- log "message"                  # ajoute une ligne à devlog/LOG.md
npm run devlog -- check build npm run build      # exécute une commande, sauve le résultat
                                                 # dans devlog/checks/<ts>-build.txt
npm run devlog -- shot dashboard http://localhost:4180/ 390 844
                                                 # screenshot headless -> devlog/screenshots/
npm run devlog -- report                         # génère devlog/index.html (galerie + logs + checks)
npm run devlog -- status                         # résumé dans le terminal
```

> 📸 **Screenshots robustes** : dans ce sandbox, firefox headless ne joint pas le
> loopback et `vite preview`/`vite dev` le bloquent. Le processus fiable est :
> `npm run build` puis `node scripts/serve-dist.js 4180` (serveur statique Node avec
> fallback SPA, lancé détaché avec `setsid`), puis `npm run devlog -- shot <nom>
> http://localhost:4180/...` — `devlog.js` réécrit automatiquement `localhost` en IP
> du conteneur, pose un **lock stale-proof** (pid:timestamp), borne chaque tir avec
> `timeout -k` et tue les `firefox-bin` orphelins avant/après. Un shot = ~1 s.

- `devlog/LOG.md` — journal de bord horodaté (branche@commit à chaque entrée)
- `devlog/screenshots/` — captures d'écran de l'UI (feedback visuel)
- `devlog/checks/` — résultats complets des commandes de vérif (build, tests, CLI…)
- `devlog/index.html` — **rapport visuel** à ouvrir dans le navigateur

### Qui fait quoi (anti-redondance)

| Mécanisme | Rôle unique | Quand l'utiliser |
|---|---|---|
| `npm run devlog -- shot <name> <url>` | screenshot **manuel** explicite → sauve direct dans `devlog/screenshots/` | quand je veux capturer une page précise |
| hook `ui-shot-post-tool` | screenshot **auto** après chaque édition de fichier UI | automatique, rien à faire |
| hook `devlog-post-tool` | **filet de sécurité** : loggue les commandes bash + copie les screenshots `firefox` faits à la main (hors `devlog/`) | automatique, récupère ce qui a été fait à la main |
| `scripts/withlog.js` (wrappé sur build/test/cli) | check **auto** à chaque `npm run` | automatique |
| `npm run devlog -- check <name> <cmd>` | check **manuel** pour une commande ponctuelle hors npm scripts | à la demande |
| `cli/mycycle.js --help` | résumé **auto** des commandes CLI (toujours à jour) | référence rapide |
| `.vibe/skills/mycycle/references/commands.md` | doc **détaillée** de la CLI pour l'agent | lecture longue |
| `.vibe/skills/mycycle/SKILL.md` | skill Vibe **CLI / données de cycle** (seul `.vibe/skills/` est découvert) | — |
| `.vibe/skills/health-sourcing/SKILL.md` | skill Vibe **sourcing obligatoire** de tout contenu de santé | — |

### Automatisation (indépendante de la mémoire de l'agent)

Le suivi ne dépend pas de l'agent qui pense à logger :

- **`scripts/withlog.js`** wrappe `build` / `test` / `preview` / `cli` dans
  `package.json` → chaque `npm run build` etc. écrit automatiquement un check
  dans `devlog/checks/` + une ligne ✅/❌ dans `LOG.md`
- **Hook Vibe `post_tool`** (`.vibe/hooks/devlog_hook.py`, row `devlog-post-tool`
  dans `.vibe/hooks.toml`) → chaque commande bash exécutée est logguée dans
  `LOG.md`, et tout screenshot `firefox --screenshot` est copié automatiquement
  dans `devlog/screenshots/`
- **Hook Vibe `post_tool` « ui-shot »** (`.vibe/hooks/ui_shot_hook.py`, row
  `ui-shot-post-tool`) → dès qu'un fichier d'UI est modifié (`.jsx`/`.css` de
  `src/components`, `src/pages`, `src/styles`, `index.html`), un **screenshot
  automatique** de la page concernée est pris dans `devlog/screenshots/`
  (fichier global → toutes les pages, throttle 30 s), un rappel ⚠️ est écrit
  dans `LOG.md` et un message de rappel est renvoyé à l'agent. La base utilisée est le
  dev server (`npm run dev`, écoute sur 0.0.0.0:5173 via `--host`) **ou**, à défaut, le
  build statique (`npm run build && node scripts/serve-dist.js 4180`) — `localhost`
  est réécrit en IP du conteneur (firefox headless ne joint pas le loopback), avec
  `timeout -k` + kill des `firefox-bin` orphelins.
- **Hook Vibe `post_tool` « source-check »** (`.vibe/hooks/source_check_hook.py`,
  row `source-check-post-tool`) → dès qu'un fichier `src/` ou `cli/` est édité
  avec du **contenu de santé** (ovulation, fertile, SPM, hormone, grossesse…)
  **sans source**, un rappel est renvoyé à l'agent + loggué dans `LOG.md` :
  appliquer le skill `.vibe/skills/health-sourcing/` (source déclarée dans
  `SOURCES` avec URL vérifiée HTTP 200, lien « Source : … » affiché dans l'UI,
  test dans `src/utils/cycle.test.js`). Le skill `health-sourcing` se charge
  aussi automatiquement dès qu'on touche à du contenu éducatif de santé.

## 📱 Version Android (branche `android-capacitor`)

L'application est portée sur Android avec **Capacitor 6** (WebView native + API
natives) :

```bash
npm install                 # inclut @capacitor/core, /android, /local-notifications
npm run build               # build web -> dist/
npx cap sync android        # copie dist/ dans android/app/src/main/assets/public
cd android && ./gradlew assembleDebug   # -> app/build/outputs/apk/debug/app-debug.apk
```

- **Notifications natives** : `@capacitor/local-notifications` — rappels planifiés
  (veille des règles prévues, jour d'ovulation) à l'heure choisie dans les réglages
  (`src/utils/notifications.js`, planificateur dans `App.jsx`). En web, fallback
  sur la Notification API du navigateur (test uniquement, pas de planification).
- **Appareil** : `appId com.mycycle.app`, minSdk 22, targetSdk 34, safe-area
  (encoches) gérée en CSS (`env(safe-area-inset-bottom)`).
- Ouvrir dans Android Studio : `npx cap open android`. Compiler une release :
  `./gradlew assembleRelease` (nécessite une clé de signature).

## 💾 Stockage des données

### Application Web
Toutes vos données sont stockées **localement** dans votre navigateur via `localStorage`. Elles ne sont **pas envoyées sur des serveurs externes**.

### CLI
La CLI stocke les données dans un fichier JSON local (par défaut : `~/.mycycle/data.json`).

### Format des données
Les deux interfaces (web et CLI) utilisent le **même format JSON** :

```json
{
  "periods": [
    {
      "id": "uuid",
      "startDate": "2026-11-27",
      "endDate": "2026-12-01",
      "flowLevel": "medium"
    }
  ],
  "symptoms": [
    {
      "id": "uuid",
      "date": "2026-11-29",
      "type": "crampes",
      "severity": "moderate",
      "notes": "forces crampes"
    }
  ],
  "settings": {
    "avgCycleLength": 28,
    "avgPeriodLength": 5,
    "theme": "light"
  }
}
```

### Interopérabilité
✅ **Export web → Import CLI** : Possible
✅ **Export CLI → Import web** : Possible
✅ **Même schéma de données** : Garanti

### Gestion des données

#### Application Web
1. **Exporter** : "Paramètres" > "Données" > "Exporter les données"
2. **Importer** : "Paramètres" > "Données" > "Importer les données"
3. **Réinitialiser** : "Paramètres" > "Données" > "Réinitialiser les données" (avec confirmation)

#### CLI
```bash
# Exporter
node cli/mycycle.js export --file ~/backup.json

# Importer
node cli/mycycle.js import --file ~/backup.json

# Utiliser un fichier personnalisé
node cli/mycycle.js today --file /custom/path/data.json
```

## 🛠️ Technologie

### Application Web
- **Framework**: React 18
- **Routing**: React Router DOM 6
- **Build**: Vite
- **État global**: Context API (`CycleContext`) + localStorage
- **Styling**: CSS classique co-localisé avec chaque composant
- **Gestion d'état**: Hooks personnalisés (`useCycle`)

### CLI
- **Runtime**: Node.js 18+ (ESM)
- **Format**: Script unique `cli/mycycle.js`
- **Dépendances**: Aucune (utilise les utils du projet)
- **Stockage**: Fichier JSON local

### Développement
- **Linter**: ESLint (configuration par défaut)
- **Tests**: Node.js `--test` (tests unitaires)
- **Package Manager**: npm

## 📁 Structure du projet

```
mycycle/
├── cli/                     # CLI Node.js
│   └── mycycle.js           # Point d'entrée CLI avec toutes les commandes
│
├── skills/                  # Skills pour agents (Vibe)
│   └── mycycle/
│       └── SKILL.md         # Documentation pour utiliser la CLI
│
├── public/                  # Fichiers statiques
│   ├── manifest.json        # Manifest PWA
│   └── icons/               # Icônes de l'application
│
├── src/
│   ├── constants/           # Constantes métier
│   │   ├── cycle.js         # PHASE_INFO, SYMPTOM_BY_ID, FLOW_LABELS, SEVERITY_LABELS
│   │   └── colors.js        # Palette de couleurs par phase
│   │
│   ├── context/             # État global
│   │   └── CycleContext.jsx # Fournisseur de contexte + persistance localStorage
│   │
│   ├── utils/               # Logique pure (partagée web + CLI)
│   │   ├── dates.js         # Formatage, manipulation de dates
│   │   ├── cycle.js         # Calculs cycle, prédictions, statistiques
│   │   └── storage.js       # Gestion localStorage
│   │
│   ├── components/          # Composants réutilisables
│   │   ├── Navbar/
│   │   │   ├── Navbar.jsx
│   │   │   └── Navbar.css
│   │   ├── Calendar/
│   │   │   ├── Calendar.jsx
│   │   │   └── Calendar.css
│   │   ├── CyclePhase/
│   │   ├── PeriodTracker/
│   │   ├── Predictions/
│   │   ├── QuickSymptom/
│   │   ├── SymptomCard/
│   │   └── Stats/
│   │
│   ├── pages/               # Pages routées
│   │   ├── Dashboard/
│   │   │   ├── Dashboard.jsx  # Accueil avec actions rapides
│   │   │   └── Dashboard.css
│   │   ├── CalendarPage/
│   │   ├── SymptomsPage/
│   │   ├── StatsPage/
│   │   └── SettingsPage/
│   │
│   ├── styles/              # Styles globaux
│   │   └── global.css       # Variables CSS, reset, styles de base
│   │
│   ├── App.jsx              # Provider + routes (React Router)
│   └── main.jsx             # Point d'entrée (render)
│
├── .vibe/                   # Configuration Vibe (hooks)
│   └── hooks/
│       ├── hooks.toml       # Configuration des hooks
│       └── log_event.py     # Script de logging des événements
│
├── events/                  # Logs des événements Vibe (à commiter)
│
├── PLANNING.md              # Planning détaillé du projet
├── report.md                # Rapport de projet (à créer)
├── package.json
├── vite.config.js
└── README.md
```

### Règles d'organisation

- **Une seule source de vérité** : Toute la logique de calcul du cycle (phases, prédictions, statistiques) vit dans `src/utils/cycle.js` et **n'est jamais copiée** dans les composants ou la CLI.
- **Pas de prop drilling** : Les pages lisent l'état via le hook `useCycle()`.
- **Fonctions utilitaires pures** : Elles ne modifient jamais leurs arguments.
- **CSS co-localisé** : Chaque composant/page importe son propre fichier CSS situé dans son dossier.
- **Partage web/CLI** : `src/utils/` est importé directement par la CLI (ESM Node.js).
- **Commits fréquents** : 1 commit par fonctionnalité/fix (objectif : ~50 commits).

### Architecture technique clé

```
┌─────────────────┐     ┌─────────────────┐
│   Application    │     │       CLI       │
│      Web         │     │    Node.js       │
└────────┬────────┘     └────────┬────────┘
         │                        │
         ▼                        ▼
┌─────────────────────────────────────────────┐
│         src/utils/ (partagé)                │
│  - dates.js (manipulation de dates)          │
│  - cycle.js (logique métier pure)           │
│  - storage.js (persistance)                 │
└─────────────────────────────────────────────┘
         │                        │
         ▼                        ▼
┌─────────────────┐     ┌─────────────────┐
│  localStorage    │     │   Fichier JSON   │
│  (navigateur)    │     │   (CLI)          │
└─────────────────┘     └─────────────────┘
```

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :
- Proposer des améliorations
- Signaler des bugs
- Ajouter de nouvelles fonctionnalités
- Améliorer la documentation

### Comment contribuer
1. Forkez le dépôt
2. Créez une branche pour votre fonctionnalité (`git checkout -b feature/nom-fonctionnalité`)
3. Commitez vos changements (`git commit -m 'feat: description'`)
4. Poussez vers votre fork
5. Ouvrez une Pull Request

## 📋 Livrables du projet

### ✅ Déjà livrés
- [x] Application web fonctionnelle (MVP)
- [x] CLI Node.js complète avec 8 commandes
- [x] Skill Vibe pour les agents
- [x] Bouton "Mes règles commencent aujourd'hui"
- [x] Édition/suppression de périodes et symptômes
- [x] Prédictions (règles, ovulation, fenêtre fertile)
- [x] Statistiques complètes
- [x] Calendrier interactif

### 🔄 En cours / À finaliser
- [ ] Tests unitaires (`node --test`)
- [ ] report.md (réflexion processus)
- [ ] Atteindre ~50 commits
- [ ] Mode sombre fonctionnel
- [ ] Onboarding premier lancement
- [ ] Température basale + humeur quotidienne
- [ ] Export CSV
- [ ] Notifications navigateur

### 📅 Deadline
**Lundi 30 novembre 2026** - Tous les livrables doivent être prêts

## 🎯 Roadmap rapide

### J-3 (Jeudi 27) - Fondations agent + finitions P0 web
- ✅ Refactorisation
- ✅ CLI complète
- ✅ Bouton "règles commencent aujourd'hui"
- ✅ Édition/suppression période

### J-2 (Vendredi 28) - Qualité + skill
- **Tests unitaires** (priorité)
- **Mise à jour README** (en cours)
- Export CSV
- Onboarding

### J-1 (Samedi 29) - Polissage
- Mode sombre
- Température + humeur
- Notifications
- Revue UX complète

### J0 (Dimanche 30) - Livrables finaux
- **report.md** (obligatoire)
- Vérification finale (build, CLI, tests)
- Commit final + push

## 🤖 Exemple : Workflow agent avec MyCycle

Un agent peut utiliser la CLI pour aider un utilisateur :

```
Utilisateur : "J'ai commencé mes règles aujourd'hui"

Agent :
1. Exécute : node cli/mycycle.js add-period --start $(date +%Y-%m-%d)
2. Réponse : "Période enregistrée pour aujourd'hui"

Utilisateur : "Quand seront mes prochaines règles ?"

Agent :
1. Exécute : node cli/mycycle.js predict
2. Parse le résultat
3. Réponse : "Tes prochaines règles sont prévues pour le 28 décembre 2026 (dans 29 jours)"

Utilisateur : "Quelle est ma durée de cycle moyenne ?"

Agent :
1. Exécute : node cli/mycycle.js stats
2. Parse le résultat
3. Réponse : "Ta durée de cycle moyenne est de 28 jours"
```

## 📄 Fichiers importants

| Fichier | Description |
|---------|-------------|
| `PLANNING.md` | Planning détaillé, backlog, stratégie |
| `report.md` | Rapport de projet (à créer) |
| `cli/mycycle.js` | CLI complète |
| `skills/mycycle/SKILL.md` | Documentation pour agents |
| `src/utils/cycle.js` | Logique métier principale |
| `src/utils/dates.js` | Gestion des dates |
| `src/context/CycleContext.jsx` | État global + persistance |

## 🔧 Commandes utiles

```bash
# Développement
npm run dev          # Lance le serveur de développement
npm run build        # Build pour production
npm run preview      # Preview du build

# CLI
node cli/mycycle.js --help    # Aide complète
node cli/mycycle.js today     # Info du jour
node cli/mycycle.js stats     # Statistiques

# Tests (à créer)
npm test                     # Lance les tests unitaires
node --test src/utils/*.test.js
```

## 📝 Conventions de commit

Format : `type[scope]: description`

Types : `feat`, `fix`, `refactor`, `docs`, `style`, `test`, `chore`

Exemples :
- `feat[cli]: add-period command`
- `fix[ui]: navbar positioning`
- `docs[readme]: add CLI section`
- `test[utils]: add cycle.js tests`

## Licence

Ce projet est sous licence MIT.

## Auteur

Créé avec ❤️ pour vous aider à mieux comprendre votre cycle menstruel.

---

*Projet réalisé dans le cadre d'un mini-projet avec Mistral Vibe*
