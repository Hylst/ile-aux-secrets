# Rapport du lot 5 : les cartes corrigées

Version : 2.11.0, 8 décembre 2026.

Ce rapport consigne l'exécution du lot 5 du plan d'enrichissement et de l'étape
C du grand arc. Il ne remplace pas le canon ni la matrice des contenus.

## 1. Mission

Récompenser l'exploration en faisant de la carte un document narratif. Trois
fragments corrigés doivent pouvoir se superposer, et le troisième doit ouvrir une
route alternative vers la chapelle basse sans casser les routes existantes.

## 2. Contenu livré

### Trois fragments

| Fragment | Lieu | Source narrative | Ce qu'il ajoute |
| --- | --- | --- | --- |
| `fragment_trace_origine` | Archives maritimes, point d'intérêt « Calque du portulan » | Copie de service non signée, date de 1782 annotée au crayon | Le tracé côtier d'origine, du sanctuaire à la chapelle puis au village |
| `fragment_corrections_etienne` | Observatoire de nuit, point d'intérêt « Calque corrigé d'Étienne » | Écriture attribuée à Étienne par comparaison avec son journal | Le raccourci du village barré, la route de l'observatoire rouverte |
| `fragment_corrections_marie` | Phare des veilleurs, point d'intérêt « Calque corrigé de Marie » | Écriture attribuée à Marie par comparaison avec la lettre de 1963 | Une descente sous la chapelle des Mémoires vers la chapelle basse |

Chaque fragment possède une fiche d'indice complète : observation,
interprétation, conclusion provisoire, piste suivante, illustration et texte
alternatif. Aucune fiche ne tranche l'identité de la main qui a corrigé la carte.

### Calques de la carte

Le panneau Calques est un dialogue nommé, accessible depuis la carte. Il contient
trois cases à cocher :

- Tracé d'origine, brun.
- Corrections d'Étienne, rouge.
- Corrections de Marie, bleu.

Les tracés sont des SVG normalisés sur l'espace des marqueurs, avec un halo clair
pour rester lisibles sur le parchemin. Chaque nouveau fragment active son calque.
Le panneau se ferme avec Échap et rend le focus au bouton. L'animation de tracé
est désactivée sous `prefers-reduced-motion`.

### Route alternative

Le calque de Marie ajoute un choix à la chapelle des Mémoires : « Descendre par
la faille du calque de Marie ». Le choix exige une première fin et le fragment
`fragment_corrections_marie`. Il mène à `chapelle_basse` et écrit
`route_chapelle_basse` dans le journal. La route historique
`chambre_cartes -> chapelle_basse` reste intacte et garde ses conditions
`page_marge_1782` et `compas_marees_resolu`.

Le champ `hideUntilFlags` a été ajouté aux choix pour que la faille reste
invisible tant que le fragment manque, même après une première fin. La porte de
la maison d'Émile conserve son comportement : visible et désactivée sans acte de
naissance.

### Objectif post-jeu

« Les cartes corrigées » suit les trois découvertes avec trois signaux réels. Il
ne dépend pas du seul `gameCompleted` et ne coche rien avant la découverte.

## 3. Médias

Trois illustrations 1024 x 1024 ont été générées avec Agnes Image 2.1 Flash le
8 décembre 2026, puis converties en WebP qualité 86. Les prompts excluent tout
texte, lettre, étiquette, logo et filigrane. Tesseract en français ne relève
aucun mot sur les trois PNG sources.

| Fichier | Prompt résumé |
| --- | --- |
| `fragment_trace_origine.webp` | fragment de carte ancienne, trait de côte sepia, rose des vents, compas et bougie sur bois sombre |
| `fragment_corrections_etienne.webp` | carte ancienne, croix et route rouges vers une tour, compas de laiton et bougie |
| `fragment_corrections_marie.webp` | carte pliée, ligne bleue pointillée d'une chapelle vers une porte sous la falaise, ruban bleu |

Aucun nouvel audio, aucun nouvel objet, aucun nouveau marqueur.

## 4. Tests et contrôles

- 155 tests Vitest.
- 45 E2E Playwright locaux, dont 5 dédiés aux cartes corrigées : collecte et
  journal, trois calques au clavier, mouvement réduit, route alternative, route
  masquée avant la première fin, panneau en 320 px.
- Typecheck, validation de contenu, rapport de contenu, build et `ci:verify`
  verts.
- Tesseract français sur les trois images : aucun mot.
- Aucun débordement horizontal en 320 px avec le panneau ouvert.
- Aucun nouvel avertissement de graphe narratif.
- Schéma de sauvegarde 6 inchangé.

## 5. Limites

- Aucun iPhone ou Android réel. Le panneau est vérifié en 320 px et au clavier,
  pas sur un appareil physique.
- Les calques ne sont pas persistés : ils reviennent tous activés à la
  réouverture de la carte. C'est volontaire pour ne pas ajouter de champ de
  sauvegarde.
- Le tracé vectoriel suit les pourcentages des marqueurs, pas la projection
  exacte de l'image. Il reste aligné sur les marqueurs, pas sur le dessin de la
  côte.
- La route alternative change seulement l'accès à la chapelle basse : elle ne
  contourne ni l'horloge ni le livre de bord.
- Lighthouse n'a pas été remesuré pour cette version ; le contraste reste prévu
  pour le lot 6.

## 6. Décisions

- Les fragments sont des indices et des drapeaux, pas des objets : la carte les
  collecte par `cluesFound` et l'inventaire reste à neuf objets.
- Le calque de Marie est le seul à ouvrir une route ; les deux autres calques
  sont documentaires.
- La descente reste réservée au post-jeu pour ne pas court-circuiter la cale de
  1782 avant la première fin.
- Le tracé d'origine est une copie non signée, les corrections sont attribuées
  par ressemblance. Le doute reste moteur.

## 7. Déploiement

- Source : commit `297ac0b`, CI GitHub verte.
- Build plateforme : commit `ce675158`, déploiement Coolify 2753.
- Production : HTTP 200, hash `2b9e624672d1f33f`, version 2.11.0 servie.
- 45 E2E de production verts, dont les 5 tests des cartes corrigées.
- `check-touch` 13/13, `check-a11y` 0 commande sans nom, `check-prod` 342
  contrôles et 88 pages, `check-save-resilience` 2 clés, `platform-smoke` 92
  applications, `check-ocr-names` 207 images, garde-fous de dépôt à 0.
