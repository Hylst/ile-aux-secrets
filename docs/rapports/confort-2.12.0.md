# Lot 6 et 7 : confort, accessibilité et clôture, 2.12.0

Date : 08/12/2026. Version : 2.12.0. Schéma de sauvegarde : 6, inchangé.

## Objectif

Fermer les écarts d'accessibilité relevés depuis la 2.8.0, ajouter deux
emplacements de sauvegarde et un mode texte seul, et prouver le tout par des
mesures et des tests reproductibles, sans ajouter de contenu narratif.

## Livré

- Contrastes de la carte, de la scène, du journal, des fiches d'indice, des
  hypothèses, des objectifs et du carnet sonore. Une couleur `primary-readable`
  remplace les faibles opacités sur les textes dorés de petite taille. Les
  choix de scène ont un fond opaque et les états indisponibles restent lisibles.
- Deux emplacements de sauvegarde locale. L'ancienne clé reste l'emplacement 1,
  l'emplacement 2 vit dans une clé séparée avec son propre secours. La métadonnée
  porte le nom du joueur, la date et la durée. L'écran titre liste les deux
  parties avec Reprendre ou Commencer ; le menu pause indique l'emplacement actif
  et la réinitialisation ne supprime que celui-ci.
- Mode texte seul, persisté dans une préférence globale séparée de la partie.
  Il masque les particules, coupe la machine à écrire et affiche immédiatement
  l'écran titre. Réglable depuis l'écran titre et le menu pause, il reste actif
  après rechargement et ne dépend pas de l'emplacement chargé.
- Navigation clavier vérifiée sur les calques (ouverture, case à cocher, Échap,
  retour du focus), les marqueurs de carte et le carnet sonore (onglet Voix au
  clavier, lecteur atteint par tabulation, lecture à la barre d'espace).
- Tests de 320 à 1920 px, écran titre à deux emplacements en 320 px et zoom
  200 % sans débordement horizontal sur la carte, la scène et le journal.
- Audit de contraste axe-core dans un test permanent, onglet par onglet.

## Preuves

- 165 tests Vitest, 18 fichiers, dont les nouvelles préférences et les
  emplacements de sauvegarde.
- 51 E2E Playwright locaux, dont un test de mode texte seul, un test clavier,
  un test de contraste et un test des deux emplacements.
- `pnpm typecheck`, `pnpm content:validate`, `pnpm ci:verify` et `pnpm build`.
- Lighthouse local sur le build final : accessibilité 1,00 sur le titre, la
  carte et la scène ; bonnes pratiques 1,00 sur les trois après passage des
  textes de l'écran titre à 12 px ; CLS 0,000 à 0,001. Les performances locales
  ne sont pas comparables à la production, le serveur de test ne compresse pas.
- Contrastes mesurés par axe-core : carte et lieux verrouillés, scène, fiches
  d'indice, carnet sonore, hypothèses, objectifs, événements, fins, lieux et
  objets. Aucun nœud sous le seuil de 4,5.

## Décisions

- La préférence de confort ne vit pas dans la sauvegarde : elle suit le joueur
  d'un emplacement à l'autre et survit à une réinitialisation.
- La métadonnée d'un emplacement est recalculée depuis la sauvegarde réelle
  quand un ancien passage a laissé une méta orpheline. Un nom affiché ne peut
  donc pas contredire la partie chargée.
- Le mode texte seul ne désactive pas les transitions fonctionnelles de focus ;
  il coupe les particules et la frappe, conformément au lot 6.
- Le schéma 6 reste valable : aucune migration de partie n'est nécessaire.

## Déploiement

- Source : commit `700a3cd`, CI GitHub verte `48134611760`.
- Build plateforme : commit `860b1a7`, déploiement Coolify 2759.
- Production : HTTP 200, hash `654b531e0fed0804`, version 2.12.0 servie.
- 51 E2E de production verts, dont le mode texte seul, le clavier, les deux
  emplacements et le zoom 200 %.
- Lighthouse production sur le titre : performance 0,97, accessibilité 1,00,
  bonnes pratiques 1,00, SEO 1,00, CLS 0,000, LCP 2,6 s.
- `check-touch` 13/13, `check-a11y` 0 commande sans nom, `check-prod` 342
  contrôles et 88 pages, `check-save-resilience` 2 clés, `platform-smoke` 92
  applications, `check-ocr-names` 207 images, garde-fous de dépôt à 0.

## Limites

- Aucun iPhone ni Android réel n'a été testé. Le zoom 200 % est simulé par le
  zoom CSS dans Chromium, en complément des cinq viewports.
- Les mesures locales de performance ne valent pas mesure de production ; seule
  la mesure de production du titre est reportée.
