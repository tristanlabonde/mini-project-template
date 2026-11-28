# MyCycle - Skill Vibe

**Nom** : `mycycle`  
**Version** : `1.0.0`  
**Description** : Skill pour interagir avec l'application MyCycle de suivi du cycle menstruel via la CLI Node.js. Permet aux agents d'aider les utilisateurs à gérer leurs données de cycle, symptômes, prédictions et statistiques.

**Auteur** : MyCycle Team  
**Licence** : MIT

---

## 📋 Présentation

Cette skill permet à un agent Vibe d'utiliser la **CLI MyCycle** pour :
- Consulter et modifier les données du cycle menstruel
- Ajouter/supprimer des périodes et symptômes
- Obtenir des prédictions (prochaines règles, ovulation)
- Calculer des statistiques
- Exporter/importer des données

> ⚠️ **IMPORTANT** : La CLI doit être exécutée depuis la racine du projet MyCycle.

---

## 🚀 Prérequis

1. **Projet MyCycle clôné et initialisé**
   ```bash
   cd /home/debian/miniproj/mini-project-template
   npm install
   ```

2. **Node.js 18+** (ESM support requis)
3. **Accès au fichier de données** : Par défaut `~/.mycycle/data.json`

---

## 📚 Commandes CLI disponibles

### Format de base
```bash
node cli/mycycle.js <command> [options]
# ou via npm
npm run mycycle <command> [options]
```

### Commandes principales

| Commande | Description | Exemple |
|----------|-------------|---------|
| `today` | Affiche la phase et le jour du cycle aujourd'hui | `node cli/mycycle.js today` |
| `predict` | Affiche les prédictions (règles, ovulation, fenêtre fertile) | `node cli/mycycle.js predict` |
| `add-period` | Ajoute une période menstruelle | `node cli/mycycle.js add-period --start 2026-11-28 --end 2026-12-02 --flow heavy` |
| `add-symptom` | Ajoute un symptôme | `node cli/mycycle.js add-symptom --date 2026-11-28 --type cramps --severity severe` |
| `list <type>` | Liste les périodes ou symptômes | `node cli/mycycle.js list periods` |
| `stats` | Affiche les statistiques | `node cli/mycycle.js stats` |
| `export [file]` | Exporte les données vers un fichier JSON | `node cli/mycycle.js export backup.json` |
| `import <file>` | Importe des données depuis un fichier JSON | `node cli/mycycle.js import backup.json` |
| `settings` | Affiche/modifie les paramètres | `node cli/mycycle.js settings averageCycleLength 30` |
| `clear --force` | Supprime toutes les données | `node cli/mycycle.js clear --force` |

### Options globales

| Option | Description |
|--------|-------------|
| `--file <path>` | Chemin vers le fichier de données (défaut : `~/.mycycle/data.json`) |
| `--help, -h` | Affiche l'aide |
| `--version, -v` | Affiche la version |
| `--json, -j` | Sortie au format JSON (pour parsing par l'agent) |
| `--force, -f` | Force l'exécution (pour les commandes dangereuses) |

---

## 🎯 Quand utiliser cette skill ?

### Cas d'usage pour l'agent

#### 1. **L'utilisateur veut savoir où il/elle en est dans son cycle**
```
Agent: "Voulez-vous que je consulte votre cycle actuel ?"
→ Exécuter: node cli/mycycle.js today --json
→ Parser la sortie JSON pour extraire :
   - cycleDay (jour du cycle)
   - phase (phase actuelle)
   - predictions (prochaines règles, ovulation, fenêtre fertile)
```

#### 2. **L'utilisateur veut enregistrer ses règles**
```
Agent: "Vos règles ont commencé aujourd'hui ?"
→ Exécuter: node cli/mycycle.js add-period --start YYYY-MM-DD --flow medium

Agent: "Vos règles se sont terminées le 2 décembre ?"
→ Exécuter: node cli/mycycle.js add-period --start 2026-11-28 --end 2026-12-02 --flow heavy
```

#### 3. **L'utilisateur veut enregistrer un symptôme**
```
Agent: "Quel symptôme souhaitez-vous enregistrer ?"
→ Attendre la réponse de l'utilisateur
→ Exécuter: node cli/mycycle.js add-symptom --date YYYY-MM-DD --type <symptom_id> --severity <level>

Symptômes disponibles (ID) :
- Physique : cramps, backache, headache, fatigue, bloating, breast_tenderness, nausea, acne
- Emotionnel : mood_swings, anxiety, irritability, sadness, stress, happy, energetic, calm
- Autre : high_libido, low_libido, food_cravings, sleep_issues, digestive_issues, other

Niveaux de sévérité : mild, medium, severe
```

#### 4. **L'utilisateur veut voir ses statistiques**
```
Agent: "Souhaitez-vous voir vos statistiques de cycle ?"
→ Exécuter: node cli/mycycle.js stats --json
→ Parser pour extraire :
   - Durée moyenne du cycle
   - Durée moyenne des règles
   - Régularité
   - Symptômes les plus fréquents
```

#### 5. **L'utilisateur veut exporter/importer ses données**
```
Agent: "Souhaitez-vous exporter vos données pour les sauvegarder ?"
→ Exécuter: node cli/mycycle.js export backup.json

Agent: "Souhaitez-vous importer des données depuis un fichier ?"
→ Exécuter: node cli/mycycle.js import backup.json
```

#### 6. **L'utilisateur veut connaître ses prédictions**
```
Agent: "Voulez-vous savoir quand seront vos prochaines règles ?"
→ Exécuter: node cli/mycycle.js predict --json
→ Extraire : nextPeriod, ovulation, fertileWindow
```

#### 7. **L'utilisateur veut lister ses périodes ou symptômes**
```
Agent: "Voulez-vous voir l'historique de vos périodes ?"
→ Exécuter: node cli/mycycle.js list periods --json

Agent: "Voulez-vous voir l'historique de vos symptômes ?"
→ Exécuter: node cli/mycycle.js list symptoms --json
```

---

## 📊 Format des données

### Structure complète
```json
{
  "periods": [
    {
      "id": "123456789",
      "startDate": "2026-11-28T00:00:00.000Z",
      "endDate": "2026-12-02T00:00:00.000Z",
      "flowLevel": "heavy",
      "createdAt": "2026-11-28T10:00:00.000Z"
    }
  ],
  "symptoms": [
    {
      "id": "123456789",
      "date": "2026-11-28T00:00:00.000Z",
      "type": "cramps",
      "severity": "severe",
      "notes": "Douleurs intenses",
      "createdAt": "2026-11-28T10:00:00.000Z"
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

### Niveaux de flux (flowLevel)
- `spotting` : Spotting
- `light` : Léger
- `medium` : Normal
- `heavy` : Abondant

### Niveaux de sévérité (severity)
- `mild` : Léger
- `medium` : Modéré
- `severe` : Sévère

### Phases du cycle
- `menstruation` : Menstruation
- `folliculaire` : Phase folliculaire
- `ovulation` : Ovulation
- `luteale` : Phase lutéale
- `premenstruelle` : Phase prémenstruelle

---

## 🎨 Bonnes pratiques pour l'agent

### 1. **Toujours utiliser --json pour le parsing**
```bash
# ❌ À éviter (sortie humaine, difficile à parser)
node cli/mycycle.js today

# ✅ Recommandé (sortie JSON, facile à parser)
node cli/mycycle.js today --json
```

### 2. **Gérer les erreurs**
- La CLI retourne un code de sortie non-nul en cas d'erreur
- Toujours vérifier le code de retour
- Afficher les messages d'erreur à l'utilisateur

### 3. **Chemin du fichier de données**
- Par défaut : `~/.mycycle/data.json`
- Pour un projet spécifique : `--file ./data/mycycle.json`
- **Compatibilité web** : Le format est identique à l'export web, donc l'utilisateur peut importer/export entre CLI et web

### 4. **Formats de date**
- **Entrée** : `YYYY-MM-DD` ou `DD/MM/YYYY`
- **Sortie** : Format français complet ou court selon la commande

### 5. **Validation des entrées**
- La CLI valide automatiquement les dates, types de symptômes, niveaux de flux/sévérité
- Si une entrée est invalide, la CLI affiche une erreur et retourne un code non-nul

---

## 🔧 Exemples complets

### Exemple 1 : Aider l'utilisateur à enregistrer ses règles
```
Utilisateur: "J'ai mes règles depuis hier"

Agent:
1. Obtenir la date d'hier
2. Exécuter: node cli/mycycle.js add-period --start 2026-11-27 --flow medium
3. Confirmer: "J'ai enregistré vos règles commençant le 27 novembre avec un flux normal. Voulez-vous préciser la date de fin ?"
```

### Exemple 2 : Obtenir un résumé complet
```
Utilisateur: "Quel est mon statut actuel ?"

Agent:
1. Exécuter: node cli/mycycle.js today --json
2. Exécuter: node cli/mycycle.js predict --json
3. Exécuter: node cli/mycycle.js stats --json
4. Synthétiser les informations :
   - Jour du cycle
   - Phase actuelle
   - Prochaines règles
   - Statistiques récentes
```

### Exemple 3 : Enregistrer plusieurs symptômes
```
Utilisateur: "Hier j'ai eu des crampes sévères et des maux de tête"

Agent:
1. Obtenir la date d'hier
2. Exécuter: node cli/mycycle.js add-symptom --date 2026-11-27 --type cramps --severity severe
3. Exécuter: node cli/mycycle.js add-symptom --date 2026-11-27 --type headache --severity medium
4. Confirmer: "J'ai enregistré 2 symptômes pour le 27 novembre"
```

---

## ⚠️ Limitations et notes

1. **Exécution depuis la racine du projet** : La CLI doit être exécutée depuis `/home/debian/miniproj/mini-project-template/` pour trouver les modules `src/utils/`

2. **Compatibilité ESM** : Node.js 18+ requis (pour le support des modules ES)

3. **Fichier de données** : Si le fichier n'existe pas, il est créé automatiquement avec des données par défaut

4. **Sécurité** : La commande `clear` nécessite `--force` pour éviter les suppressions accidentelles

5. **Formatage des dates** : Les dates sont toujours normalisées à minuit (heure locale)

---

## 📝 Historique des versions

- **v1.0.0** : Version initiale avec toutes les commandes de base

---

## 🤝 Contribution

Les contributions à cette skill sont les bienvenues. Veuillez respectez les conventions du projet MyCycle.

---

*Généré pour le projet MyCycle - Application de suivi du cycle menstruel*
