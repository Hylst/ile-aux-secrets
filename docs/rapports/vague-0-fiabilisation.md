# Vague 0, fiabilisation 2.8.1

Date : 07/12/2026
Statut : terminé, production 2720 vérifiée
Périmètre : tests, outils et documentation. Aucun changement de gameplay.

## Journal d'exécution

### Tâche 1, E2E Playwright dans le dépôt

Livré :

- `playwright.config.ts`, `e2e/helpers.ts`, `e2e/parcours-complet.spec.ts`,
  `e2e/fins.spec.ts`, `e2e/responsive.spec.ts`.
- `scripts/serve-out.mjs`, serveur statique local avec le préfixe de production.
- `scripts/run-e2e-prod.mjs`, rejeu contre `https://games.hylst.fr/ile-aux-secrets/`.
- `.github/workflows/e2e.yml`, installation de Chromium, build et suite sur
  chaque push et chaque pull request.
- Scripts `test:e2e` et `test:e2e:prod`, `@playwright/test` 1.64.0.

Preuves :

- `pnpm test:e2e` : 10 tests, 10 réussis, 1,9 minute.
- Le parcours complet couvre les deux énigmes, l'épave, les six zones utiles et
  la fin L'Explorateur Accompli.
- Les trois autres fins passent par des sauvegardes semées : Trésor vers La
  Passeuse, Explorateur accompli, Départ sans trésor.
- Les cinq viewports 320, 390, 1024, 1440 et 1920 vérifient la carte, une scène
  et le journal sans débordement.
- `pnpm typecheck` : réussi.

Écart trouvé par la suite :

- Le premier parcours complet utilisait des clics directs sur les marqueurs de
  la carte pour la clairière et le village. Ces zones ne sont pas encore
  révélées à ce moment ; le test s'est bloqué. Le parcours suit désormais les
  choix de scène prévus, puis revient à la carte pour les zones débloquées par
  un objet. C'est exactement le type de faux positif que la vague 0 devait
  éliminer dans les anciens scripts manuels.

Limite :

- La CI ne couvre que Chromium. Safari, Firefox et les appareils réels restent
  couverts par le protocole de `docs/qa-appareils.md`.

### Tâche 2, matrice de sauvegarde

Livré :

- `lib/storage-matrix.test.ts` : schémas 1 à 6, fin en cours ramenée sur la
  carte, sauvegarde de secours écrite avec l'ancien schéma.
- `vitest.config.mts` : la suite Vitest ne ramasse plus les fichiers
  `e2e/*.spec.ts`, qui appartiennent à Playwright.

Preuves :

- `pnpm test` : 118 tests, 9 fichiers, 118 réussis.
- Les schémas 2, 3, 5 et 6 n'étaient pas couverts explicitement ; la matrice
  les verrouille désormais, avec conservation des drapeaux, de l'historique des
  fins, du chapitre, des entrées de journal et des hypothèses.
- La vue `ending` est ramenée sur la carte sans perdre la fin ni son historique.
- La sauvegarde de secours en schéma 1 est migrée jusqu'au schéma courant.

Constat honnête : ces tests passent du premier coup parce que le code de
migration était déjà correct. Ils ne prouvent pas un correctif, ils empêchent
une régression silencieuse sur les schémas qui n'étaient pas testés.

### Tâche 3, tactile 2.8.0

Livré :

- Section 13 de `deploy/check-touch.mjs` étendue à la cale de 1782, au compas,
  à l'horloge des marées, aux deux plaques et à la dernière porte.
- Le test part d'une sauvegarde de fin Trésor, tape les choix et les médaillons
  au doigt, vérifie les cibles à 44 px et lit la sauvegarde finale.

Preuves :

- `node deploy/check-touch.mjs` : 13 contrôles, 0 échec, 0 avertissement.
- La fin La Passeuse s'ouvre au doigt et l'historique contient bien deux fins.
- Le livre de bord de 1782 est récupéré automatiquement dans la chambre des
  cartes, et le choix final reste à 44 px.

Écarts de test corrigés en route :

- Le texte de scène est rendu en majuscules par la feuille de style ; les
  recherches de « Que faites-vous ? » et « Fin supplémentaire » devaient être
  insensibles à la casse.
- Le semis de sauvegarde par `localStorage.setItem` était écrasé par la
  sauvegarde de l'ancienne page au moment de la navigation. Le test utilise
  désormais un script injecté avant le nouveau document.

### Tâche 4, accessibilité du jeu

Livré :

- `deploy/check-a11y.mjs` ajoute L'Île aux secrets à sa liste par défaut et
  démarre réellement le jeu : nom, motivation, ouverture du carnet, retour à la
  carte, entrée dans une scène.
- Un démarrage personnalisé audite quatre états : onboarding, carte, carnet et
  scène.

Preuves :

- `node deploy/check-a11y.mjs --games=ile-aux-secrets` : 4 états, 0 commande
  sans nom, 0 échec.
- `node deploy/check-a11y.mjs --self-test` : 6/6.
- Contrôle de non-régression sur `tidalrun` et `centizap` : 0 commande sans nom,
  démarrage oui.

Limite :

- L'audit porte sur les noms accessibles des boutons, liens et rôles bouton. Les
  contrastes, l'ordre de tabulation, les alternatives des canvas et les champs
  de formulaire restent hors de portée de ce garde-fou.

### Tâche 5, performance et appareils

Livré :

- `docs/qa-performance.md` : résultats Lighthouse, budgets, commandes de
  reproduction et écarts d'accessibilité.
- `docs/qa-appareils.md` : protocole iPhone Safari et Android Chrome, parcours,
  preuves et critères de sortie.
- `scripts/serve-out.mjs` : route locale `__seed?state=map|scene` pour mesurer
  la carte et une scène sans modifier le jeu.

Mesures Lighthouse mobile sur la production :

| Page | Performance | Accessibilité | CLS | LCP |
| --- | --- | --- | --- | --- |
| Titre | 1,00 | 1,00 | 0,000 | 1 379 ms |
| Carte | 0,91 | 0,91 | 0,000 | 3 481 ms |
| Scène du village | 0,94 | 0,96 | 0,001 | 3 104 ms |

Écarts réels trouvés, non corrigés en 2.8.1 :

- Contraste insuffisant sur la carte et la scène, ratios de 1,60 à 3,84 pour un
  seuil de 4,5.
- Boutons d'indice de 20 x 20 px sur la carte, sous le minimum de 24 x 24 px.
- Libellé visible de l'inventaire (`8/9`, `89 %`) absent du nom accessible.

Décision : ces trois points passent dans la vague 6, avec la cible
d'accessibilité 1,00. Le plancher de 2.8.1 est fixé à 0,90, et les documents
disent explicitement que 1,00 n'est pas atteint.

Limites :

- L'écran de fin n'est pas une page froide : la sauvegarde le ramène sur la
  carte. Il est couvert par les E2E, pas par Lighthouse.
- Aucun iPhone ni Android réel n'a été testé. Le protocole existe, la mention
  « vérifié sur appareil réel » reste interdite.

### Tâche 6, livraison et production

Livré :

- Source `74a81ad` (2.8.1), build copié et commité `8bd125f`, déploiement
  Coolify 2720.
- Sitemap du portail au 07/12 pour L'Île aux secrets, déploiement 2723.
- Documentation de plateforme en 2.18.446.

Preuves de production :

- `https://games.hylst.fr/ile-aux-secrets/` répond 200, hash `d2fec06bea6990ba`,
  identique au fichier de plateforme, version 2.8.1 dans le chunk servi.
- `pnpm test:e2e:prod` : 10 tests, 10 réussis.
- `node deploy/check-touch.mjs` : 13 contrôles, 0 échec.
- `node deploy/check-a11y.mjs --games=ile-aux-secrets` : 4 états, 0 commande
  sans nom.
- `node deploy/check-prod.mjs` : 342 contrôles HTTP, 88 pages, 0 échec.
- `platform-smoke.mjs` : 92 applications, 0 échec critique.
- `check-assets`, `check-counts`, `check-lastmod --strict`, `check-docs`,
  `check-save-resilience` et `check-ocr-names` : 0 échec.
- CI GitHub du dépôt source : exécution `47741107330`, E2E vert en 2 min 47.
- `check-assets` et `check-counts` confirment 88 cartes, 88 builds et 3 badges
  `Nouveau`.

Limites restantes, écrites pour ne pas les oublier :

- Accessibilité Lighthouse à 0,91 sur la carte et 0,96 sur la scène. Les
  contrastes, les boutons d'indice de 20 px et le libellé de l'inventaire
  passent en vague 6, avec la cible 1,00.
- Aucun iPhone ni Android réel. Le protocole `docs/qa-appareils.md` est prêt.
- La CI E2E ne couvre que Chromium.
- Le badge « En chantier » de la carte de L'Île aux secrets reste à trancher.
- Les trois badges `Nouveau` du 01/12 expirent le 08/12.
- La resoumission du sitemap dans Search Console reste manuelle.
