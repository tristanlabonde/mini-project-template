---
name: health-sourcing
description: Load this skill whenever adding or editing health/medical educational content in MyCycle — cycle phases, symptoms, ovulation, fertility window, PMS, predictions, notifications, disclaimers. Any factual health statement shown to the user MUST be sourced with a verified reliable source (SOURCES in src/constants/cycle.js, URL checked HTTP 200, displayed next to the text, covered by tests).
---

# Health sourcing — règle absolue dans MyCycle

**Toute information de santé présentée à l'utilisateur doit être sourcée.**
Pas d'exception, pas de "c'est connu" : si l'app affirme quelque chose sur le corps,
les règles, l'ovulation, la fertilité, les symptômes ou les hormones, une source
fiable et vérifiée doit accompagner le texte.

## Où déclarer les sources

Tout passe par `src/constants/cycle.js` :

- `SOURCES` : dictionnaire `name + url` des sources fiables. **N'y ajouter une source
  que si son URL répond HTTP 200** (vérifier : `curl -s -o /dev/null -w "%{http_code}" -L "<url>"`).
- `PHASE_INFO[phase].sources` : sources affichées en pied de chaque carte de phase (page Statistiques).
- `HEALTH_SOURCES` : bloc « Sources fiables pour aller plus loin » (page Statistiques).
- `PREDICTION_NOTE.source` : note sous les prédictions (prochaines règles, ovulation, fenêtre fertile).

Sources à privilégier (toutes publiques et vérifiables) : **NHS** (nhs.uk),
**Manuel MSD version grand public** (msdmanuals.com/fr/accueil), **Ameli.fr**
(Assurance Maladie), **Onsexprime.fr** (édité par Santé publique France), **INSERM**.

## Checklist à chaque ajout / modification de contenu éducatif

1. Identifier l'affirmation factuelle (durée, fenêtre fertile, symptôme, mécanisme hormonal…).
2. Choisir la source fiable la plus pertinente dans `SOURCES` (ou en ajouter une, URL vérifiée 200).
3. Référencer la source depuis le contenu : `PHASE_INFO[].sources`, `HEALTH_SOURCES`, `PREDICTION_NOTE`, etc.
4. **Afficher la source dans l'UI** : lien « 📖 Source : … » à côté du texte concerné
   (ex. `.phase-education-sources` dans Stats, `.predictions-note` dans Predictions).
5. Ajouter / mettre à jour un test dans `src/utils/cycle.test.js`
   (chaque phase sourcée, URLs en `https://`, cohérence avec `SOURCES`).
6. Vérifier : `npm test` (tous les tests passent) + `npm run build` +
   screenshot devlog si l'UI change (`node scripts/devlog.js shot <nom> <url> 390 844`).
7. Le `MEDICAL_DISCLAIMER` doit rester à proximité de tout contenu éducatif.

## Anti-patterns interdits

- ❌ Inventer un chiffre, une durée ou un pourcentage sans source.
- ❌ Réutiliser une URL sans l'avoir re-vérifiée (les pages changent, des 404 apparaissent).
- ❌ Écrire du contenu éducatif dans un composant sans lien de source à côté.
- ❌ Modifier `PHASE_INFO` sans mettre à jour ses `sources` et les tests.

## Rappel automatique

Le hook `source-check-post-tool` (`.vibe/hooks/source_check_hook.py`) scanne chaque
édition de fichier `src/` / `cli/` : si le contenu édité contient des termes de santé
(ovulation, fertile, SPM, hormone, grossesse…) sans URL de source, il envoie un
rappel automatique. Si tu le vois, applique cette checklist avant de continuer.
