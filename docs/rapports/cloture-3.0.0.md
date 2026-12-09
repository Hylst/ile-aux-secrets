# Clôture du grand arc, 3.0.0

Date : 09/12/2026. Version : 3.0.0. Schéma de sauvegarde : 6, inchangé.

## Objectif

Fermer l'étape I du grand arc : équilibrer les indices, les objets et les fins,
couvrir les cinq fins par un parcours, auditer le jeu, aligner la documentation
et décider du badge « En chantier ». Aucune nouvelle scène n'est ajoutée sans
question nouvelle.

## Audit de contenu

- 56 indices produits par le jeu, aucun drapeau consommé sans production.
- Aucun avertissement de graphe, aucune exigence d'objet sans source en jeu.
- Un seul objet n'est exigé par aucun choix : la règle de cartographe. C'est
  assumé depuis la 2.14.0, c'est un objet de famille que le joueur peut
  emporter, pas une clé.

## Écarts corrigés

- Le sceau des veilleurs était donné au quai mais seuls des drapeaux
  conditionnaient les trois gestes finaux. Il devient une condition mécanique,
  sans être consommé : le choix verrouillé nomme « Objet requis : Sceau des
  veilleurs ». Un test rouge précède la correction.
- La fin « Trésor découvert » n'avait pas de parcours E2E déclenché en jeu,
  contrairement aux quatre autres. Un parcours depuis la montagne, sans les
  deux énigmes, vérifie la fin et son historique.

## Livré

- Version 3.0.0 dans `package.json`, `lib/game-data.ts` et l'écran titre.
- Un verrou E2E du sceau et un parcours E2E de chaque fin.
- Le badge « En chantier » retiré du portail, la fiche publique et le sitemap
  alignés, les documents de jeu et de plateforme mis à jour.

## Preuves

- 203 tests Vitest, 22 fichiers.
- 66 E2E Playwright en local et 66 en production.
- Lighthouse production du titre : performance 0,97, accessibilité, bonnes
  pratiques et SEO 1,00, CLS 0.
- `check-touch` 13/13 en production, `check-a11y` 0 commande sans nom,
  `check-prod` 342 contrôles et 88 pages, `check-save-resilience` 2 clés,
  `platform-smoke` 92 applications, `check-ocr-names` 207 images sans
  avertissement.

## Limites

- Aucun appareil iPhone ou Android réel, aucun lecteur d'écran réel.
- Écoute humaine des voix et des boucles non faite.
- Resoumission du sitemap dans Search Console manuelle.
