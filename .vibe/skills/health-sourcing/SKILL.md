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
**Ameli.fr** (Assurance Maladie), **Onsexprime.fr** (édité par Santé publique
France), **INSERM**.

## Sources éthiques — organismes à scandales = interdits

**Ne jamais utiliser comme source un organisme privé à but lucratif ayant des
condamnations documentées pour tromperie sanitaire.** La liste des domaines
blacklistés vit dans `BLOCKED_SOURCE_DOMAINS` (`src/constants/cycle.js`) et le
hook `source-check-post-tool` bloque tout ajout qui y figure. Exemples documentés :

- `msdmanuals.com` / `merck.com` — Merck & Co., affaire **Vioxx** (retrait mondial
  en 2004, condamnation à ~4,85 milliards $ en 2007)
- `purduepharma.com` — affaire des **opioïdes**

Privilégier les **institutions publiques indépendantes** : NHS (service public UK),
Assurance Maladie / Ameli.fr, Santé publique France (Onsexprime.fr), INSERM.

## Citations verbatim obligatoires

Les textes éducatifs affichés à l'utilisateur doivent être des **citations tirées
verbatim des sources**, pas des paraphrases de l'agent :

- champ `quote` de `PHASE_INFO` : citation entre guillemets « … » ;
- si la source est en anglais et que `quote` est une traduction, remplir aussi
  `quoteOriginal` avec le **texte original anglais** (affiché sous la traduction) ;
- ne jamais inventer une citation : la recopier depuis la page de la source
  (vérifier le texte avec `open_url` / curl avant de la recopier).

## Croisement obligatoire (≥ 2 sources indépendantes)

**Aucun fait de santé ne peut être cité s'il n'est pas confirmé par au moins 2
sources de domaines différents** (ex. nhs.uk + ameli.fr, ou nhs.uk +
plannedparenthood.org). Une fois le croisement effectué, on a une liste
d'informations vérifiées par plusieurs sources fiables, et on cite l'une de ces
sources sur l'information vérifiée.

Procédure :

1. Extraire le fait exact depuis la 1ʳᵉ source (page lue, texte copié).
2. Chercher le **même fait** dans une 2ᵉ source d'un **autre domaine**
   (vérifier la page, pas seulement un extrait de moteur de recherche).
3. Dans `PHASE_INFO[phase]` : `verifiedBy = [source1, source2, ...]` (≥ 2 domaines
   distincts) et `citedSource = l'une des sources de verifiedBy` (celle dont la
   citation `quote` est affichée).
4. Afficher le croisement dans l'UI (footer « ✅ fait vérifié par croisement (N
   sources indépendantes) : … »).
5. Couvrir par un test : `verifiedBy.length >= 2`, au moins 2 domaines distincts,
   `citedSource ∈ verifiedBy`.

Le hook `source-check-post-tool` compte les domaines des URLs présentes dans
chaque édition : < 2 domaines = rappel automatique de croisement.

## Checklist à chaque ajout / modification de contenu éducatif

1. Identifier l'affirmation factuelle (durée, fenêtre fertile, symptôme, mécanisme hormonal…).
2. Choisir la source fiable la plus pertinente dans `SOURCES` (ou en ajouter une, URL vérifiée 200).
3. Référencer la source depuis le contenu : `PHASE_INFO[].sources`, `HEALTH_SOURCES`, `PREDICTION_NOTE`, etc.
4. **Afficher la source dans l'UI** : lien « 📖 Source : … » à côté du texte concerné
   (ex. `.phase-education-sources` dans Stats, `.predictions-note` dans Predictions).
5. Ajouter / mettre à jour un test dans `src/utils/cycle.test.js`
   (chaque phase sourcée, URLs en `https://`, cohérence avec `SOURCES`).
6. Vérifier : `npm test` (tous les tests passent) + `npm run build` +
   screenshot devlog si l'UI change : `npm run build` + `node scripts/serve-dist.js 4180`
   (détaché) puis `npm run devlog -- shot <nom> http://localhost:4180/<route> 390 844`
   (réécriture auto localhost→IP, lock + timeout intégrés — voir README « Devlog »).
7. Le `MEDICAL_DISCLAIMER` doit rester à proximité de tout contenu éducatif.

## Anti-patterns interdits

- ❌ Inventer un chiffre, une durée ou un pourcentage sans source.
- ❌ Citer un fait non croisé : il faut ≥ 2 sources de domaines différents dans `verifiedBy` avant de choisir `citedSource`.
- ❌ Paraphraser au lieu de citer : le texte affiché doit être une citation verbatim (`quote` + `quoteOriginal` si traduction).
- ❌ Utiliser un domaine de `BLOCKED_SOURCE_DOMAINS` (organisme à scandale, ex. Merck/Manuel MSD).
- ❌ Réutiliser une URL sans l'avoir re-vérifiée (les pages changent, des 404 apparaissent).
- ❌ Écrire du contenu éducatif dans un composant sans lien de source à côté.
- ❌ Modifier `PHASE_INFO` sans mettre à jour ses `sources`, sa `quote` et les tests.

## Rappel automatique

Le hook `source-check-post-tool` (`.vibe/hooks/source_check_hook.py`) scanne chaque
édition de fichier `src/` / `cli/` : si le contenu édité contient des termes de santé
(ovulation, fertile, SPM, hormone, grossesse…) sans URL de source, il envoie un
rappel automatique. Si tu le vois, applique cette checklist avant de continuer.
