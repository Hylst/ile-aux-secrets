# Suivi d'exécution du plan d'enrichissement

Mis à jour le 6 décembre 2026. La spécification reste
[`plan-enrichissement.md`](./plan-enrichissement.md). Ce fichier consigne
l'exécution réelle, les preuves et les écarts, vague par vague.

## Règles d'exécution

- Une vague regroupe des lots cohérents et se termine par une version jouable.
- Aucun lot n'est déclaré fait sans tests, build et parcours navigateur.
- Une décision qui s'écarte du plan est écrite ici avant d'être codée.
- La documentation du jeu et de la plateforme passe avant le commit de build.
- Les tests sur appareil réel restent une action manuelle séparée.

## Tableau des vagues

| Vague | Lots | Version | Statut | Preuves |
| --- | --- | --- | --- | --- |
| 1 | Lot 2, hypothèses et recherche ; tâche 6.1 | 2.7.0 | fait, production 2701 | 101 tests, 5 viewports, E2E local et production |
| 2 | Lot 1, acte V de la mémoire des veilleurs | 2.8.0 | à faire | dépend de la décision sur la fin de la Passeuse |
| 3 | Lot 3, voix et carnet sonore | 2.9.0 | à faire | dépend du lot 1 pour la voix de Marie |
| 4 | Lot 4, Émile et le présent | 2.10.0 | à faire | dépend du lot 1 pour la chapelle basse |
| 5 | Lot 5, cartes corrigées | 2.11.0 | à faire | dépend du lot 1 pour la route alternative |
| 6 | Lots 6 et 7, confort, CI, Lighthouse et clôture | 2.12.0 | à faire | dépend des vagues 1 à 5 |

## Vague 1 : lot 2 et recherche

Statut : fait, déployé en 2701, production vérifiée.

### Livré

- Onglet Hypothèses avec quatre questions et deux lectures par question.
- Deux ou trois indices découverts à relier, trois maximum.
- Verdicts compatible, contradictoire, fragile, insuffisant, sans validation
  d'une réponse unique.
- Note de journal et phrase d'épilogue conditionnelle.
- Recherche sans accents, filtres Tous, À relire et Reliés.
- Compteur de preuves reliées dans le menu pause.
- Sauvegarde schéma 6, migration 5 vers 6 et nettoyage défensif.
- Rapport détaillé : [`rapports/lot-2-hypotheses.md`](./rapports/lot-2-hypotheses.md).

### Preuves

- 101 tests Vitest, 7 fichiers.
- Typecheck, validation de contenu, rapport de contenu et build verts.
- E2E local 320, 390, 1024, 1440 et 1920 px : relier, délier, contradiction,
  rechargement, recherche, filtre, compteur pause, zéro débordement, zéro
  erreur console.
- E2E de production : mêmes contrôles sur https://games.hylst.fr/ile-aux-secrets/, zéro erreur console, zéro requête échouée.
- `check-prod` 342 contrôles HTTP et 88 pages, `check-touch` 13/13, `platform-smoke` 92 applications, `check-save-resilience` à 0 et `check-a11y` à 0.
- Aucun nouveau média, donc aucun OCR à refaire pour cette vague.

### Limites

- Pas de test sur iPhone ou Android réel.
- L'épilogue conditionnel est couvert par test unitaire, pas par un parcours
  de fin complet dans cette vague.
- Le lot 1 n'est pas commencé.

### Décisions

- Une hypothèse contestée peut être retenue : le carnet doit montrer la
  contradiction, pas l'interdire.
- Les liens invalides sont retirés silencieusement au chargement pour ne pas
  bloquer une sauvegarde ancienne.
- Le compteur additionne les liens, pas les indices uniques, pour refléter le
  travail d'enquête question par question.

## Vague 2 : lot 1, à faire

La vague 2 ne démarre qu'après une décision explicite sur la fin de la
Passeuse : quatrième fin autonome ou variante conditionnelle des trois fins
existantes. Le plan penche pour une fin supplémentaire enregistrée dans
l'historique, sans écraser les autres. Tant que la décision n'est pas prise, les
tâches 1.2 à 1.5 restent bloquées ; la tâche 1.1, le livre de bord de 1782,
peut être écrite sans risque.
