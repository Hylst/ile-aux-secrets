# Provenance des illustrations d'indice

Les vingt-neuf illustrations de `public/assets/images/clues/`, les fonds de
scène réutilisés comme indices, les quatre portraits de personnages et le
portrait d'Émile âgé de `public/assets/images/characters/` sont produits pour le
jeu. Les images d'indice sont générées localement avec `wainsfw`, modèle
`z-image-turbo-sdcpp` pour les lots antérieurs et `qwen-image-21-uc-sdcpp` pour
la 2.10.0, en 1024 x 1024, format WebP qualité 86. Les steps, les seeds et les
modèles sont documentés plus bas. Un OCR Tesseract français contrôle chaque
image. Aucun texte, logo ou filigrane ne doit être lisible dans l'image finale.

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
| `constellation_serpent.webp` | disque astronomique de laiton et constellation de serpent | 6403 | indice `constellation_lue` |
| `silhouette_marie.webp` | silhouette au foulard bleu sur la jetée, dans la brume | 6404 | indice `marie_veille` |
| `acte_naissance_emile.webp` | sceau de cire rouge sur un document d'état civil | 6418 | indice `acte_naissance_emile` |
| `lanternes_crique.webp` | quatre lanternes sur la jetée, dont une bleue | 6406 | énigme des lanternes et indice `ordre_lanternes` |
| `lettre_marie.webp` | enveloppe scellée de cire rouge sur un bureau | 6407 | indice `lettre_marie` |
| `foulard_marie.webp` | foulard bleu et fragment de carte à trois étoiles sur un autel de basalte | 703761906 | indice `foulard_marie` |
| `constellation_veilleurs.webp` | trois étoiles bleues projetées par un télescope vers une chapelle de pierre | 616097398 | indice `constellation_veilleurs` |
| `serment_chapelle.webp` | bougie de cire sur une plaque de pierre mouillée, spirale gravée | 1950434629 | indice `serment_chapelle` |
| `bouteille_message.webp` | bouteille de verre scellée de cire rouge sur le sable humide | 6421 | indice `message_bouteille_lu` |
| `lanterne_boue.webp` | lanterne de laiton dans la boue et les fougères, flamme chaude | 6422 | indice `lanterne_allumee` |
| `ermite_rencontre.webp` | Anselmo assis près des menhirs, dans la brume de la clairière | 6423 | indices `ermite_rencontre` et `confiance_ermite` |
| `livre_bord_1782.webp` | livre de bord fermé, cuir salé, fermoir de laiton et sceau de cire | 6427 | objet `livre_bord_1782` |
| `livre_bord_pages.webp` | page de livre de bord, trait de côte à l'encre, compas et dividers | 1141728438 | indice `page_route_1782` |
| `page_cargaison_1782.webp` | parchemin scellé de cire rouge devant caisses, baril et balance de laiton | 1748105723 | indice `page_cargaison_1782` |
| `page_marge_1782.webp` | trois étoiles reliées à l'encre dans la marge d'une page ancienne | 572108705 | indice `page_marge_1782` |
| `deux_serments.webp` | deux plaques de pierre, vagues sculptées et spirale, bougie | 1233164762 | indice `deux_serments` |
| `horloge_marees.webp` | horloge de laiton à cadran vierge, encastrée dans la pierre humide | 6427 | indice `horloge_marees` |
| `lettre_marie_emile.webp` | enveloppe scellée de cire sur un seuil, à la tombée du jour | 404 | indice `lettre_marie_emile` |
| `lettre_emile_marie.webp` | lettre ancienne sur une table de cuisine, compas et boîte de cartes | 405 | indice `lettre_emile_marie` |

Les fonds de scène déjà présents servent aussi d'illustration pour certains
indices : `foret_scene.webp` pour les initiales, `grotte_scene.webp` pour la
fresque et la séquence des pierres, `phare_scene.webp` pour la spirale,
`ancres_scene.webp` pour le pacte, `sanctuaire_scene.webp` pour la confession,
`montagne_scene.webp` pour la révélation du sommet, `station_radio_scene.webp`
pour le message radio, `lagune_echo_scene.webp` pour la voix sous la lagune,
`jardin_lucioles_scene.webp` pour les trois cercles, `observatoire_nuit_scene.webp`
pour le carnet sous la coupole, `chapelle_memoires_scene.webp` pour la cloche,
et `items/carte_montagne.webp` pour le fragment de carte. La chapelle basse
utilise `scenes/chapelle_basse_scene.webp`, une vue intérieure carrée avec un
mécanisme de laiton et deux plaques, sans numéros ni mots lisibles.

La 2.8.2 remplace les fonds réutilisés de l'épave de 1782 par trois vues carrées
dédiées :

| Fichier | Sujet | Seed |
| --- | --- | ---: |
| `cale_1782_scene.webp` | cale basse inondée, caisses salées, lanterne de laiton et livre fermé | 1782 |
| `carre_capitaine_scene.webp` | carré du capitaine, table de cartes, compas ouvert et bougie | 1963122833 |
| `chambre_cartes_scene.webp` | chambre des cartes, rouleaux, carte corrigée et passage vers la chapelle | 653717105 |

Les cartes de ces deux dernières vues gardent des traits et des blocs de légende
illisibles : ils donnent la matière d'une carte ancienne sans porter de mot
lisible. Le contrôle Tesseract en français ne détecte aucun texte sur les sept
images de la vague.

## Maison d'Émile 2.10.0

Les deux fonds de la maison, le portrait d'Émile âgé et les deux lettres ont été
produits le 8 décembre 2026 avec `wainsfw`, modèle `qwen-image-21-uc-sdcpp`,
1024 x 1024, 20 steps, guidance 2.5, format WebP qualité 86. Le serveur Qwen
déjà chargé a été réutilisé pour éviter un second modèle en VRAM.

| Fichier | Sujet | Seed |
| --- | --- | ---: |
| `scenes/maison_emile_seuil_scene.webp` | maison de famille au crépuscule, fenêtre éclairée et enveloppe sur le seuil | 402 |
| `scenes/maison_emile_scene.webp` | cuisine de la maison, Émile âgé à la table, deux tasses et boîte de cartes | 403 |
| `characters/emile_age_portrait.webp` | recadrage carré du visage d'Émile dans la cuisine | recadrage de 403 |
| `clues/lettre_marie_emile.webp` | enveloppe scellée sur le seuil | 404 |
| `clues/lettre_emile_marie.webp` | lettre ancienne sur la table de cuisine | 405 |

Les prompts excluent les visages sur les images de maison et de lettres, et
toutes les images excluent le lettrage lisible, les mots, les logos et les
filigranes. Tesseract en français ne relève aucun mot sur les cinq images ; le
seuil renvoie seulement des marques de ponctuation sur un détail de pierre.

## Cartes corrigées 2.11.0

Les trois fragments ont été produits le 8 décembre 2026 avec Agnes Image 2.1
Flash, en 1024 x 1024, puis convertis en WebP qualité 86. Les prompts complets
sont consignés dans
[`rapports/cartes-2.11.0.md`](./rapports/cartes-2.11.0.md). Le fournisseur ne
renvoie pas de seed reproductible ; la provenance, le modèle et la date servent
de trace.

| Fichier | Sujet | Provenance |
| --- | --- | --- |
| `clues/fragment_trace_origine.webp` | calque du trait de côte à l'encre brune, compas de laiton et bougie sur bois sombre | Agnes Image 2.1 Flash, 8 décembre 2026 |
| `clues/fragment_corrections_etienne.webp` | carte ancienne, croix et route rouges vers une tour, compas et bougie | Agnes Image 2.1 Flash, 8 décembre 2026 |
| `clues/fragment_corrections_marie.webp` | carte pliée, ligne bleue pointillée d'une chapelle vers une porte sous la falaise, ruban bleu | Agnes Image 2.1 Flash, 8 décembre 2026 |

Les trois prompts excluent tout texte, lettres, étiquettes, logos et filigranes.
Tesseract en français sur les PNG sources ne relève aucun mot. Les images sont
ensuite converties sans ajout de texte.

## Vignette du carnet sonore

`public/assets/images/ui/onde-sonore.webp` est une vignette décorative de
960 x 320, générée avec Pillow le 8 décembre 2026, seed 2909. Elle montre des
barres d'onde dorées sur un fond sombre, sans texte, sans logo et sans
personnage. Elle sert de bandeau au carnet sonore du journal. SHA-256 :
`fa074d5518f0a77e...`. Tesseract en français ne doit rien y détecter.

## Portraits

| Fichier | Personnage | Source |
| --- | --- | --- |
| `etienne_portrait.webp` | Étienne Moreau | recadrage carré de `emile_jeune_portrait.webp` |
| `marie_portrait.webp` | Marie | portrait 512 x 512 déjà présent |
| `anselmo_portrait.webp` | Anselmo | recadrage carré de `ermite_portrait.webp` |
| `emile_portrait.webp` | Émile | recadrage carré de `photo_emile_marie.webp` |
| `emile_age_portrait.webp` | Émile âgé, rencontre | recadrage carré de `maison_emile_scene.webp` |

## Prompts de référence

Les prompts sont conservés dans l'historique de génération de `wainsfw`. Les
contraintes communes sont : `painterly realistic`, `muted indigo shadows`,
`warm brass light`, `no readable text`, `no lettering`, `no watermark`. Les
documents (registre, acte, lettre) sont cadrés serrés pour éviter tout en-tête
lisible ; le contenu narratif reste dans le texte du jeu. La 2.10.0 ajoute
`no words`, `no handwriting` et `no signature` aux prompts de lettres.

Les trois images de la version 2.5.0 suivent les mêmes contraintes. Le foulard
est posé sur un autel de basalte avec un fragment de carte à trois étoiles. La
projection des veilleurs montre un télescope de laiton et trois étoiles bleues
au-dessus d'une chapelle de pierre. Le serment montre une bougie de cire et une
spirale gravée dans la pierre mouillée, sans initiales ni texte lisible.

Les trois images de la version 2.6.0 complètent les fiches sans texte. La
bouteille est seule, son bouchon scellé d'une pastille de cire rouge ; le
prompt exclut le papier et toute écriture. La lanterne est posée dans la boue,
entre des fougères, avec une flamme derrière le verre ; les marques du laiton
restent illisibles. Anselmo est assis sur une pierre moussue, dos aux menhirs,
avec son chapeau de paille et sa barbe blanche. Les trois fichiers passent
Tesseract en français sans détection de texte.


## Registre des absents 2.13.0

Les deux nouvelles illustrations d'indice et les deux vues de lieu ont été
générées le 8 décembre 2026 avec Agnes Image 2.1 Flash, sans seed exposé par
l'API. Les rendus ont été convertis en WebP qualité 86, sans texte ni filigrane
demandé. Tesseract en français ne relève aucun mot lisible sur les quatre
images ; la vue du quai renvoie seulement des marques isolées dues au gréement
et aux oiseaux.

| Fichier | Sujet | Usage |
| --- | --- | --- |
| `scenes/greffe_maritime_scene.webp` | bureau du greffe, registres, lampe de laiton, fenêtre sur le port | greffe maritime et maison de la capitainerie |
| `scenes/quai_lettres_scene.webp` | quai brumeux, caisses de courrier, bateau de pêche | quai des lettres |
| `clues/registre_radiation.webp` | registre ouvert, ligne barrée d'encre rouge, cachet de cire | indice `registre_radiation` |
| `clues/photo_quai_1986.webp` | photographie ancienne d'une silhouette de dos près d'une charrette et d'une malle | indice `photo_quai_1986` |

La salle des douanes réutilise `archive_maritime_scene.webp`, déjà présente :
les étagères et les cartes conviennent à un bureau de douane sans ajouter une
troisième vue de lieu.


## Maison des marées 2.14.0

Deux vues de lieu, une illustration d'indice et l'icône d'objet ont été
générées le 8 décembre 2026 avec Agnes Image 2.1 Flash, puis converties en WebP
qualité 86. Tesseract en français ne relève aucun mot lisible sur les quatre
images.

| Fichier | Sujet | Usage |
| --- | --- | --- |
| `scenes/atelier_emile_scene.webp` | atelier de cartographie, table, cartes, fenêtre ronde sur le jardin | scène `atelier_emile` |
| `scenes/jardin_marees_scene.webp` | jardin côtier, bassins de pierre, repères de marée, barrière vers la mer | scène `jardin_marees` |
| `clues/carnet_marees.webp` | carnet de marées ouvert, courbes à l'encre, règle de laiton | indice `carnet_marees_emile` |
| `items/regle_cartographe.webp` | règle de laiton gravée sur une carte marine | objet `regle_cartographe` |


## Procès des cartes 2.15.0

Une vue de lieu et deux illustrations d'indice ont été générées le 8 décembre
2026 avec Agnes Image 2.1 Flash, puis converties en WebP qualité 86. Tesseract
en français ne relève aucun mot lisible sur les trois images.

| Fichier | Sujet | Usage |
| --- | --- | --- |
| `scenes/salle_audience_scene.webp` | salle d'audience haute et nue, bancs, dossier ouvert, lumière du port | scènes `salle_audience` et fin `le_dernier_veilleur` |
| `clues/inventaire_fonds.webp` | inventaire de cuir ouvert, cachet d'encre ancien, lampe de laiton | indice `inventaire_fonds_moreau` |
| `clues/refus_2004.webp` | lettre administrative froissée, enveloppe ouverte, cachet illisible | indice `refus_famille_2004` |

## Dernière marée 2.16.0

Trois fonds de scène et trois icônes d'objet ont été générés le 9 décembre 2026
avec Agnes Image 2.1 Flash, puis convertis en WebP qualité 86. Les fonds sont
ramenés à 1024 x 576. Tesseract en français ne relève aucun mot lisible sur les
six images.

| Fichier | Sujet | Usage |
| --- | --- | --- |
| `scenes/plage_aube_scene.webp` | plage à marée basse à l'aube, ligne de pierres, boîte de laiton sur le sable humide | scène `plage_aube` |
| `scenes/chapelle_finale_scene.webp` | chapelle à sec, bougies éteintes, plume de laiton sur l'eau noire, escalier sombre | scène `chapelle_memoires_fin` |
| `scenes/quai_final_scene.webp` | quai de pierre à l'aube, bateau amarré, banc, cire et plaque de laiton | scène `quai_derniere_maree` |
| `items/page_derniere_maree.webp` | page de parchemin vierge, sable sec | objet `page_derniere_maree` |
| `items/plume_laiton.webp` | plume de laiton, encre bleue séchée | objet `plume_laiton` |
| `items/sceau_veilleurs.webp` | cire sombre, sceau de laiton à trois cercles reliés | objet `sceau_veilleurs` |
