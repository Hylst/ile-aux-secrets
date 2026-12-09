# Suivi d'exécution du plan d'enrichissement

Mis à jour le 8 décembre 2026. La spécification reste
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
| 0 | Fiabilisation, E2E, tactile, accessibilité, Lighthouse | 2.8.1 | fait, production 2720 | 118 tests, 10 E2E, `check-touch` 13/13, `check-a11y` 4 états |
| 2.8.2 | Finitions, médias de l'épave, audit interface | 2.8.2 | fait, production 2731 | 124 tests, 27 E2E, 7 images, 3 boucles |
| 2.8.3 | Noms accessibles du texte et de l'inventaire | 2.8.3 | fait, production 2733 | 27 E2E, Lighthouse a11y 0,96 |
| 2.9.0 | Lot 3, voix et carnet sonore | 2.9.0 | fait, production 2738 | 3 voix, 2 effets, 6 E2E, transcription Whisper |
| 2.9.1 | Bandeau du carnet sonore | 2.9.1 | fait, production 2740 | titre sous la vignette, 320 px |
| 2.10.0 | Étape B, maison d'Émile | 2.10.0 | fait, production 2742 | 2 scènes, 2 lettres, 3 issues, 5 E2E |
| 2.10.1 | Défilement en haut à chaque scène | 2.10.1 | fait, production 2744 | test 320 px du seuil et de la cuisine |
| 2.10.2 | Crédits des voix générées par IA | 2.10.2 | fait, production 2748 | écran titre, menu pause, fiche publique |
| 2.10.3 | Canon, crédits et objectifs post-jeu | 2.10.3 | fait, production 2751 | bible, matrices, 5e question gatée, hook, 147 tests, 40 E2E |
| 2.11.0 | Lot 5, cartes corrigées | 2.11.0 | fait, production 2754 | 3 fragments, 3 calques, route alternative, 155 tests, 45 E2E |
| 2.12.0 | Lots 6 et 7, confort et accessibilité | 2.12.0 | fait, production 2759 | 165 tests, 51 E2E, a11y 1,00, deux emplacements |
| 2.13.0 | Le registre des absents | 2.13.0 | fait, production 2761 | 4 scènes, 8 indices, 3 gestes, 175 tests, 55 E2E |
| 2.14.0 | La maison des marées | 2.14.0 | fait, production 2762 | 2 scènes, 4 indices, 3 transmissions, 184 tests, 58 E2E |
| 2.15.0 | Le procès des cartes | 2.15.0 | fait, production 2763 | 4 scènes, 6 indices, 2 énigmes, 3 verdicts, 5e fin, 193 tests, 61 E2E |
| 2.16.0 | La dernière marée | 2.16.0 | fait, production 2765 | 3 scènes, 3 objets, 3 gestes, 5 épilogues, page finale, 203 tests, 64 E2E |
| 3.0.0 | Clôture du grand arc | 3.0.0 | en cours de déploiement | parcours des cinq fins, verrou du sceau, 203 tests, 66 E2E |
| 1 | Lot 2, hypothèses et recherche ; tâche 6.1 | 2.7.0 | fait, production 2701 | 101 tests, 5 viewports, E2E local et production |
| 2 | Lot 1, acte V de la mémoire des veilleurs | 2.8.0 | fait, production 2713 | 110 tests, 5 viewports, E2E local et production |
| 3 | Lot 3, voix et carnet sonore | 2.9.0 | fait, production 2738 | trois voix, deux effets, carnet sonore |
| 4 | Lot 4, Émile et le présent | 2.10.1 | fait, production 2744 | deux scènes, deux lettres, trois issues |
| 5 | Lot 5, cartes corrigées | 2.11.0 | fait, production 2754 | dépend du lot 1 pour la route alternative |
| 6 | Lots 6 et 7, confort, CI, Lighthouse et clôture | 2.12.0 | fait, production 2759 | dépend des vagues 1 à 5 |


## Vague 0 : fiabilisation

Statut : faite, production 2720 vérifiée.

### Livré

- Suite Playwright dans `e2e/` : parcours complet, quatre fins, deux énigmes,
  cinq viewports et contrôle des requêtes.
- CI GitHub et serveur statique local avec route de semis pour Lighthouse.
- Matrice de sauvegarde des schémas 1 à 6, fin en cours et secours ancien.
- `check-touch` étendu à la cale, au compas, à l'horloge et aux serments.
- `check-a11y` démarre le jeu et audite onboarding, carte, carnet et scène.
- Budgets Lighthouse, protocole iPhone et Android, plan et rapport de vague.

### Preuves

- 118 tests Vitest, 9 fichiers.
- `pnpm test:e2e` : 10 tests, 10 réussis.
- `node deploy/check-touch.mjs` : 13 contrôles, 0 échec.
- `node deploy/check-a11y.mjs --games=ile-aux-secrets` : 4 états, 0 commande
  sans nom.
- Lighthouse mobile : titre 1,00, carte 0,91 et scène 0,94 en performance ;
  accessibilité 1,00, 0,91 et 0,96 ; CLS sous 0,01 ; bonnes pratiques et SEO à
  1,00.

### Limites

- L'accessibilité Lighthouse n'atteint pas 1,00 sur la carte et la scène. Les
  contrastes, les boutons d'indice de 20 px et le libellé de l'inventaire sont
  inscrits pour la vague 6.
- Aucun appareil réel n'a été testé. Le protocole est prêt.
- La CI E2E ne couvre que Chromium.

### Écarts au plan

- Le parcours complet des anciens scripts sautait la clairière et le village par
  la carte, alors que ces zones ne sont pas encore révélées. Le test suit
  désormais les choix de scène.
- L'écran de fin ne peut pas être mesuré par Lighthouse comme une page froide :
  la sauvegarde le ramène sur la carte. Il reste couvert par les E2E.

## Finitions 2.8.2

Statut : fait, production 2731 vérifiée.

### Livré

- Catalogue audio unique : `findAudioTrack` résout les 30 boucles ; les trois
  pistes silencieuses de la cale, de la chapelle basse et de La Passeuse sont
  corrigées.
- Trois fonds de scène carrés pour la cale, le carré du capitaine et la chambre
  des cartes ; quatre illustrations pour les pages de 1782 et les deux serments.
- Trois boucles AudioGen de 28 secondes, normalisées à -18 LUFS, avec prompts,
  seeds et provenance dans `docs/audio-provenance/`.
- Fermeture Échap et restitution du focus pour le panneau audio, l'inventaire et
  l'aide de la carte ; navigation du journal aux flèches, Home et End.
- Focus piégé dans le dialogue Nouvelle partie, texte narratif achevé sans rôle
  de bouton, message de revisite nommant le lieu, cible d'indice à 28 px et
  libellé d'inventaire complet.
- Dix E2E d'interface et sept E2E de gameplay, soit 27 tests Playwright.

### Preuves

- 124 tests Vitest, typecheck, `ci:verify` et build de production.
- `pnpm test:e2e` : 27 tests, 27 réussis en local et en production.
- Tesseract français : aucune détection de texte sur les sept nouvelles images.
- Production 2731, hash `9165b51a88d5b5f9`, `check-touch` 13/13,
  `check-a11y` 4 états, `check-prod` 342 contrôles et 88 pages,
  `platform-smoke` 92 applications, `check-ocr-names` 207 images.

### Limites

- La transcription des trois boucles AudioGen n'a pas été menée à terme ; leur
  absence de voix reste à confirmer à l'écoute sur appareil réel.
- Aucun iPhone ni Android réel n'a été testé.
- Les contrastes de la carte et de la scène restent dans la vague 6.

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
- `check-prod` 342 contrôles HTTP et 88 pages, `check-touch` 13/13, `platform-smoke` 92 applications, `check-save-resilience` à 0 sur son périmètre (Piaf, Sans Escale, Defense Orbitale), non étendu à ce jeu, et `check-a11y` à 0 sur l'écran de démarrage.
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

## Vague 2 : lot 1, la mémoire des veilleurs

Statut : fait, déployé en 2713, production vérifiée.

### Livré

- Route de la cale révélée par la marée après la première fin, depuis la plage.
- Trois scènes dans l'épave de 1782 : la cale, le carré du capitaine et la
  chambre des cartes.
- Trois pages du livre de bord : route, cargaison et note en marge, avec une
  copie postérieure distinguée dans la fiche de l'objet.
- Énigme du compas et des marées : la date de la page de route et le nom du
  premier veilleur débloquent la chambre des cartes.
- Chapelle basse, horloge des marées et deux plaques qui rappellent que protéger
  et transmettre ont coexisté.
- Quatrième fin autonome « La Passeuse », enregistrée dans l'historique sans
  effacer les trois fins existantes.
- Fiche du premier veilleur Yves Le Goff, neuvième objet `livre_bord_1782` et
  deux indices de la chapelle basse.
- Trois images locales (chapelle basse, livre de bord fermé, horloge) et trois
  boucles audio (cale de 1782, chapelle basse, épilogue de La Passeuse).
- Rapport détaillé : [`rapports/lot-1-memoire-veilleurs.md`](./rapports/lot-1-memoire-veilleurs.md).

### Preuves

- 110 tests Vitest, 8 fichiers.
- Typecheck, validation de contenu, rapport de contenu et `ci:verify` verts.
- Build de production vert, 23 scènes, 9 objets, 62 images WebP et 28 boucles.
- E2E local et production 320, 390, 1024, 1440 et 1920 px : route masquée avant la première
  fin, parcours complet de la plage à la chapelle basse, fin La Passeuse,
  historique 2/4, sauvegarde et rechargement, journal, zéro débordement, zéro
  erreur console.
- Revue visuelle des trois images : livre fermé, horloge sans chiffres et
  chapelle basse sans mots lisibles.
- Production : build `999cc7e`, déploiement 2713, hash `8e6152ffab5f0ad0`,
  `check-prod` 342 contrôles et 88 pages, `check-touch` 13/13, `platform-smoke`
  92 applications, `check-save-resilience` couvre le jeu (2 clés, 0 exception, 0 erreur
  console) et `check-a11y` est à 0 sur l'écran de démarrage (scènes internes non
  couvertes).

### Limites

- Pas de test sur iPhone ou Android réel.
- Les scènes de la cale, du carré et de la chambre des cartes réutilisent le fond de l'épave intérieure ; aucun fond propre n'a été produit pour ces trois scènes.
- Le parcours « fragment de carte trouvé dans les archives » du plan n'est pas
  implémenté : la cale se rejoint uniquement depuis la plage après une fin.
- Les trois nouvelles boucles n'ont pas été écoutées sur appareil réel.

### Écarts au plan

- Le plan prévoyait deux boucles ; une troisième accompagne la fin La Passeuse.
- Le plan prévoyait une illustration de lieu et deux d'indice ; les trois sont
  livrées, et la cale réutilise le fond de l'épave intérieure.
- La nouvelle zone n'apparaît pas sur la carte : elle reste une scène intérieure
  pour ne pas ajouter un dix-neuvième marqueur.
- La tâche 1.6 est renommée « Trois images et trois musiques » dans le tableau.

### Décisions

- La Passeuse est une quatrième fin autonome, pas une variante qui remplace une
  fin existante.
- La route de la cale utilise `gameCompleted`, sans nouveau drapeau persisté.
- Le livre de bord garde trois pages et une copie postérieure : la formule
  familiale reste une règle de transmission, pas une preuve de surnaturel.
- Le premier veilleur n'est pas rattaché généalogiquement à Étienne.

## Vague 2.9.0 : voix et carnet sonore

### Livré

- Trois voix Piper locales : `etienne-radio.mp3` (10,93 s), `lagune-porte.mp3`
  (5,38 s) et `marie-cloche.mp3` (5,74 s), mono 44,1 kHz, 128 kbit/s,
  normalisées à -16 LUFS.
- Un lecteur avec transcription permanente, pause, reprise, volume du jeu et
  arrêt à la fermeture. Une seule voix peut être lue à la fois.
- Un onglet Voix dans le journal, avec la mention « Voix attribuée, identité non
  confirmée » et une vignette d'onde de 960 x 320 sans texte.
- Deux effets déterministes : `radio-static.mp3` (seed 293) et
  `lagoon-breath.mp3` (seed 307), gated par la case effets sonores.
- `docs/voix-casting.md`, mise à jour de `docs/audio-provenance.md` et
  `docs/illustrations.md`.
- 3 tests Vitest supplémentaires et 6 E2E dédiés. `check-touch` rejoue la
  lecture, la pause et l'arrêt au doigt.

### Limites

- Aucun iPhone ou Android réel. La vérification tactile reste automatisée.
- Les voix n'ont pas été écoutées par un auditeur humain dans cette session ;
  la transcription Whisper et les mesures de hauteur servent de contrôle.
- La vignette d'onde est décorative, pas une forme d'onde calculée sur les
  prises.

### Écarts au plan

- Le plan prévoyait `fr_FR-upmc-medium` pour les trois voix. Le locuteur 0 de ce
  modèle est féminin ; Étienne et le gardien utilisent le locuteur 1, masculin.
  Marie utilise `fr_FR-siwis-medium`, voix féminine distincte de la narratrice.
- La voix de Marie ne dépend plus de la chapelle basse pour être produite : la
  scène de la cloche existe déjà dans la chapelle des Mémoires.

### Décisions

- Le sous-titre reste visible même en pause et après la fin de la lecture.
- Le carnet sonore ne révèle une voix qu'après la découverte de son indice.
- Les effets d'amorce sont liés à la case effets sonores ; la voix reste liée au
  volume général.

## Vague 2.10.0 : Émile et la maison

### Livré

- Deux scènes de post-jeu dans le village : `maison_emile_seuil` et
  `maison_emile`. Le seuil est accessible après une première fin ; la cuisine
  exige en plus `acte_naissance_emile`.
- La lettre de Marie à Émile, datée du 3 mars 1963, et celle d'Émile à Marie,
  datée du 3 mars 1987. Les dates se répondent sans confirmer ce qui s'est
  passé entre les deux, et aucune ne nomme le père.
- Trois issues : poser les registres sur la table, raconter une version apaisée,
  ou repartir sans le voir. Chacune écrit une entrée « Ce que je choisis de
  raconter » dans les événements du journal.
- Deux fonds peints (le seuil et la cuisine), un portrait d'Émile âgé recadré
  depuis la cuisine, deux illustrations de lettres et une boucle `hearth`
  (`maison-emile.mp3`, seed 331).
- Le portrait d'Émile âgé et une variante de sa fiche de personnage après la
  rencontre. La paternité d'Étienne reste une hypothèse.
- 8 tests Vitest et 5 E2E dédiés, dont le seuil sans acte, les trois issues, le
  journal, le rechargement et 320 px.

### Preuves

- 135 tests Vitest, typecheck, validation et rapport de contenu, build.
- 38 E2E Playwright locaux, dont les cinq de la maison.
- Tesseract français ne relève aucun mot lisible sur les cinq images ; le seuil
  renvoie seulement des marques de ponctuation sur un détail de pierre.

### Limites

- Aucun iPhone ou Android réel. La vérification tactile reste automatisée.
- Émile est interprété par une image générée, pas par un acteur ni une voix.
- La lettre d'Émile reste dans la cuisine : un joueur qui n'a pas l'acte de
  naissance ne peut pas la lire avant d'avoir trouvé l'acte.

### Correctif 2.10.1

Le test 320 px a montré que la scène suivante conservait le défilement de la
précédente : après un choix en bas de page, le seuil s'ouvrait à 344 px du haut.
`SceneView` remonte désormais son conteneur à zéro à chaque changement de zone.
Le test vérifie le seuil et la cuisine dès l'entrée, avant le clic sur le texte
qui sert à passer la machine à écrire.

### Correctif 2.10.2

Les crédits de l'écran titre et du menu pause nomment désormais les voix générées
par IA avec les graphismes et la narration, comme la fiche publique. Aucun
changement de gameplay, de média ni de sauvegarde. 135 tests Vitest, 38 E2E,
déploiement 2748, hash `8a95619834e31c49`.

## Vague 2.11.0 : les cartes corrigées

Statut : fait, production 2754 vérifiée.

### Livré

- Trois fragments de cartes corrigées, chacun avec une fiche d'indice et une
  illustration : le calque du portulan aux archives maritimes, les corrections
  attribuées à Étienne à l'observatoire de nuit, celles attribuées à Marie au
  phare.
- Panneau Calques sur la carte : trois couches vectorielles superposables
  (tracé d'origine, corrections d'Étienne, corrections de Marie), activables
  séparément à la souris, au doigt et au clavier. Le panneau se ferme avec Échap
  et rend le focus au bouton.
- Animation de tracé désactivée sous `prefers-reduced-motion`.
- Route alternative vers la chapelle basse depuis la chapelle des Mémoires,
  révélée par le calque de Marie. Elle exige une première fin et laisse la route
  historique de la chambre des cartes intacte.
- Objectif post-jeu « Les cartes corrigées », avec les trois fragments comme
  signaux réels.
- Champ `hideUntilFlags` sur les choix : une route de post-jeu peut rester
  invisible tant que son fragment manque, sans modifier la porte d'Émile qui
  reste visible et désactivée sans acte de naissance.
- Trois illustrations WebP 1024 x 1024 générées avec Agnes Image 2.1 Flash,
  converties en WebP 86 et contrôlées par Tesseract.

### Preuves

- 155 tests Vitest, dont 8 tests dédiés aux cartes corrigées.
- 45 E2E Playwright locaux, dont 5 dédiés : collecte et journal, trois calques
  au clavier, mouvement réduit, route alternative, route masquée avant la
  première fin, panneau en 320 px.
- Typecheck, validation de contenu, rapport de contenu, build et `ci:verify`
  verts.
- Tesseract français ne relève aucun mot sur les trois nouvelles images.
- Aucun nouveau marqueur de carte, aucun nouvel objet, schéma 6 inchangé.

### Limites

- Aucun iPhone ou Android réel. Le panneau est vérifié en 320 px et au clavier,
  pas sur un appareil physique.
- Les calques ne sont pas persistés : ils reviennent tous activés à la
  réouverture de la carte. C'est volontaire pour ne pas ajouter de champ de
  sauvegarde.
- Le tracé vectoriel suit les pourcentages des marqueurs, pas la projection
  exacte de l'image : il reste aligné sur les marqueurs, pas sur le dessin de la
  côte.
- La route alternative ne contourne pas l'horloge ni le livre de bord : elle
  change seulement l'accès à la chapelle basse.

### Décisions

- Les fragments sont des indices et des drapeaux, pas des objets : la carte les
  collecte par `cluesFound` et l'inventaire reste à neuf objets.
- Le calque de Marie est le seul à ouvrir une route ; les deux autres calques
  sont documentaires.
- La descente reste réservée au post-jeu pour ne pas court-circuiter la cale de
  1782 avant la première fin.

## Vague 6 : confort et accessibilité

Statut : fait, production 2759 vérifiée.

### Livré

- Deux emplacements de sauvegarde locale, avec nom, date et durée. L'ancienne
  clé reste l'emplacement 1 ; l'emplacement 2 a sa propre clé, sa méta et son
  secours. L'écran titre liste les deux parties et le menu pause indique
  l'emplacement actif.
- Mode texte seul persisté hors sauvegarde : particules masquées, machine à
  écrire coupée, écran titre affiché immédiatement. Réglable depuis l'écran
  titre et le menu pause.
- Contrastes de la carte, de la scène, du journal, des fiches d'indice, des
  hypothèses, des objectifs et du carnet sonore. Une couleur `primary-readable`
  remplace les faibles opacités sur les textes dorés de petite taille.
- Navigation clavier vérifiée sur les calques, les marqueurs et le carnet
  sonore, avec retour du focus et fermeture par Échap.
- Tests de 320 à 1920 px, écran titre à deux emplacements en 320 px et zoom
  200 % sans débordement horizontal.

### Preuves

- 165 tests Vitest, 18 fichiers.
- 51 E2E Playwright, dont le mode texte seul, le clavier, les deux emplacements,
  le zoom 200 % et un audit axe-core onglet par onglet.
- Lighthouse local sur le build final : accessibilité 1,00 sur le titre, la
  carte et la scène ; bonnes pratiques 1,00 ; CLS 0,000 à 0,001.
- `pnpm typecheck`, `pnpm content:validate`, `pnpm ci:verify` et `pnpm build`.
- Production 2759, build `860b1a7`, hash `654b531e0fed0804`, 51 E2E de
  production. Lighthouse production sur le titre : performance 0,97,
  accessibilité 1,00, bonnes pratiques 1,00, SEO 1,00.

### Limites

- Aucun appareil réel. Le zoom 200 % est simulé par le zoom CSS dans Chromium.
- Les performances locales ne sont pas comparables à la production ; la mesure
de production du titre est reportée, la carte et la scène restent mesurées en
local sur la route de semis.

## Vague 2.13.0 : le registre des absents

Statut : fait, production 2761 vérifiée.

### Livré

- Quatre scènes administratives après l'épilogue, sans nouveau marqueur :
  greffe maritime, salle des douanes, quai des lettres, maison de la
  capitainerie.
- Huit indices documentaires et une greffière, Jeanne Vasseur, dont le
  témoignage partiel reconnaît la signature de la radiation de 1986.
- Trois gestes finaux : publier, archiver ou remettre la radiation à Émile.
- Objectif post-jeu « Le registre des absents », deux illustrations d'indice,
  deux vues de lieu et deux boucles AudioGen.

### Preuves

- 175 tests Vitest, 55 E2E Playwright, typecheck, validation de contenu et build.
- Audit axe-core des quatre nouvelles scènes.
- Tesseract : aucun mot lisible sur les quatre images.
- Boucles seeds 1986 et 1987, 28 secondes, -18 à -18,5 LUFS.
- Production 2761, build `05c204a`, hash `122f903445ce9acb`, 55 E2E de
  production.

### Limites

- Aucun appareil réel.
- Le sort d'Étienne reste ouvert.
- Les deux boucles n'ont pas été écoutées sur appareil réel.

## Vague 2.14.0 : la maison des marées

Statut : fait, production 2762 vérifiée.

### Livré

- Atelier de cartographie et jardin des marées, deux scènes intérieures
  accessibles depuis la maison d'Émile après la lettre de 1987.
- Quatre indices et une règle de laiton devenue dixième objet de l'inventaire.
- Deux lettres : la demande du musée local et la réponse non envoyée d'Émile.
- Trois transmissions sauvegardées : publier, musée local, famille.
- Objectif post-jeu « La maison des marées », deux vues de lieu, une
  illustration d'indice et une boucle AudioGen.

### Preuves

- 184 tests Vitest, 58 E2E Playwright, typecheck, validation de contenu et build.
- Audit axe-core de l'atelier et du jardin.
- Tesseract : aucun mot lisible sur les quatre images.
- Boucle seed 1962, 28 secondes, -18,7 LUFS.
- Production 2762, build `ca97c89`, hash `2230eca1aab38e2c`, 58 E2E de production.

### Limites

- Aucun appareil réel.
- La boucle n'a pas été écoutée sur appareil réel.
- La règle attribuée à Marie reste une mémoire familiale, pas une preuve.


## Vague 2.15.0 : le procès des cartes

Statut : fait, production 2763.

### Livré

- Quatre scènes après la décision sur la radiation : archives publiques,
  bureau de la conservatrice, salle d'audience, cour de la capitainerie, sans
  nouveau marqueur de carte.
- Six indices documentaires et Hélène Vautier, conservatrice dont l'argument
  sur la conservation ne fait pas une ennemie morale.
- Deux énigmes testables hors rendu : ordre des dates du carton B-14 et ordre
  des cachets du transfert.
- Trois verdicts exclusifs par un identifiant de choix partagé, et la cinquième
  fin « Le Dernier Veilleur ».
- Objectif post-jeu « Le procès des cartes », deux illustrations d'indice, une
  vue de lieu et deux boucles AudioGen.

### Preuves

- 193 tests Vitest, 61 E2E Playwright, typecheck, validation de contenu et build.
- Trois images Agnes Image 2.1 Flash converties en WebP 86; Tesseract en
  français ne relève aucun mot lisible.
- Boucles seeds 2151 et 2152, 30 secondes, -18,3 et -17,8 LUFS.
- Les quatre fins d'origine restent enregistrées; la cinquième s'ajoute.

### Limites

- Aucun appareil réel.
- Les deux boucles n'ont pas été écoutées sur appareil réel.
- Le sort d'Étienne et la paternité d'Émile ne sont pas tranchés.

## Vague 2.16.0 : la dernière marée

Statut : contenu et tests verts, déploiement en cours.

### Livré

- Trois scènes hors carte après une première fin : plage au petit matin,
  chapelle des Mémoires à sec, quai de la dernière marée. Entrée depuis la plage.
- Trois objets qui composent la page finale : page de la dernière marée, plume
  de laiton, sceau des veilleurs.
- Un dernier choix exclusif par identifiant partagé : rester et tenir la veille,
  partir avec la page, laisser la page au quai et revenir.
- Une variante d'épilogue pour chacune des cinq fins, à l'écran de fin et sur la
  page finale du journal, imprimable ou exportable en texte local.
- Objectif post-jeu « La dernière marée », trois illustrations de scène, trois
  icônes d'objet et deux boucles AudioGen.

### Preuves

- 203 tests Vitest, 64 E2E Playwright, typecheck, validation de contenu et build.
- Trois fonds Agnes Image 2.1 Flash convertis en WebP 86; Tesseract en français
  ne relève aucun mot lisible sur les six images.
- Boucles seeds 2161 et 2162, 30 secondes, -18,2 LUFS après normalisation.
- Les cinq fins restent enregistrées; la page finale ne modifie aucune fin.
- Correction : un choix partageant un identifiant applique l'objet cliqué, pas le
  premier de la liste.
