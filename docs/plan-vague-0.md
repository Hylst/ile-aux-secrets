# Plan de la vague 0, fiabilisation 2.8.1

Date d'ouverture : 07/12/2026
Statut : terminé le 07/12/2026
Portée : outillage, tests et documentation. Aucun changement de gameplay.

## Objectif

Transformer les preuves manuelles des vagues 1 et 2 en garde-fous reproductibles.
Chaque affirmation de couverture doit pouvoir être rejouée par une commande, et
la portée réelle d'un garde-fou doit être écrite à côté de son résultat.

## Non-objectifs

- Aucune nouvelle scène, aucun nouveau média, aucune nouvelle fin.
- Aucun changement du schéma de sauvegarde.
- Aucune refonte visuelle ou narrative.
- Aucune promesse de couverture appareil réel sans appareil réel.

## Tâches

| # | Tâche | Livrable | Preuve attendue |
| --- | --- | --- | --- |
| 1 | E2E dans le dépôt | `e2e/`, `playwright.config.ts`, serveur statique local, scripts `test:e2e` et `test:e2e:prod`, workflow GitHub | Parcours principal, quatre fins, deux énigmes, cinq viewports, zéro erreur console |
| 2 | Matrice de sauvegarde | Tests Vitest des schémas 1 à 6, sauvegarde corrompue, secours et fin en cours | Table de migration complète, 0 exception, état final invariant |
| 3 | Tactile 2.8.0 | Section 13 de `check-touch.mjs` étendue à la cale, au compas, à l'horloge et aux serments | Taps réels, cibles à 44 px, fin La Passeuse atteinte au doigt |
| 4 | Accessibilité du jeu | `check-a11y.mjs` démarre L'Île aux secrets et audite le carnet et la carte | Nom, motivation, carnet et carte parcourus, 0 commande sans nom |
| 5 | Performance | Budgets écrits et mesure Lighthouse mobile | Quatre pages mesurées, seuils documentés, écarts expliqués |
| 6 | Appareils réels | `docs/qa-appareils.md` | Protocole iPhone Safari et Android Chrome, gestes et critères de sortie |
| 7 | Livraison | Version 2.8.1, build, copie, déploiement, documents | Build servi, hash comparé, garde-fous de plateforme à 0 |

## Budgets

- Performance Lighthouse mobile : au moins 0,80 sur le titre et la carte.
- Accessibilité Lighthouse : 1,00 sur les pages mesurées.
- CLS : moins de 0,10.
- JavaScript initial : pas plus de 10 % au-dessus du build 2.8.0.
- Poids total du build : moins de 20 Mo.
- Nouveaux médias par lot : moins de 2 Mo.

## Définition de fait

Une tâche est faite quand la source est commitée, le build passe, la preuve
locale est rejouée, la production est vérifiée, les cinq viewports sont
couverts, aucune erreur console ni requête externe n'apparaît, et la
documentation dit exactement ce qui est couvert et ce qui ne l'est pas.

## Décisions d'exécution

- Le travail se fait sur `main` dans le dépôt source du jeu, comme les vagues
  précédentes. Raison : le flux build, copie et déploiement est déjà branché sur
  ce dépôt, et les commits restent petits. Coût si erreur : pas d'isolation de
  branche, rattrapable par un revert.
- Les tests E2E utilisent des sauvegardes semées pour les fins et un parcours
  complet pour le chemin principal. Raison : les fins ne doivent pas dépendre
  d'une partie de quarante minutes. Coût si erreur : une régression de milieu de
  parcours resterait invisible, ce que le parcours complet compense.
- La CI E2E reste sur Chromium uniquement. Raison : WebKit et Firefox ne sont
  pas installés sur ce poste et doublent le temps sans prouver Safari réel.
  Coût si erreur : Safari reste couvert par le protocole appareil réel.
