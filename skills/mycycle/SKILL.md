# MyCycle - Skill pour Vibe

**Version** : 1.0.0  
**Derniere mise a jour** : 27 novembre 2026  
**Auteur** : MyCycle Team  
**Compatibilite** : Vibe CLI, Mistral Vibe

---

## 📋 Sommaire

1. [Introduction](#-introduction)
2. [Pre-requis](#-pre-requis)
3. [Installation](#-installation)
4. [Commandes CLI](#-commandes-cli)
   - [today](#today)
   - [predict](#predict)
   - [add-period](#add-period)
   - [add-symptom](#add-symptom)
   - [list](#list)
   - [stats](#stats)
   - [export](#export)
   - [import](#import)
   - [settings](#settings)
   - [clear](#clear)
5. [Exemples d'utilisation](#-exemples-dutilisation)
6. [Format des donnees](#-format-des-donnees)
7. [Integration avec l'application web](#-integration-avec-lapplication-web)
8. [Bonnes pratiques](#-bonnes-pratiques)
9. [Depannage](#-depannage)

---

## 📖 Introduction

**MyCycle** est une application de suivi du cycle menstruel avec une **interface en ligne de commande (CLI)** pour permettre aux agents comme Vibe d'interagir avec les donnees du cycle.

Cette skill te guide sur **quand** et **comment** utiliser la CLI MyCycle pour :
- Consulter l'état actuel du cycle
- Faire des predictions
- Enregistrer des periodes et symptomes
- Analyser des statistiques
- Exporter/importer des donnees

---

## 📦 Pre-requis

| Element | Details |
|---------|---------|
| **Node.js** | Version 18+ (requis pour les modules ESM) |
| **MyCycle CLI** | Fichier `cli/mycycle.js` present dans le projet |
| **Fichier de donnees** | `~/.mycycle/data.json` (cree automatiquement) |
| **Framework** | Vibe CLI avec acces au filesystem |

---

## 🚀 Installation

### Depuis la racine du projet MyCycle

```bash
# Se placer dans le projet
cd /home/debian/miniproj/mini-project-template

# Executer la CLI
node cli/mycycle.js --help
```

### Utilisation avec Vibe

La CLI est deja integree au projet. Pour l'utiliser depuis Vibe :

```bash
# Depuis le repertoire du projet
node cli/mycycle.js <commande> [options]
```

---

## 🎯 Commandes CLI

### Syntaxe generale

```bash
node cli/mycycle.js [options-globales] <commande> [options-commande]
```

### Options globales

| Option | Description | Exemple |
|--------|-------------|---------|
| `--file <path>` | Chemin vers le fichier de donnees | `--file ./data.json` |
| `--help, -h` | Affiche l'aide | `node cli/mycycle.js --help` |
| `--version, -v` | Affiche la version | `node cli/mycycle.js --version` |
| `--json, -j` | Sortie au format JSON | `node cli/mycycle.js --json today` |

---

### 📅 `today` - Etape du jour

**Description** : Affiche la phase du cycle, le jour du cycle et les predictions pour aujourd'hui.

**Usage** :
```bash
node cli/mycycle.js today
```

**Exemple de sortie** :
```
 AUJOURD'HUI
==================================================
   Jour du cycle : 14
   Phase          : Folliculaire

 PREDICTIONS
==================================================
   Prochaines regles : dimanche 10 decembre 2026 (dans 14 jours)
   Ovulation        : dimanche 3 decembre 2026 (dans 0 jours)
   Fenetre fertile  : mercredi 28 novembre 2026 -> lundi 4 decembre 2026
```

**Options** :
- `--json` : Retourne les resultats en JSON

**Quand l'utiliser** :
- Pour connaitre l'etat actuel du cycle
- Pour obtenir rapidement la phase du jour
- Au debut d'une conversation pour avoir le contexte

---

### 🔮 `predict` - Predictions du cycle

**Description** : Affiche les predictions pour le cycle en cours (prochaines regles, ovulation, fenetre fertile).

**Usage** :
```bash
node cli/mycycle.js predict
```

**Exemple de sortie** :
```
 PREDICTIONS DU CYCLE
==================================================
   Duree moyenne du cycle : 28 jours
   Regularite              : Regulier

   Prochaines regles : dimanche 10 decembre 2026
   Ovulation        : dimanche 3 decembre 2026
   Fenetre fertile  : mercredi 28 novembre 2026 -> lundi 4 decembre 2026
```

**Options** :
- `--json` : Retourne les predictions en JSON

**Quand l'utiliser** :
- Pour planifier des evenements en fonction du cycle
- Pour prevenir l'utilisateur des dates importantes
- Pour analyser la regularite du cycle

---

### 📝 `add-period` - Enregistrer une periode

**Description** : Enregistre une nouvelle periode menstruelle avec date de debut, date de fin et niveau de flux.

**Usage** :
```bash
node cli/mycycle.js add-period --start <date> [--end <date>] [--flow <niveau>]
```

**Options** :
| Option | Description | Valeurs | Defaut |
|--------|-------------|---------|--------|
| `--start <date>` | Date de debut (obligatoire) | `YYYY-MM-DD` | - |
| `--end <date>` | Date de fin (optionnelle) | `YYYY-MM-DD` | - |
| `--flow <niveau>` | Niveau de flux | `light`, `medium`, `heavy`, `spotting` | `medium` |

**Exemples** :
```bash
# Periode commençant aujourd'hui
node cli/mycycle.js add-period --start 2026-11-27

# Periode avec date de fin
node cli/mycycle.js add-period --start 2026-11-27 --end 2026-12-01

# Periode avec niveau de flux
node cli/mycycle.js add-period --start 2026-11-27 --end 2026-12-01 --flow heavy

# Periode avec date au format DD/MM/YYYY
node cli/mycycle.js add-period --start 27/11/2026 --end 01/12/2026
```

**Quand l'utiliser** :
- Quand l'utilisateur declare que ses regles commencent
- Quand l'utilisateur veut enregistrer une periode passee
- Quand l'utilisateur precise la date de fin de ses regles

**Cas d'usage Vibe** :
```
Utilisateur: "Mes regles viennent de commencer"
Vibe: Execute -> node cli/mycycle.js add-period --start $(date +%Y-%m-%d)
```

---

### 💭 `add-symptom` - Enregistrer un symptome

**Description** : Enregistre un symptome avec date, type, severite et notes.

**Usage** :
```bash
node cli/mycycle.js add-symptom --date <date> --type <type> [--severity <niveau>] [--notes <text>]
```

**Options** :
| Option | Description | Valeurs | Defaut |
|--------|-------------|---------|--------|
| `--date <date>` | Date du symptome (obligatoire) | `YYYY-MM-DD` | - |
| `--type <type>` | Type de symptome (obligatoire) | Voir liste ci-dessous | - |
| `--severity <niveau>` | Niveau de severite | `mild`, `medium`, `severe` | `medium` |
| `--notes <text>` | Notes optionnelles | Texte libre | - |

**Types de symptomes disponibles** :
- **Physique** : `cramps`, `backache`, `headache`, `fatigue`, `bloating`, `breast_tenderness`, `nausea`, `acne`
- **Emotionnel** : `mood_swings`, `anxiety`, `irritability`, `sadness`, `stress`, `happy`, `energetic`, `calm`
- **Autre** : `high_libido`, `low_libido`, `food_cravings`, `sleep_issues`, `digestive_issues`, `other`

**Exemples** :
```bash
# Symptome simple
node cli/mycycle.js add-symptom --date 2026-11-28 --type cramps --severity severe

# Symptome avec notes
node cli/mycycle.js add-symptom --date 2026-11-28 --type headache --severity mild --notes "Mal de tete depuis ce matin"

# Symptome aujourd'hui
node cli/mycycle.js add-symptom --date $(date +%Y-%m-%d) --type fatigue --severity medium
```

**Quand l'utiliser** :
- Quand l'utilisateur declare un symptome
- Quand l'utilisateur veut enregistrer un symptome passe
- Quand l'utilisateur precise l'intensite d'un symptome

**Cas d'usage Vibe** :
```
Utilisateur: "J'ai des crampes severes aujourd'hui"
Vibe: Execute -> node cli/mycycle.js add-symptom --date $(date +%Y-%m-%d) --type cramps --severity severe
```

---

### 📋 `list` - Lister les periodes ou symptomes

**Description** : Liste toutes les periodes ou tous les symptomes enregistres.

**Usage** :
```bash
node cli/mycycle.js list <type>
```

**Arguments** :
| Argument | Description |
|----------|-------------|
| `periods` | Liste les periodes |
| `symptoms` | Liste les symptomes |

**Exemples** :
```bash
# Lister les periodes
node cli/mycycle.js list periods

# Lister les symptomes
node cli/mycycle.js list symptoms

# Lister au format JSON
node cli/mycycle.js --json list periods
```

**Exemple de sortie (periodes)** :
```
 LISTE DES PERIODES
======================================================================
   1. dimanche 27 octobre 2026 -> mercredi 30 octobre 2026 (4 jours)
      Flux: Normal | ID: 123456789
   2. vendredi 24 novembre 2026 -> En cours (7 jours)
      Flux: Abondant | ID: 123456790
```

**Quand l'utiliser** :
- Pour verifier les donnees existantes
- Pour aider l'utilisateur a se souvenir de ses periodes
- Pour analyser l'historique

---

### 📊 `stats` - Statistiques

**Description** : Affiche les statistiques du cycle et des symptomes.

**Usage** :
```bash
node cli/mycycle.js stats
```

**Exemple de sortie** :
```
 STATISTIQUES
======================================================================

   CYCLE MENSTRUEL
   ----------------------------------------------------------------
   Nombre de periodes enregistrees : 12
   Duree moyenne du cycle          : 28 jours
   Duree moyenne des regles         : 5 jours
   Regularite                       : Regulier
   Derniere periode                : 27 nov. -> 1 dec. 2026

   SYMPTOMES
   ----------------------------------------------------------------
   Total des symptomes              : 45
   Par severite :
      Leger: 20
      Modere: 18
      Severe: 7
   Symptomes les plus frequents :
      Douleurs abdominales: 12 fois
      Fatigue: 10 fois
      Maux de tete: 8 fois
```

**Options** :
- `--json` : Retourne les statistiques en JSON

**Quand l'utiliser** :
- Pour donner un resume des donnees de l'utilisateur
- Pour analyser les tendances
- Pour aider a la prise de decision

---

### 💾 `export` - Exporter les donnees

**Description** : Exporte toutes les donnees vers un fichier JSON.

**Usage** :
```bash
node cli/mycycle.js export [file]
```

**Arguments** :
| Argument | Description | Defaut |
|----------|-------------|--------|
| `<file>` | Chemin du fichier de sortie | `~/.mycycle/data.json` |

**Exemples** :
```bash
# Exporter vers le fichier par defaut
node cli/mycycle.js export

# Exporter vers un fichier personnalise
node cli/mycycle.js export backup.json

# Exporter vers le bureau
node cli/mycycle.js export ~/Desktop/mycycle_backup.json
```

**Quand l'utiliser** :
- Pour sauvegarder les donnees avant une operation delicate
- Pour partager les donnees avec un professionnel de sante
- Pour transférer les donnees vers un autre appareil

---

### 📥 `import` - Importer les donnees

**Description** : Importe les donnees depuis un fichier JSON.

**Usage** :
```bash
node cli/mycycle.js import <file>
```

**Arguments** :
| Argument | Description |
|----------|-------------|
| `<file>` | Chemin du fichier a importer (obligatoire) |

**Exemple** :
```bash
node cli/mycycle.js import backup.json
```

**Quand l'utiliser** :
- Pour restaurer une sauvegarde
- Pour importer des donnees depuis un autre appareil
- Pour charger des donnees fournis par un professionnel

---

### ⚙️ `settings` - Parametres

**Description** : Affiche ou modifie les parametres de l'application.

**Usage** :
```bash
node cli/mycycle.js settings [key] [value]
```

**Parametres disponibles** :
| Parametre | Description | Defaut |
|-----------|-------------|--------|
| `averageCycleLength` | Duree moyenne du cycle (jours) | 28 |
| `averagePeriodLength` | Duree moyenne des regles (jours) | 5 |
| `lastPeriodStart` | Derniere date de debut de periode | null |
| `notificationsEnabled` | Notifications activees | true |
| `darkMode` | Mode sombre | false |

**Exemples** :
```bash
# Afficher les parametres
node cli/mycycle.js settings

# Modifier la duree moyenne du cycle
node cli/mycycle.js settings averageCycleLength 30

# Modifier au format JSON
node cli/mycycle.js --json settings
```

**Quand l'utiliser** :
- Pour personnaliser les predictions
- Pour configurer l'application selon les preferences de l'utilisateur

---

### 🗑️ `clear` - Supprimer toutes les donnees

**Description** : Supprime toutes les donnees (periodes, symptomes, parametres).

**⚠️ Attention** : Cette operation est **irreversible** !

**Usage** :
```bash
node cli/mycycle.js clear --force
```

**Options** :
| Option | Description |
|--------|-------------|
| `--force, -f` | Confirmer la suppression (obligatoire) |

**Exemple** :
```bash
node cli/mycycle.js clear --force
```

**Quand l'utiliser** :
- Quand l'utilisateur veut tout recommencer
- Pour tester l'application avec des donnees propres
- **Toujours demander confirmation avant d'executer**

---

## 🎯 Exemples d'utilisation

### Scenario 1: Nouveau cycle detecte

```
Utilisateur: "J'ai mes regles depuis ce matin"

Vibe:
1. Executer: node cli/mycycle.js add-period --start $(date +%Y-%m-%d)
2. Repondre: "J'ai enregistre le debut de tes regles pour aujourd'hui. Souhaites-tu preciser la date de fin ou le niveau de flux ?"

Si l'utilisateur fournit plus d'informations:
- Date de fin: node cli/mycycle.js add-period --start $(date +%Y-%m-%d) --end $(date +%Y-%m-%d)
- Niveau de flux: node cli/mycycle.js add-period --start $(date +%Y-%m-%d) --flow heavy
```

### Scenario 2: Symptome signale

```
Utilisateur: "J'ai des douleurs abdominales severes aujourd'hui"

Vibe:
1. Executer: node cli/mycycle.js add-symptom --date $(date +%Y-%m-%d) --type cramps --severity severe
2. Repondre: "J'ai enregistre ce symptome. Souhaites-tu ajouter des notes ou d'autres symptomes ?"
```

### Scenario 3: Consultation des predictions

```
Utilisateur: "Quand aurai-je mes prochaines regles ?"

Vibe:
1. Executer: node cli/mycycle.js predict
2. Extraire la date des prochaines regles
3. Repondre: "D'apres tes donnees, tes prochaines regles sont prevues pour le [date]. Ta fenetre fertile commence le [date]."
```

### Scenario 4: Resume du cycle

```
Utilisateur: "Peux-tu me donner un resume de mon cycle ?"

Vibe:
1. Executer: node cli/mycycle.js today
2. Executer: node cli/mycycle.js stats
3. Synthese: "Tu es au jour [X] de ton cycle, en phase [phase]. Ta duree moyenne de cycle est de [X] jours avec une regularite [regularite]."
```

### Scenario 5: Historique des periodes

```
Utilisateur: "Quelles ont ete mes dernieres periodes ?"

Vibe:
1. Executer: node cli/mycycle.js list periods
2. Afficher la liste des periodes
```

---

## 📊 Format des donnees

Les donnees sont stockees au format JSON avec la structure suivante :

```json
{
  "periods": [
    {
      "id": "123456789",
      "startDate": "2026-11-27",
      "endDate": "2026-12-01",
      "flowLevel": "medium",
      "createdAt": "2026-11-27T10:00:00.000Z"
    }
  ],
  "symptoms": [
    {
      "id": "987654321",
      "date": "2026-11-28",
      "type": "cramps",
      "severity": "severe",
      "notes": "Douleurs intenses",
      "createdAt": "2026-11-28T14:30:00.000Z"
    }
  ],
  "settings": {
    "averageCycleLength": 28,
    "averagePeriodLength": 5,
    "lastPeriodStart": null,
    "notificationsEnabled": true,
    "darkMode": false
  }
}
```

**Chemin par defaut** : `~/.mycycle/data.json`

---

## 🔄 Integration avec l'application web

### Compatibilite

- Les donnees de la CLI et de l'application web **utilisent le meme format JSON**
- Le fichier `~/.mycycle/data.json` peut etre **importe dans l'application web** via le bouton "Importer les donnees"
- Les donnees de l'application web peuvent etre **exportees et utilisees par la CLI**

### Workflow recommande

1. **Web → CLI** : Exporter depuis l'app web, puis utiliser avec la CLI
   ```bash
   # Depuis l'app web: Export vers ~/Downloads/mycycle_data.json
   # Puis dans la CLI:
   node cli/mycycle.js --file ~/Downloads/mycycle_data.json today
   ```

2. **CLI → Web** : Exporter depuis la CLI, puis importer dans l'app web
   ```bash
   # Depuis la CLI:
   node cli/mycycle.js export mycycle_data.json
   # Puis dans l'app web: Importer mycycle_data.json
   ```

---

## ✅ Bonnes pratiques

### Pour Vibe

1. **Toujours verifier les donnees existantes** avant d'ajouter :
   ```bash
   node cli/mycycle.js list periods
   node cli/mycycle.js list symptoms
   ```

2. **Utiliser --json pour le traitement automatise** :
   ```bash
   node cli/mycycle.js --json today
   ```

3. **Confirmer avant les operations destructives** :
   ```bash
   # Toujours demander confirmation avant:
   node cli/mycycle.js clear --force
   ```

4. **Gerer les erreurs** :
   - Si la date de fin est avant la date de debut → afficher un message d'erreur
   - Si une periode chevauche une autre → afficher un avertissement

5. **Respecter la vie privee** :
   - Les donnees sont **locales** et ne sont **jamais envoyees sur internet**
   - Ne jamais partager les donnees sans le consentement explicite de l'utilisateur

### Pour l'utilisateur

1. **Sauvegarder regulierement** :
   ```bash
   node cli/mycycle.js export backup_$(date +%Y%m%d).json
   ```

2. **Verifier les predictions** :
   - Les predictions sont basees sur des moyennes et peuvent varier
   - Toujours confirmer avec un professionnel de sante

3. **Completer les donnees** :
   - Plus il y a de periodes enregistrees, plus les predictions sont precises
   - Enregistrer regulierement les symptomes pour une meilleure analyse

---

## 🚨 Depannage

### Probleme: Commande non trouvée

**Symptome** : `node: command not found` ou `cli/mycycle.js: No such file or directory`

**Solution** :
```bash
# Se placer dans le repertoire du projet
cd /home/debian/miniproj/mini-project-template

# Verifier que le fichier existe
ls cli/mycycle.js

# Executer depuis la racine
node cli/mycycle.js today
```

### Probleme: Erreur de chargement des modules

**Symptome** : `Error: Cannot find module`

**Solution** :
- Verifier que `src/utils/cycle.js` et `src/utils/dates.js` existent
- Executer depuis la racine du projet

### Probleme: Format de date invalide

**Symptome** : `Format de date invalide`

**Solution** :
- Utiliser le format `YYYY-MM-DD` (ex: `2026-11-27`)
- Ou le format `DD/MM/YYYY` (ex: `27/11/2026`)
- Eviter les formats ambigus comme `MM/DD/YYYY`

### Probleme: Fichier de donnees introuvable

**Symptome** : `Fichier introuvable: ~/.mycycle/data.json`

**Solution** :
```bash
# Creer le repertoire manuellement
mkdir -p ~/.mycycle

# Ou specifier un autre fichier
node cli/mycycle.js --file ./mydata.json today
```

### Probleme: Permission refusee

**Symptome** : `Permission denied`

**Solution** :
```bash
# Creer le fichier manuellement
mkdir -p ~/.mycycle
node cli/mycycle.js today
```

---

## 📚 Ressources additionnelles

- **README** : `/README.md` - Documentation complete de l'application
- **PLANNING** : `/PLANNING.md` - Planning du projet et backlog
- **CLI Source** : `/cli/mycycle.js` - Code source de la CLI
- **Utils** : `/src/utils/cycle.js` - Logique metier du cycle

---

## 🎉 Conclusion

La CLI MyCycle te permet d'interagir avec les donnees du cycle menstruel de maniere **automatisee** et **programmatique**. Utilise cette skill pour :

✅ **Repondre aux questions** de l'utilisateur sur son cycle  
✅ **Enregistrer des donnees** (periodes, symptomes)  
✅ **Faire des predictions** (prochaines regles, ovulation)  
✅ **Analyser les tendances** (statistiques, regularite)  
✅ **Gerer les donnees** (export, import, sauvegarde)  

**N'oublie pas** : Les donnees sont **locales et privees** - respecte toujours la confidentialite de l'utilisateur.

---

*Skill creee pour Mistral Vibe - MyCycle v1.0.0*
