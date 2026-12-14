# Planning MyCycle — suivi de cycle menstruel

**Date de rédaction** : jeudi 27 novembre 2026
**Deadline du sujet** : lundi 30 novembre 2026 (J0)
**État actuel (post-merge, lun 30/11 ~11h45)** : merge avec le travail du binôme fait
(architecture retenue : CSS globaux + design system `global.css` + `ThemeContext` +
composant `Modal` + 44 tests + CLI enrichie + skill). Build ✓, 44/44 tests ✓,
CLI testée ✓, visuels re-vérifiés par screenshots (collisions de classes scopées).
Il reste surtout `report.md` (H3, obligatoire).

## Contraintes du sujet (rappel)

- ~20 fichiers de code (✓ atteint), ~50 commits (à accélérer : commit à chaque étape)
- Application **au moins partiellement utilisable par un agent** → CLI Node obligatoire
- Fichier `report.md` avec réflexion sur le processus de travail
- README à jour avec le plan

---

## 1. Backlog exhaustif des fonctionnalités

Légende : ✅ déjà fait · 🔴 P0 must · 🟠 P1 should · 🟡 P2 could · ⚪ P3 won't (ce sprint)

### A. Suivi des règles (cœur de l'app)
| # | Fonctionnalité | Priorité | Statut |
|---|---|---|---|
| A1 | Enregistrer une période (début, fin, niveau de flux) | P0 | ✅ |
| A2 | Modifier / supprimer une période existante (UI d'édition) | P0 | ✅ (edit/delete dans le détail du jour, calendrier) |
| A3 | Chevauchement de périodes **bloquant** (ajout impossible sur un jour déjà couvert, web + CLI) | P1 | ✅ |
| A4 | Bouton rapide « Mes règles commencent aujourd'hui » | P1 | ✅ (bouton 1-clic accueil) |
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
| E6 | Corrélation symptômes ↔ phase (top symptômes de chaque phase) | P1 | 🔴 |
| E7 | Export des stats en CSV / PDF | P2 | 🟡 |

### F. Paramètres, données & vie privée
| # | Fonctionnalité | Priorité | Statut |
|---|---|---|---|
| F1 | Réglage manuel durées moyennes (cycle, règles) | P0 | ✅ |
| F2 | Export / import JSON | P0 | ✅ |
| F3 | Réinitialisation des données (avec confirmation) | P0 | ✅ |
| F4 | Mode sombre réellement appliqué (thème CSS) | P1 | ✅ (ThemeContext + `data-theme` sur `<html>`) |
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
| H1 | Tests unitaires `node --test` sur `utils/cycle.js` + `utils/dates.js` | P1 | ✅ (44 tests dans `src/utils/cycle.test.js`, `npm test`) |
| H2 | README à jour (install, CLI, structure) + ce PLANNING.md | P0 | ✅ |
| H3 | `report.md` : réflexion sur le processus (agent, facilités, difficultés) | P0 | 🔴 (obligatoire) |
| H4 | ~50 commits (rythme : commit à chaque fonctionnalité) | P0 | 🟠 (merge effectué, compteur à vérifier après push) |
| H5 | Accessibilité de base (labels, contrastes, focus clavier) | P1 | 🟠 |
| H6 | Responsive desktop soigné (navbar top, grilles) | P1 | 🟠 |
| H7 | PWA installable (icône propre, manifest complet) | P2 | 🟡 |

---

## 2. Planning jour par jour

### Jeudi 27 (J-3) — Fondations « agent » + finitions P0 web
- Matin : ✅ refactorisation propre (faite)
- Après-midi :
  - **G1 CLI** `cli/mycycle.js` (commande par commande, testée à la main)
  - **A2** édition/suppression de période dans l'UI (calendrier + dashboard)
  - **A4** bouton « règles commencent aujourd'hui »
  - **F4** mode sombre câblé (`data-theme` sur `<html>` + variables CSS)
  - commit à chaque étape

### Vendredi 28 (J-2) — Qualité + skill
- **H1** tests unitaires des utils (`node --test`), script `npm test`
- **G2** skill Vibe `skills/mycycle/SKILL.md` + test « l'agent utilise la CLI »
- **E6** top symptômes par phase dans les stats
- **B5** (si temps) température basale + humeur quotidienne
- **F5** onboarding 1er lancement (si temps)
- **H5/H6** accessibilité + responsive desktop
- commits fréquents

### Samedi 29 (J-1) — Polissage
- **F6** notifications navigateur (si temps, sinon documenté)
- **E7** export CSV (si temps)
- **H7** icône PWA propre
- Revue complète de l'UX (parcours utilisateur de bout en bout)
- `npm run build` + test manuel de toutes les pages
- Mise à jour README (section CLI + skill + plan)

### Dimanche 30 (J0) — Livrables
- **H3** rédaction de `report.md` (processus, choix techniques, difficultés, ce que l'agent a apporté)
- Vérification finale : build, CLI, tests, parcours web
- Commit final + push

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
