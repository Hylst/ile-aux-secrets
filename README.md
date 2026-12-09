# L'Île aux secrets

Aventure point-and-click en dix-huit marqueurs de carte et trente-huit scènes,
cinq chapitres et un épilogue. Une carte déchirée, un carnet, une île absente des
cartes : on explore, on collecte, on résout les énigmes du vieux pirate.

## Commandes

```bash
pnpm install
pnpm dev
pnpm build
pnpm test
pnpm test:e2e
pnpm test:e2e:prod
```

Version du jeu : 3.0.0. Le build statique est écrit dans `out/`
(`output: 'export'`, `basePath` `/ile-aux-secrets`). Il est servi sur
https://games.hylst.fr/ile-aux-secrets/.

## Comportement actuel

- Sauvegarde locale versionnée (schéma 6, migrations 1 à 6, identifiants
  validés), en deux emplacements. L'ancienne clé reste l'emplacement 1 ;
  l'emplacement 2 a sa propre clé, sa méta et son secours. Une sauvegarde de
  secours est écrite à chaque passage, restaurée si la principale est illisible,
  et supprimée avec la partie lors d'une réinitialisation depuis le menu pause.
  La réinitialisation ne supprime que l'emplacement actif.
- Reprise directe dans la scène en cours après rechargement ; une fin ou une
  introduction ne sont jamais persistées comme vue courante.
- L'entrée secrète de la montagne demande une confirmation. Annuler ne consomme
  plus l'interaction : le joueur peut revenir et retenter la fin.
- Progression identique sur la carte, dans la scène et dans les annonces
  accessibles (zones visitées et objets sur le total réel).
- Depuis la 2.3.0, l'onglet Objectifs du journal évalue chaque étape sur un
  signal réel (scène, drapeau, indice ou objet) : atteindre la clairière, parler
  à Anselmo ou lire le disque des marées ne restent plus cochés en attente.
- Le journal affiche les notes d'indice qui n'ont pas encore de fiche complète,
  le contexte des objets trouvés et quatre portraits locaux : Étienne, Marie,
  Anselmo et Émile.
- Depuis la 2.4.0, la pelle, la lanterne et la corde se trouvent par un point
  d'intérêt visible, avec un dialogue et un retour en cas de nouvelle visite.
  Le coffre, le puits et la grotte redeviennent de vraies étapes.
- Depuis la 2.5.0, le foulard du sanctuaire porte son propre indice et son
  fragment de carte étoilée. Le choix qui mène au village ne dépend plus de la
  photographie trouvée au village, et une ancienne sauvegarde peut reconsulter le
  foulard même si le point d'intérêt était déjà marqué comme visité.
- Depuis la 2.6.0, la carte ne révèle plus le nom des lieux secrets non visités. Les actes progressent sur des preuves réelles : le journal du village ne suffit plus à sauter à l'acte IV, et la porte du sommet exige la fresque, les initiales et un parcours qui relie les lieux. Une tentative trop tôt affiche les preuves manquantes sans consommer l'interaction.
- Depuis la 2.6.0, l'écran titre et la carte gagnent un thème musical dédié; le sommet passe à une version climax quand les deux énigmes sont résolues, et un son d'indice distinct accompagne les découvertes.
- Depuis la 2.7.0, le journal ouvre un onglet Hypothèses : quatre questions ouvertes, deux lectures par question, deux ou trois indices découverts à relier, verdicts prudents (compatible, contradictoire, fragile) et phrases d'épilogue propres à l'hypothèse retenue. Le carnet ne valide aucune réponse unique. Un filtre « À relire » et une recherche par nom, lieu ou mot-clé accompagnent les indices.
- Depuis la 2.8.0, une cale plus ancienne s'ouvre sous l'épave après la première fin. Le livre de bord de 1782, le compas des marées et la chambre des cartes mènent à la chapelle basse, où l'horloge des marées et les deux serments éclairent la transmission. La fin supplémentaire « La Passeuse » s'ajoute aux trois fins existantes, sans les effacer.
- Depuis la 2.8.2, la cale, le carré du capitaine et la chambre des cartes ont leurs propres fonds peints et leurs propres boucles d'ambiance. Les pages de 1782 et les deux serments ont des illustrations dédiées. Les réglages audio se ferment avec Échap, le journal se parcourt aux flèches, l'inventaire rend le focus à l'objet ouvert et le texte narratif achevé n'est plus un faux bouton.
- Depuis la 2.9.0, trois voix locales donnent un corps au message radio attribué à Étienne, à l'écho du gardien sous la porte noyée et à la réponse attribuée à Marie sous la cloche. Le journal ouvre un carnet sonore avec les transcriptions, la mention « Voix attribuée, identité non confirmée », un lecteur avec pause et reprise, et deux effets d'amorce. Aucune lecture ne démarre sans un geste.
- Depuis la 2.10.0, après une première fin, une lampe brûle dans la maison de famille derrière la taverne. Le joueur peut lire la lettre de Marie à Émile sur le seuil, entrer si l'acte de naissance a été trouvé, lire la lettre d'Émile à Marie, puis poser les registres sur la table ou raconter une version apaisée. Sans l'acte, ou avant d'entrer, il peut repartir sans le voir. Les deux lettres sont datées du 3 mars 1963 et du 3 mars 1987; elles se répondent sans nommer le père d'Émile.
- Depuis la 2.11.0, trois fragments de cartes corrigées se trouvent aux archives maritimes, à l'observatoire de nuit et au phare. La carte ouvre un panneau Calques qui superpose le tracé d'origine, les corrections attribuées à Étienne et celles attribuées à Marie, avec une animation désactivée si le mouvement est réduit. Le troisième calque ouvre une faille vers la chapelle basse après une première fin, sans remplacer la route de la chambre des cartes.
- Depuis la 2.12.0, l'écran titre liste deux emplacements de sauvegarde avec le nom, la date et la durée de chaque partie. Reprendre charge l'emplacement choisi ; Commencer ouvre une nouvelle partie dans un emplacement vide. Le menu pause indique l'emplacement actif et la réinitialisation ne touche pas l'autre.
- Depuis la 2.12.0, un mode texte seul persiste entre les sessions. Il masque les particules, affiche immédiatement le texte narratif et se règle depuis l'écran titre ou le menu pause. Les contrastes de la carte, de la scène, du journal et du carnet sonore atteignent le seuil de 4,5, mesuré par axe-core et Lighthouse.
- Depuis la 2.13.0, une porte du fond des archives mène au greffe maritime, à la salle des douanes, au quai des lettres et à la maison de la capitainerie. Huit indices documentaires éclairent la radiation d'Étienne en 1986 : Jeanne Vasseur l'a signée sur un ordre téléphonique, une note de service a préparé le retrait, une caisse de cartes a quitté l'île et un registre des absences prouve qu'une radiation pouvait être suivie d'un retour. Trois gestes finaux sont possibles : publier la radiation, la laisser aux archives ou la remettre à Émile. Aucune fin existante n'est modifiée et le sort d'Étienne reste ouvert.
- Depuis la 2.14.0, l'atelier de cartographie et le jardin des marées prolongent la maison d'Émile. Le carnet de marées, la règle de laiton et les lettres du musée révèlent un travail précis qu'Émile n'a pas transmis. Trois gestes finaux sont possibles : publier les cartes, les confier au musée local ou les garder dans la famille. La règle devient le dixième objet de l'inventaire.
- Depuis la 2.15.0, une convocation aux archives publiques ouvre le procès des cartes après la décision sur la radiation. Le carton B-14 se reconstitue par deux énigmes documentaires : l'ordre de trois dates et celui de trois cachets. Hélène Vautier défend la conservation sans devenir une ennemie, et la cour de la capitainerie propose trois verdicts exclusifs (publier, protéger, rendre à la famille) ou un quatrième geste, tenir la salle de lecture ouverte. Cette cinquième fin, « Le Dernier Veilleur », s'ajoute aux quatre autres sans les effacer.
- Depuis la 2.16.0, après une première fin, une ligne de pierres découvre une boîte de laiton sur la plage. Trois scènes de conclusion (plage au petit matin, chapelle des Mémoires à sec, quai) mènent à un dernier choix : rester et tenir la veille, partir avec la page ou laisser la page au quai et revenir. Chaque décision reçoit une variante d'épilogue pour les cinq fins, et le journal ouvre une page finale imprimable et exportable en texte.
- Depuis la 3.0.0, le sceau des veilleurs reste en main jusqu'au quai : les trois gestes finaux exigent l'objet, et non seulement le drapeau de cueillette. La clôture du grand arc porte le jeu à trente-huit scènes, cinq fins, cinquante-six indices et treize objets.
- La Crique des Lanternes propose une énigme de quatre lanternes à allumer dans
  l'ordre des marées. Le puzzle n'apparaît qu'après l'examen des marques de la
  jetée, les boutons sont mélangés, la mauvaise séquence ne punit pas et la
  récompense ouvre les archives maritimes.
- Le puzzle des pierres de la Grotte mélange ses boutons et suit les quatre
  signes de la fresque : spirale, lune, œil, soleil. La fin secrète de
  l'Explorateur accompli demande les deux énigmes facultatives. Le journal
  rappelle que ces deux énigmes ouvrent une issue réservée aux explorateurs
  accomplis.
- Vingt-neuf illustrations d'indice accompagnent le journal : photographie d'Émile et
  Marie, registre des veilleurs, disque de la constellation, silhouette de
  Marie, acte de naissance, quatre lanternes, lettre scellée, foulard bleu aux
  trois étoiles, projection de la chapelle, bougie du serment, bouteille scellée,
  lanterne dans la boue, Anselmo dans la clairière, livre de bord de 1782,
  page de route, page de cargaison, note en marge, deux serments, horloge des
  marées, les deux lettres croisées de 1963 et 1987, les trois fragments de
  cartes corrigées et les deux pièces du registre des absents (radiation et
  photographie du quai, inventaire du fonds Moreau et refus de 2004). Des fonds de scène servent aussi pour le fragment de carte,
  la fresque, la révélation du sommet, le message radio, la voix de la lagune,
  les trois cercles du jardin, le carnet de l'observatoire et la cloche de la
  chapelle. Une page d'état civil relie Émile à Marie.
- La carte place dix-huit marqueurs de 48 px (l'épave intérieure reste une scène
  de la plage). Les paires Cabane/Archives, Observatoire/Observatoire de Nuit et
  Ancres/Crique ne se chevauchent plus, et `check-touch` refuse une superposition.
- Le menu pause compte les dix-huit marqueurs de carte, sans ajouter l'épave
  intérieure. Depuis l'écran titre, Continuer reprend la scène en cours quand
  elle est encore accessible; après une fin, il revient à la carte.
- La confirmation de Nouvelle partie est un dialogue nommé, avec focus sur
  Annuler, fermeture par Échap et retour du focus au bouton d'origine.
- La fin reprend le choix de la chapelle : protéger le pacte ou préparer sa
  transmission change l'épilogue et la justification de la fin.
- Sur mobile (moins de 640 px), une rangée de destinations défilante double les
  marqueurs de carte trop petits pour le doigt. Le menu pause défile dans la
  hauteur de l'écran. L'onboarding tient en 320 x 568 : les trois motivations
  deviennent une rangée compacte et le bouton du carnet reste visible.
- Sur desktop, la scène passe en deux colonnes : illustration à gauche, récit et
  choix à droite. Les points d'intérêt sont des médaillons de 48 px avec icône,
  l'inventaire est un dock centré et la barre de scène donne accès à Carte,
  Journal, Audio et Pause.
- Les commandes principales font au moins 44 px : médaillons de scène, barre de
  scène, choix, journal, inventaire, réglages audio et pause.
- La barre de scène (Carte, Journal, Audio) est sticky sous l'image ; elle ne
  recouvre plus les hotspots. L'inventaire reste replié pour ne pas masquer le
  texte, et les notifications s'affichent dans le flux.
- Narration locale des quatre slides d'introduction (voix Piper
  fr_FR-upmc-medium, MP3 128 kbit/s, loudness -16 LUFS), avec un bouton
  écouter/pause. Les quatre musiques d'épilogue accompagnent les fins et
  s'effacent en quittant l'écran.
- Trente-quatre boucles d'ambiance MP3 locales : une par zone, un thème de titre,
  le thème du voyage pour l'introduction et la carte, une version climax du
  sommet, la cale de 1782, le carré du capitaine, la chambre des cartes, la
  chapelle basse, la maison d'Émile et quatre musiques de fin. Dix effets
  sonores, dont un son d'indice distinct. Les quatre musiques de fin distinguent
  le trésor, l'Explorateur accompli, le départ sans trésor et La Passeuse.
- Aucune requête externe au runtime : images, audio et polices de secours
  restent locaux.
- Crédits visibles sur l'écran titre et dans le menu pause : Graphismes, voix et narration générés par IA, orchestrés / guidés par Geoffroy alias Hylst.

## Fiabilité depuis la 2.8.1

La 2.8.1 ne change pas le gameplay. Elle transforme les preuves manuelles en
garde-fous rejouables.

- Suite Playwright dans `e2e/` : parcours complet vers l'Explorateur accompli
  avec les deux énigmes, cale de 1782 vers La Passeuse, route masquée avant la
  première fin, fins de l'Explorateur et du Départ, et cinq viewports sans
  débordement. `pnpm test:e2e` sert le build local, `pnpm test:e2e:prod` rejoue
  contre la production.
- CI GitHub `.github/workflows/e2e.yml` : installation de Chromium, build et
  suite à chaque push et pull request.
- `lib/storage-matrix.test.ts` couvre les schémas 1 à 6, la fin en cours et la
  sauvegarde de secours ancienne. 124 tests Vitest au total.
- `deploy/check-touch.mjs` rejoue la cale, le compas, l'horloge et les deux
  serments au doigt jusqu'à La Passeuse, avec des cibles à 44 px.
- `deploy/check-a11y.mjs` démarre le jeu et audite l'onboarding, la carte, le
  carnet et une scène : 0 commande sans nom sur ces quatre états.
- Lighthouse mobile sur le titre, la carte et la scène : performance 0,91 à
  1,00, CLS sous 0,01, bonnes pratiques et SEO à 1,00. L'accessibilité mesure
  0,91 sur la carte et 0,96 sur la scène ; les contrastes, les cibles d'indice de
  20 px et le libellé de l'inventaire sont inscrits pour la vague 6. Aucun
  document ne doit annoncer 1,00 avant cette vague.
- Protocole iPhone Safari et Android Chrome dans
  [`docs/qa-appareils.md`](./docs/qa-appareils.md), budgets et mesures dans
  [`docs/qa-performance.md`](./docs/qa-performance.md). Aucun appareil réel n'a
  encore été testé.

## Finitions 2.8.2 et 2.8.3

La 2.8.2 corrige les défauts trouvés par une seconde passe E2E et complète les
médias de l'épave de 1782.

- Le catalogue audio est désormais l'unique source des chemins de musique :
  la cale, le carré du capitaine, la chambre des cartes et la fin La Passeuse
  chargent réellement leurs MP3. Un test unitaire refuse une piste sans fichier.
- Les vues de la cale, du carré et de la chambre ont leurs propres fonds WebP ;
  les pages de 1782 et les deux serments ont quatre illustrations dédiées.
- Le panneau audio, l'inventaire et l'aide de la carte se ferment avec Échap et
  rendent le focus. Le journal se parcourt aux flèches. Le dialogue de Nouvelle
  partie garde le focus. Le texte narratif achevé n'est plus un faux bouton.
- Un lieu déjà examiné est nommé dans le message de revisite, au lieu d'un
  « Vous avez déjà exploré cet endroit » générique.
- 27 tests Playwright : les dix de la 2.8.1, dix contrôles d'interface et sept
  contrôles de gameplay, dont les 23 scènes, les mauvaises séquences des deux
  énigmes, la recherche du journal, une hypothèse conservée après rechargement,
  le mouvement réduit et le 320 px.
- La 2.8.3 corrige deux noms accessibles : le texte narratif en cours d'écriture
  ne masque plus son récit par un `aria-label`, et le bouton d'inventaire reprend
  son libellé, son compteur et son pourcentage visibles. Lighthouse local passe
  à 0,96 en accessibilité sur la carte et la scène ; le contraste reste le seul
  écart, prévu en vague 6.

## Voix et carnet sonore 2.9.0

La 2.9.0 reprend le lot 3 et l'étape A du grand arc. Les trois voix sont des
prises Piper locales, documentées dans
[`docs/voix-casting.md`](./docs/voix-casting.md) et
[`docs/audio-provenance.md`](./docs/audio-provenance.md).

- `etienne-radio.mp3` : message attribué à Étienne, 10,93 s, voix masculine
  `fr_FR-upmc-medium` locuteur 1, filtre radio, -16 LUFS.
- `lagune-porte.mp3` : écho du gardien, 5,38 s, même locuteur, hauteur abaissée
  de 6 %, écho court, -16 LUFS.
- `marie-cloche.mp3` : réponse attribuée à Marie, 5,74 s,
  `fr_FR-siwis-medium`, voix féminine distincte de la narratrice, -16,1 LUFS.
- Le lecteur affiche la transcription en permanence, applique le volume du jeu,
  se met en pause et reprend au même endroit, et s'arrête dès que la fiche ou le
  journal est quitté.
- Le carnet sonore du journal regroupe les trois prises découvertes. Il ne
  révèle pas une voix avant son indice.
- `radio-static.mp3` et `lagoon-breath.mp3` sont deux effets locaux déterministes
  (seeds 293 et 307). Ils respectent la case « effets sonores ».
- 6 E2E dédiés et un test unitaire du catalogue. `deploy/check-touch.mjs`
  rejoue la lecture, la pause et l'arrêt au doigt sur la production.
- La 2.9.1 corrige le bandeau du carnet sonore : le titre et le sous-titre
  sont placés sous la vignette, et la vignette est masquée en dessous de
  640 px pour laisser la place aux cartes de voix.

## Maison d'Émile 2.10.0

La 2.10.0 reprend le lot 4 et l'étape B du grand arc. La maison de famille
s'ouvre dans le village après une première fin, avec deux scènes, le seuil et
la cuisine.

- `maison_emile_seuil_scene.webp` montre la maison à la tombée du jour, une
  fenêtre éclairée et une enveloppe sur le seuil. `maison_emile_scene.webp`
  montre Émile âgé dans la cuisine, deux tasses, une boîte de cartes et une
  lettre sur la table.
- La lettre de Marie à Émile est datée du 3 mars 1963; celle d'Émile à Marie
  du 3 mars 1987. Elles se répondent sans confirmer ce qui s'est passé entre
  les deux dates et sans nommer le père d'Émile.
- Émile n'apparaît pas sans l'acte de naissance. Sans lui, le joueur peut
  lire la lettre sur le seuil et repartir; avec lui, il peut poser les
  registres sur la table ou raconter une version apaisée.
- Chaque issue écrit une entrée « Ce que je choisis de raconter » dans les
  événements du journal et laisse l'historique des fins intact.
- `maison-emile.mp3` ajoute une boucle intimiste, texture `hearth`, seed 331.
  135 tests Vitest et 38 E2E Playwright, dont cinq dédiés à la maison.
- La 2.10.1 replace le défilement en haut à chaque changement de scène : la
  maison ne s'ouvre plus au milieu de son contenu en 320 px.
- La 2.10.2 précise les crédits de l'écran titre et du menu pause : les voix
  générées par IA y sont nommées avec les graphismes et la narration. Aucun
  changement de gameplay, de média ni de sauvegarde. Déploiement 2748, hash
  `8a95619834e31c49`.
- La 2.10.3 consolide le canon et les crédits. Les objectifs post-jeu ne sont
  plus cochés par la seule première fin; la maison d'Émile, les deux lettres et
  les trois issues ont leurs propres objectifs. Les trois indices de la maison
  entrent dans les hypothèses de paternité, d'autre nom et de transmission. La
  cinquième question, « Que faut-il raconter à Émile ? », n'apparaît qu'après la
  lettre de Marie à Émile, pour ne pas annoncer la maison avant le seuil. Le
  prénom choisi apparaît chez Émile, chez Anselmo, dans le journal et dans
  l'épilogue. Le crédit exact est « Graphismes, voix et narration générés par
  IA, orchestrés / guidés par Geoffroy alias Hylst. ». La maison derrière la
  taverne est annoncée avant la première fin, sans être ouvrable. 147 tests
  Vitest et 40 E2E Playwright.
- La 2.10.3 documente la chronologie, les personnages, les lieux et les règles du
  doute dans [`docs/canon.md`](./docs/canon.md), avec la matrice des indices,
  des routes, des fins et des objectifs dans
  [`docs/matrice-contenus.md`](./docs/matrice-contenus.md).
- La 2.11.0 ajoute trois fragments de cartes corrigées et leurs calques sur la
  carte. Le tracé d'origine vient des archives maritimes, les corrections
  attribuées à Étienne de l'observatoire de nuit, celles attribuées à Marie du
  phare. Le panneau Calques se ferme avec Échap, se parcourt au clavier et
  désactive l'animation de tracé si le joueur préfère réduire les mouvements.
  La faille de Marie ne s'ouvre qu'après une première fin et ne retire pas la
  route historique de la chambre des cartes. 155 tests Vitest et 45 E2E
  Playwright.

## Suivi et enrichissement

Le plan de progression, le backlog narratif et le tableau de suivi des lots
vivent dans [`docs/plan-enrichissement.md`](./docs/plan-enrichissement.md).
Chaque lot terminé doit y passer au statut `fait` avec ses tests et ses médias.
La vision de programme après le lot 7 est dans
[`docs/plan-grand-arc.md`](./docs/plan-grand-arc.md), avec son fichier de suivi
[`docs/suivi-grand-arc.md`](./docs/suivi-grand-arc.md).

## Notes de conversion

Le prototype Next.js utilisait des en-têtes `headers()` incompatibles avec
l'export statique. Ils ont été retirés, `output: 'export'` et `basePath` ajoutés,
les chemins d'images et d'audio passés en relatif, `@vercel/analytics` retiré.
Aucun appel réseau au runtime.

## Licence

AGPL-3.0-or-later. Voir `LICENSE`.
