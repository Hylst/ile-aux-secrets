# Plan d'enrichissement de L'Île aux Secrets

Document de travail et de suivi pour allonger l'histoire, densifier l'enquête et
enrichir les médias sans perdre la voix du jeu. La version de référence est la
2.11.0 (8 décembre 2026). Le fichier fait foi pour l'ordre des lots, les
dépendances et les critères d'acceptation. L'exécution réelle, vague par vague,
est consignée dans [`suivi-enrichissement.md`](./suivi-enrichissement.md).

## 1. Objet

Le jeu est aujourd'hui une aventure point-and-click complète en dix-huit
marqueurs de carte et vingt-cinq scènes, quatre actes et un épilogue, avec
quatre fins, deux énigmes facultatives, un journal d'enquête et des médias
locaux. Le prochain palier ne consiste pas à
ajouter des zones pour la carte, mais à faire vivre plus longtemps les questions
déjà posées :

- qui était le premier veilleur de 1782 ;
- ce que Marie a réellement choisi en 1961 et après 1986 ;
- ce qu'Émile a su, transmis ou refusé ;
- ce que le joueur fait de la mémoire de l'île après la fin.

Chaque lot doit ajouter du temps de jeu utile, pas de la remplissage. Un joueur
qui connaît déjà la route principale doit trouver une raison de revenir : une
piste oubliée, une voix, une contradiction, un lieu qui change selon ses
preuves.

## 2. État de référence 3.0.0

| Élément | État |
| --- | --- |
| Lieux jouables | 38 scènes, 18 marqueurs de carte, l'épave intérieure, la cale de 1782, la maison d'Émile, l'atelier, le jardin, les quatre scènes du registre des absents, les quatre scènes du procès des cartes et les trois scènes de la dernière marée étant hors carte |
| Actes | 5 chapitres, de l'arrivée aux conséquences |
| Fins | Trésor de l'Île, Explorateur accompli, Un Autre Jour, La Passeuse, Le Dernier Veilleur |
| Énigmes | Séquence des pierres (Grotte), ordre des lanternes (Crique), compas de 1782, horloge de la chapelle basse, dates du carton B-14, ordre des cachets |
| Journal | Lieux, objets, personnages, indices, hypothèses, événements, fins, objectifs, page finale imprimable et exportable en texte ; 56 indices et huit objectifs post-jeu (maison, récit, Passeuse, cartes corrigées, registre des absents, maison des marées, procès des cartes, dernière marée) |
| Audio | 38 boucles, 10 effets, 6 narrations d'introduction, 3 voix |
| Images | 95 WebP de jeu, dont 29 illustrations d'indice, 4 portraits de personnages, le portrait d'Émile âgé et la vignette d'onde |
| Sauvegarde | Schéma 6, copie de secours, migrations 1 à 6 |
| Tests | 203 tests Vitest, 66 E2E Playwright, garde-fous plateforme |
| Production | Version 2.14.0 vérifiée en 2762, version 2.15.0 vérifiée en 2763, version 2.16.0 vérifiée en 2765, version 3.0.0 prête au déploiement |

## 3. Principes éditoriaux

1. **Le doute reste moteur.** Les documents sont datés, attribués ou incertains;
   le jeu ne transforme pas une hypothèse en fait.
2. **Le trésor est une mémoire.** Pas de montagne d'or, pas de pirates
   caricaturaux. La valeur se mesure à ce qui est protégé, transmis ou rendu
   public.
3. **Chaque preuve a une source.** Une lettre, un registre, une inscription,
   une voix, un objet. Le journal sépare observation, interprétation et
   conclusion provisoire.
4. **Les choix coûtent.** Protéger, transmettre, partir, revoir Émile : chaque
   issue doit avoir un prix visible dans l'épilogue.
5. **Aucun texte dans les images.** Le lettrage reste dans le HTML. Les images
   générées sont vérifiées par OCR.
6. **Tout est local.** Images, audio, polices et données restent dans le build.
7. **Une nouveauté, un test.** Un contenu sans test de parcours ou de contenu
   n'est pas terminé.

## 4. North star

À la fin de la 3.0, le joueur doit pouvoir raconter trois choses :

- l'histoire de la famille Moreau, de 1782 à aujourd'hui ;
- pourquoi l'île a été cachée, et par qui ;
- ce que son propre personnage a choisi de faire de cette mémoire.

Le temps de jeu visé pour un parcours complet passe d'environ 35 à 45 minutes à
70 à 90 minutes, sans compter les rejouabilités et les fins alternatives.

## 5. Lots

### Lot 0. Consolidation 2.6.x (fait)

Objectif : livrer une base stable et documentée avant d'ouvrir de nouveaux
chantiers.

- [x] Porte du sommet avec preuves nommées et hotspot non consommé.
- [x] Calcul d'acte corrigé, carte initiale limitée à la plage et à la forêt.
- [x] Noms des lieux secrets masqués avant la première visite.
- [x] Son d'indice, thème de titre, thème de carte, climax du sommet.
- [x] Trois illustrations d'indice et trois sons.
- [x] E2E multi-viewports, sauvegarde, restauration de secours, OCR.

### Finitions 2.8.2 (fait)

La passe E2E du 8 décembre 2026 a corrigé trois musiques jamais chargées
(`ambiance_epave_1782`, `ambiance_chapelle_basse`, `ambiance_epilogue_passeuse`),
les fermetures Échap du panneau audio, de l'inventaire et de l'aide, la
navigation du journal aux flèches, le focus du dialogue Nouvelle partie, le faux
bouton du texte narratif et le message de revisite générique. Elle ajoute trois
fonds de scène et quatre illustrations d'indice, ainsi que trois boucles
AudioGen pour la cale, le carré et la chambre des cartes. Voir
[`rapports/finitions-2.8.2.md`](./rapports/finitions-2.8.2.md).

### Lot 1. Acte V : la mémoire des veilleurs

Statut : fait en 2.8.0, voir le rapport du lot 1 et le suivi des vagues.

Objectif : ajouter un chapitre post-générique facultatif qui répond à la
question laissée ouverte par les trois fins, sans effacer leur ambiguïté.

Contenu :

- Une nouvelle zone `epave_1782`, accessible depuis la plage après la première
  fin, ou depuis la carte avec un fragment de carte trouvé dans les archives.
- Trois scènes courtes dans l'épave : la cale, le carré du capitaine, la
  chambre des cartes.
- Un livre de bord de 1782 qui nomme le premier veilleur et explique la
  formule « Ne faites confiance qu'au sang ».
- Une énigme de compas et de marées pour retrouver la chambre des cartes.
- Un nouveau lieu `chapelle_basse`, sous la chapelle des Mémoires, avec une
  horloge de marées à régler.
- Une fin supplémentaire, « La Passeuse » ou « Le Passeur », qui prolonge le
  choix de transmission sans le contredire.
- Deux illustrations d'indice, une illustration de lieu, trois boucles audio.
- Trois entrées de journal et une fiche de personnage pour le premier veilleur.

Critères d'acceptation :

- La zone n'apparaît pas avant la première fin ou le fragment de carte.
- Le joueur peut revenir à la carte sans perdre la progression.
- La nouvelle fin est enregistrée dans l'historique et n'écrase pas les trois
  fins existantes.
- Les textes distinguent le livre de bord de 1782, les copies postérieures et
  les ajouts non datés.
- E2E : parcours depuis la fin du trésor, retour carte, nouvelle zone, fin.

### Lot 2. Tableau des preuves et hypothèses

Statut : fait en 2.7.0, voir le rapport du lot 2 et le suivi des vagues.

Objectif : transformer le journal en outil d'enquête active, pas seulement en
archive.

Contenu :

- Un onglet « Hypothèses » dans le journal, avec quatre questions :
  - Étienne est-il le père d'Émile ?
  - Marie a-t-elle pris un autre nom ?
  - Le gardien est-il prisonnier ou volontaire ?
  - Le trésor doit-il être transmis ou protégé ?
- Pour chaque question, le joueur peut relier deux ou trois indices déjà
  trouvés. Le jeu ne valide pas une réponse unique : il affiche les preuves
  qui soutiennent chaque hypothèse et les contradictions.
- Les hypothèses retenues modifient quelques phrases de l'épilogue et une
  entrée du journal, sans bloquer les fins.
- Un filtre « à relire » dans les indices, et une recherche par nom, lieu ou
  mot-clé.
- Un compteur « preuves reliées » dans le menu pause.

Critères d'acceptation :

- Aucune hypothèse ne peut être posée sans indice.
- Les hypothèses restent consultables après la fin.
- Le journal ne dépasse pas la largeur de l'écran en 320 px.
- Les textes restent prudents : « compatible avec », « ne prouve pas »,
  « reste incertain ».
- Tests : relier, délier, recharger, rouvrir le journal, fin avec hypothèse.

### Lot 3. Voix, radio et carnet sonore

Objectif : donner un corps aux moments les plus forts aujourd'hui réduits au
texte.

Contenu :

- Trois voix locales générées avec Piper `fr_FR-upmc-medium` :
  - le message radio attribué à Étienne ;
  - la voix de la lagune sous la porte noyée ;
  - la voix de Marie sous la cloche de la chapelle.
- Un lecteur « Écouter le message » dans les fiches d'indice concernées.
- Un carnet sonore dans le journal, avec les transcriptions et la mention
  explicite « voix attribuée, identité non confirmée ».
- Un bouton pause/reprise, un volume respectant les réglages du jeu, aucune
  lecture automatique avant un geste.
- Une vignette d'onde sonore locale, sans texte.
- Deux effets : amorce de radio, souffle de lagune.

Critères d'acceptation :

- Les trois voix sont des MP3 locaux, documentés dans
  `docs/audio-provenance.md`.
- Le bouton est utilisable au clavier et au doigt, avec un nom accessible.
- La lecture s'arrête en quittant la fiche ou l'écran.
- Les sous-titres restent visibles et complets.
- E2E : lire, mettre en pause, quitter, revenir, couper le son.

Écart au plan, consigné le 8 décembre 2026 : le modèle `fr_FR-upmc-medium`
contient deux locuteurs. Le locuteur 1, masculin, porte Étienne et le gardien ;
Marie utilise `fr_FR-siwis-medium`, voix féminine distincte de la narratrice.
Les détails et les mesures sont dans `docs/voix-casting.md`.

### Lot 4. Émile et le présent

Statut : fait en 2.10.0, voir le rapport
[`rapports/emile-2.10.0.md`](./rapports/emile-2.10.0.md) et le suivi des vagues.

Objectif : sortir l'histoire de la seule île et donner un visage au présent.

Contenu :

- Deux scènes d'épilogue au village, le seuil et la cuisine, déclenchées après
  une fin, où le joueur peut rencontrer Émile ou seulement lire sa lettre.
- Un portrait d'Émile âgé, une illustration de la maison de famille, une
  illustration de la table de cuisine.
- Deux lettres datées de 1963 et 1987 : une d'Émile à Marie, une de Marie à
  Émile, dont les dates se répondent sans se confirmer.
- Une boucle musicale intimiste pour la maison.
- Trois issues : montrer les registres à Émile, lui raconter une version
  apaisée, ou repartir sans le voir.
- Une entrée de journal « Ce que je choisis de raconter ».

Critères d'acceptation :

- Émile n'apparaît pas si le joueur n'a pas trouvé l'acte de naissance.
- Les trois choix sont possibles et aucun ne bloque l'historique des fins.
- Le texte ne tranche pas la paternité d'Étienne.
- E2E : les trois choix, retour carte, journal, rechargement.

### Lot 5. Les cartes corrigées

Statut : fait en 2.11.0, voir le rapport
[`rapports/cartes-2.11.0.md`](./rapports/cartes-2.11.0.md).

Objectif : récompenser l'exploration et rendre la carte elle-même narrative.

Contenu :

- Trois fragments de cartes corrigées, cachés dans des lieux secondaires.
- Une superposition de calques sur la carte : tracé d'origine, corrections
  d'Étienne, corrections de Marie.
- Une route alternative vers la chapelle basse, révélée par le troisième
  fragment.
- Un indice de journal par fragment, avec la main attribuée et les zones
  encore incertaines.
- Une animation de calque, respectant `prefers-reduced-motion`.

Critères d'acceptation :

- Chaque fragment a une source et une fiche.
- La carte reste lisible en 320 px et au clavier.
- Les calques peuvent être activés séparément.
- Aucun fragment ne casse une route existante.
- Tests : collecte, superposition, route alternative, désactivation.

Réalisé en 2.11.0 : le calque du portulan est lu aux archives maritimes, les
corrections attribuées à Étienne à l'observatoire de nuit, celles attribuées à
Marie au phare. La carte ouvre un panneau Calques avec trois cases à cocher,
un tracé vectoriel par couche et une animation désactivée sous
`prefers-reduced-motion`. Le calque de Marie ajoute une faille depuis la
chapelle des Mémoires vers la chapelle basse, réservée à une première fin; la
route de la chambre des cartes reste intacte. Un objectif post-jeu
« Les cartes corrigées » suit les trois fragments. Aucun marqueur ajouté.

### Lot 6. Accessibilité, confort et finitions

Objectif : rendre le jeu plus agréable sans ajouter de contenu narratif.

Contenu :

- Recherche dans le journal, filtre par type d'indice, tri par lieu.
- Deux emplacements de sauvegarde locale, avec nom et date, sans backend.
- Mode « texte seul » qui masque les animations de particules et de machine à
  écrire, au-delà de `prefers-reduced-motion`.
- Contrastes vérifiés sur les fiches d'indice et les états verrouillés.
- Navigation clavier complète sur la carte, les calques et le carnet sonore.
- Tests de 320 à 1920 px, zoom 200 %, lecteur d'écran.
- Nettoyage des textes : aucune répétition, aucun tiret cadratin.

Critères d'acceptation :

- `check-a11y --games=ile-aux-secrets` à zéro commande sans nom.
- Journal et carte utilisables avec le clavier seul.
- Aucun débordement en 320 px et au zoom 200 %.
- Les sauvegardes existantes restent lisibles.

Réalisé en 2.12.0 : deux emplacements locaux avec nom, date et durée, sans
migration de schéma ; l'ancienne clé reste l'emplacement 1. Mode texte seul
persisté hors sauvegarde, qui coupe les particules et la machine à écrire.
Contrastes mesurés par axe-core sur la carte, les lieux verrouillés, la scène,
les fiches d'indice, le carnet sonore et tous les onglets du journal. Navigation
clavier vérifiée sur les calques, les marqueurs et le carnet sonore. Cinq
viewports, écran titre à deux emplacements en 320 px et zoom 200 % sans
débordement. Lighthouse local : accessibilité 1,00 et bonnes pratiques 1,00 sur
le titre, la carte et la scène.

### Lot 7. Qualité, diffusion et maintenance

Objectif : garder le jeu fiable et le documenter à chaque lot.

Contenu :

- E2E Playwright dans la CI : parcours principal, cinq fins, quatre énigmes,
  sauvegarde, restauration de secours, 320, 390, 1024, 1440, 1920.
- `check-ocr-names` et OCR ciblé des nouvelles illustrations.
- Lighthouse mobile sur l'accueil du jeu et une scène longue.
- Mise à jour de `README`, `CHANGELOG`, `FEATURES`, `STRUCTURE`, `todo`,
  `docs/illustrations.md`, `docs/audio-provenance.md`, fiche de jeu, capture,
  `continue.md` et documents de plateforme.
- Un rapport de lot dans `docs/` avec les contrôles exécutés et les limites.

Critères d'acceptation :

- `pnpm ci:verify` et `pnpm build` verts.
- E2E vert sur les trois viewports.
- Aucun texte lisible dans les images.
- Documentation à jour avant le commit de build.

## 6. Tableau de suivi

Statuts : `fait`, `en cours`, `à faire`, `à décider`, `bloqué`.

| ID | Lot | Tâche | Priorité | Statut | Dépend de | Critère d'acceptation |
| --- | --- | --- | --- | --- | --- | --- |
| 0.1 | 0 | Porte du sommet et preuves manquantes | Haute | fait | - | E2E porte incomplète |
| 0.2 | 0 | Calcul d'acte et carte initiale | Haute | fait | - | Tests chapitre et carte |
| 0.3 | 0 | Son d'indice et musiques de titre, carte, climax | Moyenne | fait | - | Fichiers et E2E |
| 0.4 | 0 | Trois illustrations d'indice | Moyenne | fait | - | OCR sans texte |
| 1.1 | 1 | Écrire le livre de bord de 1782 | Haute | fait | 0.1 | Trois pages, trois sources |
| 1.2 | 1 | Construire l'épave de 1782 | Haute | fait | 1.1 | Trois scènes jouables |
| 1.3 | 1 | Énigme du compas et des marées | Moyenne | fait | 1.2 | Solution testée |
| 1.4 | 1 | Chapelle basse et horloge de marées | Moyenne | fait | 1.3 | Lieu accessible |
| 1.5 | 1 | Nouvelle fin « La Passeuse » | Haute | fait | 1.4 | Fin dans l'historique |
| 1.6 | 1 | Trois images et trois musiques | Moyenne | fait | 1.2 | Manifeste et OCR |
| 2.1 | 2 | Onglet Hypothèses | Haute | fait | 0.2 | Quatre questions |
| 2.2 | 2 | Relier des indices | Haute | fait | 2.1 | Sauvegarde et relecture |
| 2.3 | 2 | Effets sur l'épilogue | Moyenne | fait | 2.2 | Textes conditionnels |
| 2.4 | 2 | Recherche et filtre du journal | Moyenne | fait | 2.1 | 320 px clavier |
| 3.1 | 3 | Voix radio d'Étienne | Haute | fait en 2.9.0 | - | MP3 local et sous-titre |
| 3.2 | 3 | Voix de la lagune | Moyenne | fait en 2.9.0 | 3.1 | Lecture et pause |
| 3.3 | 3 | Voix de Marie | Haute | fait en 2.9.0 | 3.1 | Fiche et transcription |
| 3.4 | 3 | Carnet sonore | Moyenne | fait en 2.9.0 | 3.1 | Journal accessible |
| 3.5 | 3 | Effets radio et lagune | Basse | fait en 2.9.0 | 3.1 | Documentation audio |
| 4.1 | 4 | Portrait d'Émile âgé | Haute | fait en 2.10.0 | 0.4 | OCR sans texte |
| 4.2 | 4 | Scène de la maison | Haute | fait en 2.10.0 | 4.1 | Trois choix |
| 4.3 | 4 | Deux lettres croisées | Moyenne | fait en 2.10.0 | 4.2 | Dates cohérentes |
| 4.4 | 4 | Musique intimiste | Moyenne | fait en 2.10.0 | 4.2 | Boucle locale |
| 5.1 | 5 | Trois fragments de cartes | Moyenne | fait en 2.11.0 | 0.2 | Sources et fiches |
| 5.2 | 5 | Calques de la carte | Haute | fait en 2.11.0 | 5.1 | 320 px et clavier |
| 5.3 | 5 | Route alternative | Moyenne | fait en 2.11.0 | 5.2 | Pas de régression |
| 6.1 | 6 | Recherche du journal | Haute | fait | 2.1 | Clavier et 320 |
| 6.2 | 6 | Deux emplacements de sauvegarde | Moyenne | fait en 2.12.0 | - | Migration sûre |
| 6.3 | 6 | Mode texte seul | Moyenne | fait en 2.12.0 | - | Préférence persistée |
| 6.4 | 6 | Audit a11y complet | Haute | fait en 2.12.0 | 6.1 | Lighthouse 1,00 et axe-core |
| 7.1 | 7 | E2E Playwright en CI | Haute | fait en 2.8.1 | 1.5, 2.2 | Quatre fins et cinq viewports |
| 7.2 | 7 | Lighthouse mobile | Moyenne | fait en 2.8.1 | 7.1 | Seuils documentés, a11y à corriger en 6.4 |
| 7.3 | 7 | Documentation de lot | Haute | à faire | chaque lot | Tous les .md à jour |

## 7. Backlog narratif

### 7.1 Le premier veilleur de 1782

Le livre de bord de l'épave de 1782 doit rester un document de bord, pas un
roman. Trois pages suffisent :

- une page de route qui mentionne une île absente des cartes ;
- une page de cargaison qui parle de cartes, de registres et de noms ;
- une page de marge, ajoutée plus tard, qui explique la formule « Ne faites
  confiance qu'au sang » comme une règle de transmission familiale, pas comme
  une preuve de surnaturel.

Le joueur peut relier ce document au médaillon de 1961 et à l'acte de naissance
d'Émile. La chaîne reste incomplète : le premier veilleur n'est pas forcément
l'ancêtre direct d'Étienne.

### 7.2 Marie sous un autre nom

La note anonyme de la Crique affirme que Marie a pris un autre nom. Le lot 3
peut donner une voix à cette hypothèse, et le lot 2 permet de la relier à la
lettre du phare et au registre des veilleurs. Aucune scène ne doit confirmer
l'identité de la silhouette : le doute est le sujet.

### 7.3 Émile et la maison

Émile est le fils de Marie, né en 1962. Le jeu ne dit pas qui est le père. La
scène de la maison doit pouvoir exister sans répondre à cette question. Les
deux lettres croisées évoquent des gestes, des objets et des absences, pas une
révélation généalogique.

### 7.4 Les deux serments

La chapelle des Mémoires propose de protéger ou de transmettre. La chapelle
basse peut révéler que les deux serments ont existé en même temps, portés par
des personnes différentes. Le joueur comprend que la transmission n'est jamais
un choix binaire : chaque génération a protégé une partie et transmis une
autre.

### 7.5 Après la fin

Le post-jeu doit rester facultatif. Le joueur qui a terminé peut revenir sur
l'île, rouvrir le journal, voir Émile, ou préparer une version publique des
archives. Aucune de ces actions ne doit transformer la fin obtenue en échec.

## 8. Médias à produire

| Type | Quantité | Détail | Contrainte |
| --- | ---: | --- | --- |
| Illustrations d'indice | 6 | livre de bord, compas, horloge de marées, lettre d'Émile, lettre de Marie, maison | 1024 x 1024, WebP 86, sans texte |
| Illustrations de lieu | 3 | épave de 1782, chapelle basse, maison d'Émile | 1024 x 1024, cohérence painterly |
| Portraits | 1 | Émile âgé | recadrage carré, même palette |
| Musiques | 4 | épave 1782, chapelle basse, maison, variante de transmission | 28 s, seed et texture documentés |
| Voix | 3 | Étienne radio, lagune, Marie | Piper fr_FR-upmc-medium, 128 kbit/s |
| Effets | 4 | radio, lagune, papier ancien, horloge | seeds documentés |
| Vignettes | 3 | ondes, calques, maison | WebP, sans texte |

Chaque média est ajouté à `docs/illustrations.md` ou
`docs/audio-provenance.md`, au manifeste et aux tests d'existence.

## 9. Tests et qualité

Pour chaque lot :

1. `pnpm ci:verify`
2. `pnpm build`
3. E2E local 320, 390, 1024, 1440 et 1920 px
4. Parcours complet de la nouvelle branche
5. Test de sauvegarde et de rechargement
6. OCR des nouvelles images
7. `check-touch` et `check-a11y` sur la production
8. Mise à jour de la fiche, de la capture et des documents de plateforme

Les tests E2E doivent être rejoués sur la production, pas seulement sur le
build local. Les tests sur appareil réel restent une action manuelle séparée.

## 10. Risques

| Risque | Impact | Réduction |
| --- | --- | --- |
| Ajouter des zones sans liens forts | Temps de jeu artificiel | Chaque zone doit répondre à une question du journal |
| Trop expliquer le mystère | Perte de l'ambiguïté | Garder les attributions, dates et paternités incertaines |
| Alourdir le journal | Lisibilité mobile | Recherche, filtres et fiches repliées |
| Casser les sauvegardes | Perte de progression | Migrations défensives et tests de rechargement |
| Voix inaudibles ou trop présentes | Rupture d'immersion | Volume par piste, sous-titres, bouton pause |
| Médias générés avec du texte | Incohérence éditoriale | OCR, prompts négatifs, revue visuelle |

## 11. Journal des décisions

| Date | Décision | Raison |
| --- | --- | --- |
| 2026-12-06 | La porte du sommet nomme les preuves manquantes | Éviter la fin « Un Autre Jour » contredite par un passage qui s'ouvre |
| 2026-12-06 | L'acte IV exige une preuve du cœur de l'île | Le journal du village ne doit pas sauter deux actes |
| 2026-12-06 | La carte démarre avec la plage et la forêt | Le village et la clairière se rejoignent par les sentiers |
| 2026-12-06 | Les lieux secrets non visités restent anonymes | Protéger la révélation de la chapelle et de l'observatoire |
| 2026-12-06 | Le son d'indice est distinct du son d'objet | Donner un retour clair aux découvertes documentaires |
| 2026-12-06 | Les musiques utilisent leur modificateur de volume | Respecter la hiérarchie prévue dans le catalogue audio |
| 2026-12-06 | Le plan est un document vivant | Éviter un backlog oral et garder les critères d'acceptation |
| 2026-12-06 | Le carnet consigne les hypothèses contestées | Une contradiction est une information, pas un blocage |
| 2026-12-06 | Les liens d'hypothèse invalides sont retirés au chargement | Protéger les anciennes sauvegardes sans erreur bloquante |
| 2026-12-06 | La recherche ignore les accents | Le clavier mobile et les noms du jeu ne coïncident pas toujours |
| 2026-12-06 | Le lot 2 est livré avant le lot 1 | Il ne dépend d'aucun média et éprouve le journal tout de suite |
| 2026-12-06 | La Passeuse est une quatrième fin autonome | Prolonger la transmission sans effacer les trois fins existantes |
| 2026-12-06 | La cale de 1782 se rejoint depuis la plage | Éviter un dix-neuvième marqueur et garder les compteurs de carte |
| 2026-12-06 | La route de la cale exige une première fin | Utiliser `gameCompleted`, sans nouveau drapeau persisté |
| 2026-12-06 | Le livre de bord distingue trois pages et une copie | Garder la chaîne des mains et des dates visible |
| 2026-12-08 | Le catalogue audio est l'unique source des chemins de musique | Éviter qu'une piste du catalogue reste silencieuse dans le service |
| 2026-12-08 | Échap appartient au panneau ouvert, pas au menu pause | Un inventaire ou des réglages audio ne doivent pas ouvrir la pause |
| 2026-12-08 | Trois fonds et quatre indices remplacent les réutilisations | Donner à la cale de 1782 une identité visuelle propre sans ajouter de marqueur |
| 2026-12-08 | La maison d'Émile est un post-jeu en deux scènes, le seuil et la cuisine | Séparer la lettre de Marie, lisible sans acte, de la rencontre, qui exige l'acte de naissance |
| 2026-12-08 | Les deux lettres sont datées du 3 mars 1963 et du 3 mars 1987 | Faire répondre les dates sans confirmer ce qui s'est passé entre les deux ni nommer le père |
| 2026-12-08 | Les trois issues écrivent « Ce que je choisis de raconter » dans les événements | Garder la trace du choix sans transformer l'historique des fins en échec |
| 2026-12-08 | Les trois fragments sont des indices et des drapeaux, pas des objets d'inventaire | La carte les collecte déjà par `cluesFound`; éviter trois icônes et garder les neuf objets pour les étapes suivantes |
| 2026-12-08 | Le tracé d'origine vient des archives, les corrections d'Étienne de l'observatoire de nuit, celles de Marie du phare | Trois lieux secondaires distincts, cohérents avec les mains et les traces déjà posées |
| 2026-12-08 | La descente de Marie ne s'ouvre qu'après une première fin | La chapelle basse reste un post-jeu; la route alternative ne remplace pas la chambre des cartes |
| 2026-12-08 | Le choix de la faille porte `hideUntilFlags` | Une route de post-jeu peut rester invisible tant que son fragment manque, sans changer le comportement de la porte d'Émile |
| 2026-12-08 | Les calques sont des tracés SVG, pas des images raster | La carte reste nette à 320 px, sans nouveau poids d'image et sans dépendre du cadrage |
| 2026-12-08 | Les trois illustrations viennent d'Agnes Image 2.1 Flash | Qualité painterly proche des lots précédents, génération sans texte et contrôle Tesseract |

## 12. Prochaine action recommandée

Les lots 1 à 5 sont livrés. La vague 0 de fiabilisation, les finitions 2.8.2,
les voix 2.9.x, la maison d'Émile 2.10.x et les cartes corrigées 2.11.0 sont
livrées ; la prochaine étape est l'accessibilité et le confort du lot 6. Les
contrastes et les cibles d'indice relevés par Lighthouse restent dans le lot
6.4. La vision de programme après le lot 7 est décrite dans
[`plan-grand-arc.md`](./plan-grand-arc.md), avec son fichier de suivi
[`suivi-grand-arc.md`](./suivi-grand-arc.md).
