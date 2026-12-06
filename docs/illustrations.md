# Provenance des illustrations d'indice

Les sept illustrations de `public/assets/images/clues/`, les trois fonds de
scène réutilisés comme indices et les quatre portraits de
`public/assets/images/characters/` sont produits pour le jeu. Les images
d'indice sont générées localement avec `wainsfw`, modèle `z-image-turbo-sdcpp`,
en 1024 x 1024, 8 steps, format WebP qualité 86. Aucun texte, logo ou filigrane
ne doit être lisible dans l'image finale.

- Licence : AGPL-3.0-or-later, comme le projet.
- Direction artistique : aventure tropicale peinte, ombres indigo, laiton chaud,
  parchemin vieilli, brume et lumière de fin de jour.
- Les portraits carrés sont des recadrages de peintures existantes, pas des
  générations séparées, pour garder l'identité des personnages.

## Images d'indice

| Fichier | Sujet | Seed | Usage |
| --- | --- | ---: | --- |
| `photo_emile_marie.webp` | photographie ancienne d'Émile et Marie devant une maison coloniale | 6401 | indice `trace_marie` |
| `registre_veilleurs.webp` | registre de cuir fermé par un sceau de cire | 6412 | indice `registre_veilleurs` |
| `constellation_serpent.webp` | disque astronomique de laiton et constellation de serpent | 6403 | indices `constellation_lue` et `constellation_veilleurs` |
| `silhouette_marie.webp` | silhouette au foulard bleu sur la jetée, dans la brume | 6404 | indice `marie_veille` |
| `acte_naissance_emile.webp` | sceau de cire rouge sur un document d'état civil | 6418 | indice `acte_naissance_emile` |
| `lanternes_crique.webp` | quatre lanternes sur la jetée, dont une bleue | 6406 | énigme des lanternes et indice `ordre_lanternes` |
| `lettre_marie.webp` | enveloppe scellée de cire rouge sur un bureau | 6407 | indice `lettre_marie` |

Les fonds de scène déjà présents servent aussi d'illustration pour certains
indices : `foret_scene.webp` pour les initiales, `grotte_scene.webp` pour la
fresque et la séquence des pierres, `phare_scene.webp` pour la spirale,
`ancres_scene.webp` pour le pacte, `sanctuaire_scene.webp` pour la confession,
`montagne_scene.webp` pour la révélation du sommet, et
`items/carte_montagne.webp` pour le fragment de carte.

## Portraits

| Fichier | Personnage | Source |
| --- | --- | --- |
| `etienne_portrait.webp` | Étienne Moreau | recadrage carré de `emile_jeune_portrait.webp` |
| `marie_portrait.webp` | Marie | portrait 512 x 512 déjà présent |
| `anselmo_portrait.webp` | Anselmo | recadrage carré de `ermite_portrait.webp` |
| `emile_portrait.webp` | Émile | recadrage carré de `photo_emile_marie.webp` |

## Prompts de référence

Les prompts sont conservés dans l'historique de génération de `wainsfw`. Les
contraintes communes sont : `painterly realistic`, `muted indigo shadows`,
`warm brass light`, `no readable text`, `no lettering`, `no watermark`. Les
documents (registre, acte, lettre) sont cadrés serrés pour éviter tout en-tête
lisible ; le contenu narratif reste dans le texte du jeu.
