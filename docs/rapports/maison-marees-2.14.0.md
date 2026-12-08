# La maison des marées, 2.14.0

Date : 08/12/2026. Version : 2.14.0. Schéma de sauvegarde : 6, inchangé.

## Objectif

Approfondir Émile et le présent : faire de la maison un lieu de décision, pas
seulement une scène de révélation. Aucune des trois transmissions ne doit
transformer la fin obtenue en échec.

## Livré

- Deux scènes intérieures nouvelles : l'atelier de cartographie et le jardin
  des marées, accessibles depuis la maison d'Émile après la lettre de 1987. La
  cuisine existante complète les trois lieux prévus.
- Quatre indices : carnet de marées (illustré), règle de cartographe, réponse
  d'Émile au musée, caisse de cartes préparée.
- Deux lettres : la demande du musée local et la réponse d'Émile, écrite mais
  jamais envoyée. Il ne refuse pas le musée ; il refuse un départ sans accès
  pour la famille.
- La règle de laiton devient le dixième objet de l'inventaire. Elle porte
  É.L. et une date illisible ; Émile l'attribue à Marie sans preuve.
- Trois gestes de transmission sauvegardés : publier, confier au musée local,
  garder dans la famille. Chacun écrit une entrée « Ce que je choisis de
  raconter ».
- Objectif post-jeu « La maison des marées », deux vues de lieu, une
  illustration d'indice et la boucle AudioGen `maison-atelier.mp3`.

## Décisions

- La cuisine reste le point d'entrée ; l'atelier exige la lettre de 1987, pas
  seulement la rencontre d'Émile. Le joueur a donc lu ce qu'Émile attendait
  avant de décider de transmettre.
- Les trois transmissions sont des drapeaux distincts, `transmission_choisie`
  plus une variante. Aucune n'est une action de fin : elles ramènent à la carte
  et ne touchent pas `endingHistory`.
- Le retour de l'atelier ou du jardin vers la cuisine garde l'exigence de
  l'acte de naissance, pour que le test d'entrée de la maison reste vrai
  quelle que soit la porte.
- La règle est un objet, le carnet un indice illustré : l'objet de famille peut
  être emporté, le savoir mesuré se lit sur place.

## Preuves

- 184 tests Vitest, 20 fichiers, dont neuf tests dédiés à la maison des marées.
- 58 E2E Playwright locaux, dont deux parcours de transmission et un audit axe-core
  de l'atelier et du jardin.
- `pnpm typecheck`, `pnpm content:validate`, `pnpm ci:verify` et `pnpm build`.
- Tesseract français : aucun mot lisible sur les quatre nouvelles images.
- Boucle AudioGen de 28 secondes, seed 1962, -18,7 LUFS, MP3 64 kbit/s.

## Limites

- Aucun appareil réel. Les nouvelles scènes sont vérifiées en 320, 390, 1024,
  1440 et 1920 px, au clavier et par axe-core.
- La boucle n'a pas été écoutée sur appareil réel ; l'absence de voix n'a pas
  été confirmée par transcription.
- L'attribution de la règle à Marie reste une mémoire familiale, pas une preuve.
- La production reste à déployer et à vérifier après ce rapport.
