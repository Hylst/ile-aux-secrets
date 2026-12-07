# Lot 1 : la mémoire des veilleurs

Date : 6 décembre 2026. Version : 2.8.0. Statut : fait, déploiement 2713,
production vérifiée. Rapport du lot 1 du plan d'enrichissement.

## Objectif

Ajouter un chapitre post-générique facultatif qui répond à la question laissée
ouverte par les trois fins, sans effacer leur ambiguïté. Le joueur qui a terminé
peut revenir sur l'île, découvrir une cale plus ancienne sous l'épave, suivre le
livre de bord de 1782 et choisir ce qu'il transmet.

## Livré

- Route depuis la plage après une première fin, sans nouveau marqueur de carte.
- Trois scènes dans l'épave de 1782 : la cale, le carré du capitaine et la
  chambre des cartes.
- Trois pages du livre de bord : route, cargaison et note en marge. La fiche de
  l'objet distingue le document de 1782, la copie postérieure et la note non
  datée.
- Compas de marées : la date de la page de route et le nom du premier veilleur
  débloquent la chambre des cartes.
- Chapelle basse : horloge des marées à régler et deux plaques qui rappellent
  que protéger et transmettre ont coexisté.
- Quatrième fin autonome « La Passeuse », enregistrée dans l'historique.
- Fiche du premier veilleur Yves Le Goff, neuvième objet `livre_bord_1782`,
  indice `deux_serments` et indice `horloge_marees`.
- Trois images WebP locales et trois boucles MP3.

## Canon et ambiguïté

Le livre de bord de 1782 nomme Yves Le Goff comme premier veilleur des archives.
Il ne prouve pas qu'il soit l'ancêtre d'Étienne Moreau. La note en marge explique
la formule « Ne faites confiance qu'au sang » comme une règle de transmission
familiale, née d'une trahison, et non comme une preuve de surnaturel ou de
pureté. Les deux serments de la chapelle basse ont coexisté : chaque génération a
protégé une part et confié l'autre. La paternité d'Émile reste ouverte.

## Quatrième fin

« La Passeuse » est une fin supplémentaire, pas une variante qui remplace une
fin existante. `endingHistory` conserve les fins précédentes, `completedEndingId`
ne sert qu'à la fin courante, et l'écran de fin affiche quatre emplacements. La
fin exige le livre de bord, l'horloge réglée, les deux serments et le serment de
la chapelle des Mémoires. Elle ne modifie ni le Trésor de l'Île, ni l'Explorateur
accompli, ni Un Autre Jour.

## Accès et progression

La route de la cale est un choix `requires_completed_game` avec
`hideUntilAvailable`. Elle n'apparaît pas avant la première fin, et le reducer
refuse une navigation forgée vers la cale. La cale, le carré, la chambre des
cartes et la chapelle basse ont une largeur nulle : les dix-huit marqueurs de
carte et les compteurs restent inchangés. Le joueur peut revenir à la carte sans
perdre sa progression, et une sauvegarde en cours de cale se recharge.

## Médias

| Type | Fichier | Détail |
| --- | --- | --- |
| Lieu | `scenes/chapelle_basse_scene.webp` | intérieur carré, mécanisme de laiton, deux plaques, eau |
| Indice | `clues/livre_bord_1782.webp` | livre fermé, fermoir et sceau, aucune page lisible |
| Indice | `clues/horloge_marees.webp` | cadran vierge, graduations seulement |
| Musique | `audio/music/epave-1782.mp3` | seed 271, texture hull |
| Musique | `audio/music/chapelle-basse.mp3` | seed 277, texture water |
| Musique | `audio/music/epilogue-passeuse.mp3` | seed 281, texture water |

Les images ont été générées localement avec `wainsfw`, modèle
`z-image-turbo-sdcpp`, 1024 x 1024, 8 steps, WebP qualité 86. Les seeds sont
documentés dans `docs/illustrations.md`. Les boucles sont produites par
`scripts/generate-audio-assets.mjs` et documentées dans
`docs/audio-provenance.md`.

## Tests et contrôles

- 110 tests Vitest, 8 fichiers, dont `lib/lot1-memoire.test.ts`.
- Typecheck, `content:validate`, `content:report`, `ci:verify` et build verts.
- 23 scènes, 9 objets, 62 images WebP et 28 boucles.
- E2E local et production en 320, 390, 1024, 1440 et 1920 px : route masquée avant la fin,
  parcours complet, fin La Passeuse, historique 2/4, sauvegarde et rechargement,
  journal, zéro débordement, zéro erreur console.
- Production : build `999cc7e`, déploiement 2713, hash `8e6152ffab5f0ad0`,
  `check-prod` 342 contrôles et 88 pages, `check-touch` 13/13, `platform-smoke`
  92 applications, `check-save-resilience` couvre le jeu (2 clés, 0 exception, 0 erreur
  console) et `check-a11y` est à 0 sur l'écran de démarrage (scènes internes non
  couvertes).
- Revue visuelle des trois images : aucun mot lisible, aucun numéro sur le
  cadran, livre fermé.
- Aucun test sur iPhone ou Android réel.

## Écarts au plan

- Le plan prévoyait deux boucles, une troisième accompagne la fin.
- Le plan prévoyait une illustration de lieu et deux d'indice, toutes sont
  livrées, et la cale réutilise le fond de l'épave intérieure.
- Le plan mentionnait un accès depuis la carte avec un fragment trouvé dans les
  archives. La cale se rejoint uniquement depuis la plage pour garder les
  compteurs de carte à dix-huit.
- La tâche 1.6 est renommée « Trois images et trois musiques ».

## Limites

- Les trois boucles n'ont pas été écoutées sur appareil réel.
- Le parcours de la chapelle des Mémoires doit être fait avant la dernière
  porte, même si la chapelle basse est déjà accessible par la cale.

## Prochaine action

Commencer la vague 3 par la voix radio d'Étienne et le carnet sonore.
