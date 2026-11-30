# MyCycle - Application de suivi des menstruations

MyCycle est une application web inspirée de Flo, conçue pour vous aider à suivre votre cycle menstruel, enregistrer vos symptômes et obtenir des insights personnalisés sur votre santé.

> 📋 **Planning du projet** (fonctionnalités priorisées, planning jour par jour jusqu'à la deadline du lundi 30/11) : voir [PLANNING.md](./PLANNING.md).

## Fonctionnalités

### 📅 Suivi du cycle menstruel
- Enregistrez vos périodes avec la date de début et de fin
- Suivi du niveau de flux (léger, normal, abondant, spotting)
- Prédiction des prochaines règles
- Prédiction de l'ovulation et de la fenêtre fertile

### 💭 Journal des symptômes
- Enregistrez vos symptômes physiques et émotionnels
- Suivi de l'intensité (léger, modéré, sévère)
- Ajout de notes personnalisées
- Catégorisation des symptômes

### 📊 Statistiques et insights
- Durée moyenne du cycle
- Durée moyenne des règles
- Analyse de la régularité du cycle
- Statistiques des symptômes par type et par phase
- Répartition des phases du cycle
- Historique des cycles

### 🎨 Interface intuitive
- Calendrier interactif avec indication des phases
- Navigation par onglets
- Design moderne et coloré
- Adapté aux mobile

## Installation

1. Clonez ce dépôt :
```bash
cd /home/debian/my_cycle
```

2. Installez les dépendances :
```bash
cd mycycle
npm install
```

3. Lancez l'application :
```bash
npm run dev
```

4. Ouvrez votre navigateur à l'adresse :
```
http://localhost:5173
```

## Utilisation

### Enregistrer une période
1. Cliquez sur "Accueil"
2. Cliquez sur le bouton "Enregistrer règles"
3. Sélectionnez la date de début et éventuellement la date de fin
4. Choisissez le niveau de flux
5. Validez

### Enregistrer un symptôme
1. Cliquez sur "Accueil" ou "Symptômes"
2. Cliquez sur "Ajouter symptôme"
3. Sélectionnez la date, le type de symptôme et l'intensité
4. Ajoutez des notes si nécessaire
5. Validez

### Consulter le calendrier
1. Cliquez sur "Calendrier"
2. Naviguez entre les mois
3. Cliquez sur un jour pour voir les détails

### Voir les statistiques
1. Cliquez sur "Statistiques"
2. Consultez vos données de cycle et de symptômes

### Personnaliser l'application
1. Cliquez sur "Paramètres"
2. Modifiez les paramètres du cycle
3. Activez/désactivez les notifications
4. Changez l'apparence

## Utilisation en ligne de commande (CLI / agent)

MyCycle est aussi utilisable **par un agent** via une CLI Node qui partage la même
logique métier que l'app web (`src/utils/`) :

```bash
npm run cli -- help                          # liste des commandes
npm run cli -- today                         # jour du cycle, phase, prédictions du jour
npm run cli -- predict                       # prochaines règles, ovulation, fenêtre fertile
npm run cli -- add-period --start 2026-11-24 --end 2026-11-28 --flow medium
npm run cli -- add-symptom --date 2026-11-27 --type cramps --severity severe --notes "..."
npm run cli -- list periods                  # ou: list symptoms | list symptom-types
npm run cli -- stats                         # moyennes, régularité, symptômes fréquents
npm run cli -- export --out data.json        # export JSON (même format que l'export web)
npm run cli -- import data.json              # import JSON
npm run cli -- edit-period <id> --end 2026-11-30
npm run cli -- delete-period <id> | delete-symptom <id>
npm run cli -- reset --yes                   # supprime toutes les données
```

Options globales : `--file <chemin>` (fichier de données, défaut `~/.mycycle/data.json`)
et `--json` (sortie JSON brute, pratique pour un agent).

Le fichier de données de la CLI a **le même format que l'export web**
(Paramètres > Données) : on peut donc importer l'export du navigateur dans la CLI
et vice versa.

### Skill Vibe pour agent

Le projet embarque un skill Vibe dans `.vibe/skills/mycycle/SKILL.md` (référence
complète des commandes dans `references/commands.md`). Au premier lancement dans
ce dossier (ou après `/reload`), l'agent dispose du skill **mycycle** : il sait
alors quelles commandes CLI utiliser pour lire, enregistrer ou prédire des données
de cycle (`/mycycle` pour l'invoquer manuellement).

## Stockage des données

Toutes vos données sont stockées localement dans votre navigateur via localStorage. Elles ne sont pas envoyées sur des serveurs externes.

### Exporter vos données
1. Allez dans "Paramètres" > "Données"
2. Cliquez sur "Exporter les données"
3. Un fichier JSON sera téléchargé

### Importer vos données
1. Allez dans "Paramètres" > "Données"
2. Cliquez sur "Importer les données"
3. Sélectionnez votre fichier JSON

### Réinitialiser les données
1. Allez dans "Paramètres" > "Données"
2. Cliquez sur "Réinitialiser les données"
3. Confirmez la suppression

## Technologie

- **Framework**: React 18
- **Routing**: React Router DOM 6
- **Build**: Vite
- **État global**: Context API (`CycleContext`) + localStorage
- **Styling**: CSS Modules (`.module.css` co-localisé avec chaque composant, scoping automatique) + `styles/global.css` (variables, reset, typographie de base) + `styles/ui.css` (modales/formulaires communs)

## Structure du projet

```
mycycle/
├── public/            # Fichiers statiques (manifest, icônes)
├── src/
│   ├── constants/     # Constantes métier (phases, symptômes, flux, sévérités)
│   ├── context/       # CycleContext : état global + persistance localStorage
│   ├── utils/         # Logique pure : dates.js et cycle.js (calculs, prédictions)
│   ├── components/    # Composants réutilisables (Navbar, modales, cartes...)
│   │   └── <Nom>/     #   chaque composant avec son CSS co-localisé
│   ├── pages/         # Pages routées (Dashboard, Calendar, Symptoms, Stats, Settings)
│   │   └── <Nom>/     #   chaque page avec son CSS co-localisé
│   ├── styles/        # global.css : variables CSS, reset, styles de base
│   ├── App.jsx        # Provider + routes
│   └── main.jsx       # Point d'entrée
├── .gitignore
├── package.json
├── vite.config.js
└── README.md
```

### Règles d'organisation

- **Une seule source de vérité** : toute la logique de calcul du cycle (phases,
  prédictions, statistiques) vit dans `src/utils/cycle.js` et n'est jamais
  copiée dans les composants.
- **Pas de prop drilling** : les pages lisent l'état via le hook `useCycle()`.
- **Les fonctions utilitaires sont pures** : elles ne modifient jamais leurs
  arguments.
- **CSS Modules** : chaque composant/page a son `X.module.css` co-localisé —
  les classes sont scopées automatiquement (plus de collisions de noms entre
  composants). Seuls `styles/global.css` (thème/typo) et `styles/ui.css`
  (modales/formulaires communs) restent globaux.

## Contribution

Les contributions sont les bienvenues ! N'hésitez pas à proposer des améliorations ou à signaler des bugs.

## Licence

Ce projet est sous licence MIT.

## Auteur

Créé avec ❤️ pour vous aider à mieux comprendre votre cycle menstruel.
