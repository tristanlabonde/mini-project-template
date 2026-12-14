---
name: node-app-development
description: Créer, développer et maintenir une application Node.js utilisant npm. Appliquer les bonnes pratiques de développement, vérifier visuellement chaque changement graphique dans un navigateur avec des captures d'écran, suivre les tests à réaliser et maintenir le README à jour. Utiliser ce skill pour les créations, ajouts de fonctionnalités, corrections et refactorisations d'une application Node.js.
---

# Développement d'applications Node.js

## 1. Comprendre le projet avant d'intervenir

- Lire `README.md`, `package.json`, les fichiers de configuration et les instructions du projet (notamment `AGENTS.md` s'il existe).
- Identifier l'architecture, les conventions, le framework, la version de Node.js et les scripts npm disponibles. Respecter les choix existants.
- Pour une application nouvelle, choisir la solution la plus simple adaptée au besoin ; ne pas imposer de framework ou d'architecture complexe sans justification.
- Définir les fichiers concernés et les critères de réussite. Limiter les modifications à la demande ; éviter les refactorisations et dépendances sans rapport.
- Préserver les modifications préexistantes de l'utilisateur.

## 2. Bonnes pratiques de développement

- Utiliser npm et respecter le `package-lock.json`. Préférer `npm ci` pour installer les dépendances d'un projet existant disposant d'un lockfile cohérent ; utiliser `npm install` si nécessaire pour créer ou modifier les dépendances.
- Réutiliser les composants, services, utilitaires et styles existants avant d'en créer de nouveaux.
- Respecter les responsabilités des modules, privilégier la lisibilité, des noms explicites et des fonctions cohérentes. Appliquer DRY, KISS, YAGNI et les principes SOLID lorsqu'ils sont pertinents, sans sur-ingénierie.
- Respecter le langage existant (JavaScript ou TypeScript), les règles de typage, de formatage et de lint. Éviter les contournements injustifiés du typage et les désactivations de règles.
- Valider les entrées aux frontières de confiance, traiter les erreurs et les opérations asynchrones. Ne jamais exposer de secrets ni les placer dans le dépôt ou le code client.
- Privilégier les dépendances existantes et maintenues ; justifier toute nouvelle dépendance. Ne pas effectuer de mise à jour majeure ou de correction destructive sans accord.
- Pour l'interface : respecter la charte graphique, les composants existants, le responsive, l'accessibilité (clavier, focus, contrastes, libellés) et les états de chargement, erreur et absence de données lorsque pertinents.
- N'ajouter des commentaires que lorsqu'ils expliquent une décision ou une logique non évidente.

## 3. Vérification visuelle obligatoire

Pour tout ajout ou changement visible de l'interface, même mineur :

1. Identifier la commande de démarrage et le port à partir de `package.json` et de la configuration. Réutiliser le serveur s'il fonctionne déjà ; sinon démarrer l'application avec le script npm approprié (par exemple `npm run dev`). Attendre qu'elle réponde.
2. Ouvrir réellement l'application dans un navigateur. Utiliser les outils de navigateur disponibles, ou Playwright si disponible. Si aucun outil ne permet de le faire, demander l'autorisation nécessaire pour installer/configurer un outil adapté plutôt que de prétendre avoir vérifié l'interface.
3. Naviguer jusqu'à la fonctionnalité, reproduire le parcours utilisateur et vérifier son comportement réel. Utiliser des données de test non sensibles.
4. Prendre une capture avant modification si possible et utile, puis obligatoirement une ou plusieurs captures après modification, montrant la fonctionnalité et son intégration dans la page. Pour un élément interactif, capturer les états significatifs (menu ouvert, formulaire, erreur, etc.). Vérifier aussi un affichage étroit si le changement affecte le responsive.
5. Enregistrer les captures dans `devlog/screenshots/` via le processus robuste du projet :
   `npm run build` puis `node scripts/serve-dist.js 4180` (serveur statique Node, lancé détaché avec `setsid`, fallback SPA),
   puis `npm run devlog -- shot <nom> http://localhost:4180/<route> 390 844`
   (`devlog.js` réécrit automatiquement `localhost` en IP du conteneur car firefox headless
   ne joint pas le loopback dans ce sandbox ; lock stale-proof + `timeout -k` + kill des
   `firefox-bin` orphelins intégrés, un shot ≈ 1 s). Les captures sont committées dans
   `devlog/` (ne JAMAIS les gitignorer — c'est le feedback visuel du projet).
   Le hook `ui-shot-post-tool` prend aussi des screenshots automatiquement après chaque
   édition de fichier UI. Ne pas capturer de secrets ni de données personnelles.
6. Ouvrir et examiner les images avec un outil capable de les interpréter visuellement. Contrôler l'alignement, les débordements, la lisibilité, les espacements, la cohérence avec le reste de l'application et les régressions visibles. Examiner aussi les erreurs de console et les requêtes échouées lorsque possible.
7. Corriger les défauts liés au changement, puis refaire la vérification et les captures correspondantes. Ne pas confondre la réussite d'une compilation ou la création d'un fichier PNG avec une validation visuelle.
8. Dans le bilan final, indiquer les chemins des captures, les parcours réellement vérifiés et les limites éventuelles. Arrêter uniquement les serveurs démarrés pour cette tâche lorsqu'ils ne sont plus utiles.

Si le navigateur, les permissions, l'authentification, les données, le serveur ou les capacités visuelles empêchent la vérification, préciser le blocage et marquer la validation visuelle comme **non réalisée** ou **partielle**. Ne jamais fabriquer de capture ni déclarer une vérification non effectuée. Ne pas présenter le changement comme entièrement validé dans ce cas.

## 4. Vérifications techniques et suivi des tests

- Identifier les scripts de vérification réellement présents dans `package.json` (lint, typecheck, build, test, etc.). Exécuter ceux qui sont pertinents et non destructifs, ainsi que les tests existants concernés, dans un environnement adapté.
- Vérifier les parcours nominaux, les cas limites, les entrées invalides, les erreurs, les régressions et, lorsque pertinent, les interactions entre composants et API.
- Ne pas créer automatiquement une suite de tests ni installer un framework de tests : le faire seulement si demandé ou déjà prévu par la tâche. Ne pas ignorer les tests existants pour autant.
- Utiliser le fichier de suivi des tests existant s'il convient ; sinon créer un unique `docs/TEST_PLAN.md`. Le maintenir à jour à chaque changement ayant un impact testable. Ne pas multiplier les fichiers de suivi.
- Pour chaque scénario pertinent, préciser la fonctionnalité, les préconditions, l'action, le résultat attendu, le type (unitaire, intégration, E2E ou manuel) et le statut réel. Exemple :

| ID | Fonctionnalité | Préconditions / action | Résultat attendu | Type | Statut |
| --- | --- | --- | --- | --- | --- |
| T-001 | Formulaire | Ouvrir le formulaire et soumettre des champs obligatoires vides | Erreurs visibles, aucune donnée enregistrée | E2E | À réaliser |

- Statuts possibles : `À réaliser`, `Automatisé (non exécuté)`, `Réussi (manuel)`, `Réussi (automatisé)`, `Échec`, `Bloqué`. Ajouter le détail ou la commande si utile. Invalider un ancien résultat si une modification le rend obsolète. Ne jamais marquer un scénario réussi sans l'avoir exécuté.
- Signaler les échecs et distinguer, dans la mesure du possible, les problèmes préexistants de ceux introduits par le changement. Ne pas supprimer ni affaiblir des tests pour faire passer les vérifications.

## 5. Maintenir le README

À chaque tâche, relire `README.md` (le créer s'il manque) et le mettre à jour pour refléter les changements pertinents. Conserver sa langue, sa structure et les informations encore valides.

Documenter selon les besoins :

- Les nouvelles fonctionnalités et leur utilisation.
- Les commandes npm d'installation, de démarrage, de build et de test, en vérifiant leur existence.
- Les prérequis, variables d'environnement (sans leurs valeurs secrètes), dépendances ou changements de configuration.
- Les évolutions d'architecture, d'API et les éventuelles étapes de migration qui concernent les utilisateurs ou développeurs.
- Le lien vers le plan de tests, lorsqu'il existe.

Ne pas transformer le README en journal de commits. Pour une modification purement interne qui ne change aucune information documentée, indiquer dans le bilan que le README a été vérifié et qu'aucune mise à jour n'était pertinente. Ne pas inventer de commande, fonctionnalité ou résultat.

## 6. Bilan de fin de tâche

Avant de terminer, relire les changements et vérifier :

- [ ] Le besoin est couvert et les conventions du projet sont respectées.
- [ ] Les vérifications techniques pertinentes ont été exécutées ou leur absence est justifiée.
- [ ] Pour un changement graphique, l'application a été ouverte, les captures prises et examinées, ou le blocage est clairement signalé.
- [ ] Le plan de tests est à jour ; les scénarios non réalisés restent identifiés.
- [ ] Le README est à jour, ou l'absence de changement est justifiée.
- [ ] Aucun secret, fichier temporaire ou changement non demandé n'a été ajouté au dépôt.

Présenter un bilan concis : fonctionnalités et fichiers modifiés, commandes et résultats réels, captures disponibles et constat visuel, tests réalisés et restant à faire, documentation mise à jour, éventuels blocages. Ne pas créer de commit ni pousser les changements sauf demande explicite.
