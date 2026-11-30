# Planning MyCycle — suivi de cycle menstruel

**Date de rédaction** : jeudi 27 novembre 2026
**Deadline du sujet** : lundi 30 novembre 2026 (J0)
**Dernière mise à jour** : jeudi 27/11 ~10h — bilan : 10 commits, 32 fichiers de code
(src + cli + skill), CLI ✅, skill ✅, README/PLANNING ✅.

## Contraintes du sujet (rappel)

- ~20 fichiers de code (✓ atteint : 32), ~50 commits (10 actuellement → commit à chaque étape)
- Application **au moins partiellement utilisable par un agent** → ✅ CLI + skill faits
- Fichier `report.md` avec réflexion sur le processus de travail → **reste à faire**
- README à jour avec le plan → ✅

---

## 1. Backlog exhaustif des fonctionnalités

Légende : ✅ déjà fait · 🔴 P0 must · 🟠 P1 should · 🟡 P2 could · ⚪ P3 won't (ce sprint)

### A. Suivi des règles (cœur de l'app)
| # | Fonctionnalité | Priorité | Statut |
|---|---|---|---|
| A1 | Enregistrer une période (début, fin, niveau de flux) | P0 | ✅ |
| A2 | Modifier / supprimer une période existante (UI d'édition) : historique éditable sur le Dashboard + ✏️/🗑️ dans le détail du jour du Calendrier, `PeriodTracker` en mode édition | P0 | ✅ |
| A3 | Avertissement de chevauchement de périodes | P1 | ✅ |
| A4 | Bouton rapide « Règles commencées aujourd'hui » (1 clic, désactivé si déjà noté) | P1 | ✅ |
| A5 | Historique des périodes trié, avec durée | P1 | ✅ (partiel : tri OK, édition = A2) |
| A6 | Flux renseigné jour par jour (et pas seulement par période) | P2 | ⚪ |
| A7 | Périodes prévues vs réelles (comparaison prédiction/réalité) | P2 | ⚪ |

### B. Symptômes & journal quotidien
| # | Fonctionnalité | Priorité | Statut |
|---|---|---|---|
| B1 | Ajouter un symptôme (type, intensité, notes, date) | P0 | ✅ |
| B2 | Éditer / supprimer un symptôme | P0 | ✅ |
| B3 | Filtres par catégorie + recherche textuelle | P1 | ✅ |
| B4 | Noms de symptômes résolus en français partout | P0 | ✅ (corrigé) |
| B5 | Autres données journalières : température basale, glaire cervicale, rapports, contraception, poids, sommeil, humeur | P1 | 🔴 (température + humeur suffisent) |
| B6 | Note libre par jour (journal) | P2 | 🟡 |
| B7 | Graphique de l'humeur sur le mois | P2 | ⚪ |

### C. Prédictions & phases
| # | Fonctionnalité | Priorité | Statut |
|---|---|---|---|
| C1 | Phase du jour affichée (5 phases) | P0 | ✅ |
| C2 | Prédiction prochaines règles / ovulation / fenêtre fertile | P0 | ✅ |
| C3 | Compte à rebours « dans X jours » | P1 | ✅ |
| C4 | Jour du cycle (J1 = 1er jour des règles) | P1 | ✅ |
| C5 | Probabilité de fertilité du jour | P2 | ⚪ |
| C6 | Mode « essai bébé » vs « contraception » (change les prédictions affichées) | P2 | ⚪ |

### D. Calendrier
| # | Fonctionnalité | Priorité | Statut |
|---|---|---|---|
| D1 | Calendrier mensuel avec codes couleur par phase | P0 | ✅ |
| D2 | Navigation mois précédent/suivant + sélecteur de mois + « Aujourd'hui » | P1 | ✅ |
| D3 | Détail du jour (période, symptômes, phase) | P0 | ✅ |
| D4 | Ajout rapide période/symptôme depuis le jour sélectionné | P1 | ✅ |
| D5 | Semaine commençant lundi (corrigé) | P0 | ✅ |
| D6 | Vue « cycle » en anneau (progression dans le cycle) | P2 | ⚪ |
| D7 | Édition d'un événement depuis le calendrier | P2 | ⚪ |

### E. Statistiques & insights
| # | Fonctionnalité | Priorité | Statut |
|---|---|---|---|
| E1 | Durée moyenne cycle / règles, régularité | P0 | ✅ |
| E2 | Répartition des phases (%) | P1 | ✅ |
| E3 | Symptômes les plus fréquents + par phase | P1 | ✅ |
| E4 | Historique des cycles (barres) | P1 | ✅ |
| E5 | Insights textuels personnalisés | P1 | ✅ |
| E6 | Corrélation symptômes ↔ phase — compte par phase ✅, **top symptômes de chaque phase** reste à faire | P1 | 🟠 partiel |
| E7 | Export des stats en CSV / PDF | P2 | 🟡 |

### F. Paramètres, données & vie privée
| # | Fonctionnalité | Priorité | Statut |
|---|---|---|---|
| F1 | Réglage manuel durées moyennes (cycle, règles) | P0 | ✅ |
| F2 | Export / import JSON | P0 | ✅ |
| F3 | Réinitialisation des données (avec confirmation) | P0 | ✅ |
| F4 | Mode sombre câblé : `data-theme` sur `<html>` via le provider + bloc `[data-theme='dark']` dans global.css (variables uniquement) + plus aucune couleur en dur (`white` → variables) | P1 | ✅ |
| F5 | Onboarding premier lancement (configurer son cycle) | P1 | 🔴 |
| F6 | Notifications navigateur (rappel règles/ovulation) via Notification API | P2 | 🟡 |
| F7 | Données 100 % locales, mention vie privée | P0 | ✅ (README) |
| F8 | Multi-profils / comptes | P3 | ⚪ |

### G. Utilisable par un agent (OBLIGATION DU SUJET)
| # | Fonctionnalité | Priorité | Statut |
|---|---|---|---|
| G1 | **CLI Node** `cli/mycycle.js` : `today`, `predict`, `add-period`, `add-symptom`, `list`, `stats`, `export`, `import` — même logique métier (`src/utils/`) réutilisée, données dans un fichier JSON (`--file`, défaut `~/.mycycle/data.json`) au même format que l'export web | P0 | ✅ |
| G2 | **Skill Vibe** `.vibe/skills/mycycle/SKILL.md` (+ `references/commands.md`) : enseigne à l'agent quand/how utiliser la CLI | P1 | ✅ |
| G3 | Serveur MCP (alternative à la CLI) | P3 | ⚪ (CLI suffit) |

### H. Qualité & livrables
| # | Fonctionnalité | Priorité | Statut |
|---|---|---|---|
| H1 | Tests unitaires `node --test` sur `utils/cycle.js` + `utils/dates.js` + `utils/storage.js` | P1 | 🔴 (pas de dossier tests/) |
| H2 | README à jour (install, CLI, skill, structure) + ce PLANNING.md | P0 | ✅ |
| H3 | `report.md` : réflexion sur le processus (agent, facilités, difficultés) | P0 | 🔴 (obligatoire, pas fait) |
| H4 | ~50 commits (rythme : commit à chaque fonctionnalité) | P0 | 🔴 (10 actuellement) |
| H5 | Accessibilité de base (labels, contrastes, focus clavier) | P1 | 🟠 |
| H6 | Responsive desktop soigné — media queries présents dans 4 fichiers CSS, à vérifier/compléter | P1 | 🟠 partiel |
| H7 | PWA installable — manifest ✅, icône par défaut (vite.svg) à remplacer | P2 | 🟡 partiel |

---

## 2. Planning jour par jour

### Jeudi 27 (J-3) — ✅ fait : refacto propre, G1 CLI, G2 skill, H2 README/PLANNING,
✅ A2/A4 (édition périodes + bouton 1-clic), ✅ fix visuels majeurs (passage aux
CSS Modules + typographie de base globale — les classes globales se télescopaient,
ex: `.phase-info` dans CyclePhase et Stats)
1. ~~**A2** édition/suppression de période dans l'UI~~ ✅ (4ba5953 + 6ad47c6)
2. ~~**A4** bouton rapide « Règles commencées aujourd'hui »~~ ✅ (4ba5953)
3. ~~**F4** mode sombre câblé~~ ✅ (vérifié par screenshot dark)
4. **H1** tests unitaires `node --test` (`tests/*.test.js`) + script `npm test`
- commit à chaque étape

### Vendredi 28 (J-2) — Stats + UX
- **E6** top symptômes de chaque phase (page Stats)
- **F5** onboarding 1er lancement (longueur cycle, longueur règles, 1re période)
- **H5/H6** accessibilité (labels, focus) + responsive desktop
- **B5** température basale + humeur quotidienne (si temps)

### Samedi 29 (J-1) — Polissage
- **F6** notifications navigateur (si temps, sinon documenté dans README)
- **E7** export CSV (si temps)
- **H7** icône PWA propre (SVG)
- Revue UX de bout en bout + `npm run build` + test manuel de chaque page
- Vérification CLI + skill (`/reload` puis test du skill mycycle)

### Dimanche 30 (J0) — Livrables
- **H3** rédaction de `report.md` (obligatoire : processus, choix, facilités/difficultés, apport de l'agent)
- Vérification finale : `npm run build`, `npm test`, commandes CLI, parcours web
- Commit final (+ push si le remote est configuré)

---

## 3. Architecture de la partie « agent » (décision)

- La CLI et le web **partagent la même logique métier** : `src/utils/cycle.js`,
  `src/utils/dates.js`, `src/constants/cycle.js` sont importées directement par la CLI
  (Node 18+, ESM, `"type": "module"` déjà dans package.json).
- **Stockage CLI** : fichier JSON (`~/.mycycle/data.json` par défaut, `--file` sinon),
  même schéma que l'export web `{ periods, symptoms, settings }` → l'utilisateur peut
  importer ce fichier dans l'app web (bouton existant) et vice versa.
- **Skill** : `skills/mycycle/SKILL.md` décrit les commandes CLI et quand les utiliser.

## 4. Stratégie de commits

Objectif ~50 commits. Règle : **un commit par fonctionnalité/fix**, message en
`type[scope]: description` (ex: `feat[cli]: add-period command`). Ne jamais commit
`node_modules` ni `dist` (déjà dans `.gitignore`). Le dossier `events/` est commité
(hook du sujet).

## 5. Répartition si groupe de 2–3

- **Personne 1** : CLI + skill + tests (G1, G2, H1) + report.md
- **Personne 2** : finitions web P0/P1 (A2, A4, F4, F5, E6, H5, H6)
- **Personne 3** (si 3) : P2 (F6, E7, H7) + relecture UX + README
- Daily : 1 commit de synchro par personne minimum, revue de code croisée le samedi.
