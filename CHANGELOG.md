# Changelog

Toutes les modifications notables du projet sont consignées ici.

## [2.3.0] - 2026-12-06

### Corrigé
- Objectifs de chapitre : chaque étape est évaluée sur un signal réel (scène, drapeau, indice ou objet) au lieu d'une correspondance de texte fragile. Atteindre la clairière, parler à Anselmo, lire le disque des marées et les trois étapes de l'épilogue se cochent désormais au bon moment.
- Journal : les notes d'indice sans fiche complète sont visibles, les indices stockés dans `cluesFound` sont reconnus et les objets ramassés automatiquement (pelle, lanterne, corde) ajoutent leur contexte au journal.
- Forêt Maudite : le choix « Retourner dans la forêt » qui rechargeait la même scène devient « Prendre le sentier de gauche vers la clairière ».
- Carte : les marqueurs passent à une cible fixe de 48 px et les paires Cabane/Archives, Observatoire/Observatoire de Nuit et Ancres/Crique sont espacées. Le clic sur la Cabane ne tombe plus sur les Archives.
- Textes d'aide alignés sur les mécaniques : le disque des marées ne promet plus une entrée secondaire, la lagune ne demande plus un pacte préalable et la radio renvoie au journal plutôt qu'à une date obligatoire.
- Fin : le choix de la chapelle (protéger le pacte ou préparer sa transmission) est repris dans l'épilogue et dans la justification de la fin.

### Ajouté
- Énigme des quatre lanternes à la Crique des Lanternes : ordre des marées, retour non punitif, récompense `ordre_lanternes` et ouverture des archives. Le simple examen des marques ne résout plus l'énigme.
- Le puzzle des pierres de la Grotte ne s'affiche qu'après l'observation de la fresque et pose un drapeau distinct, `sequence_pierres`.
- Quatre fiches d'indice enrichies : le fragment de la carte, la spirale du phare, la séquence des pierres et la silhouette de la crique.
- Portraits locaux dans le journal : Étienne, Marie (nouvelle illustration) et Anselmo.
- `check-touch` vérifie aussi que les dix-huit marqueurs de la carte ne se chevauchent pas et font au moins 44 px.

### Vérification
- 73 tests Vitest, typecheck, validation et rapport de contenu, build de production.
- QA locale 1440 x 900 : énigme des lanternes résolue, choix des archives déverrouillé, journal des objets auto-collectés, trois portraits chargés, aucun chevauchement de marqueurs, aucune erreur console.
- QA locale 1920 x 1080, 1024 x 768, 390 x 844 et 320 x 568 : aucun débordement horizontal.
- Version 2.3.0.

## [2.2.0] - 2026-12-06

### Modifié
- Scène desktop en deux colonnes : illustration à gauche, récit et choix à droite. Le cadre garde le ratio natif des illustrations carrées et passe en 6/5 pour les illustrations larges.
- Points d'intérêt en médaillons de 48 px avec icône, halo, états exploré et objet requis, libellés au survol et au focus. Les ancrages sont reprojetés depuis l'ancien cadre et couverts par des tests de géométrie.
- Barre de scène sticky avec Carte, Journal, Audio et Pause. Le menu pause devient accessible au doigt et depuis la carte.
- Inventaire en dock centré avec aperçu des objets, fiche d'objet et grille de 52 px. Le dock est masqué sur la carte pour laisser le pied de page respirer.
- Choix en cartes avec icône, objet utilisé, verrou et raison. Le détail facultatif passe sous l'illustration sur desktop.
- Carte : marqueurs compacts de 44 px, taches de brume réduites, titre et objectif agrandis.
- Version 2.2.0.

### Vérification
- 58 tests Vitest, typecheck, build et `ci:verify`.
- `check-touch` étendu au desktop 1440 x 900 : deux colonnes, quatre médaillons dans l'image, choix et détail au-dessus de l'inventaire, bouton pause.

## [Non publié] - 2026-11-27

### Corrigé
- Next.js/Turbopack utilise l’éviction complète du cache mémoire en développement afin d’éviter l’épuisement du heap et les chunks manquants après l’arrêt du serveur.
- Les sauvegardes legacy remappent les anciens IDs d’objets connus et écartent les références inconnues (objets, indices, hotspots, zones, flags et fins) avant restauration.
- Les vues transitoires ou scènes devenues inaccessibles reprennent sur la carte ; l’état de fin et son historique sont réconciliés avant le chargement.
- La restauration depuis la copie de secours conserve les mêmes règles de migration que la sauvegarde principale.
- Le titre distingue maintenant une progression réelle d’une sauvegarde initiale automatique ; les actions restent bloquées pendant l’hydratation.
- Les dialogues de scène s’affichent désormais dans un portail réellement initialisé, avec focus initial, fermeture par Échap et restitution du focus au hotspot déclencheur.
- Les onglets et statistiques du journal ne se compriment plus lorsque le contenu est long ou la fenêtre basse ; les statistiques se replient proprement sur mobile.

### Ajouté
- Détails sensoriels consultables et descriptions de revisite conditionnelles pour chacune des 19 scènes; les états correspondant au plus grand nombre de preuves priment sur les textes de revisite plus généraux.
- Contrat de contenu éditorial versionné (`GAME_CONTENT_SCHEMA_VERSION`), distinct de la version du jeu et du schéma des sauvegardes locales.
- Contrat de métadonnées de scène V2 (intention, point de vue, temps, tension, contexte et évolution) avec prise en charge explicite des métadonnées historiques V1.
- Contrat `SaveRepository` et adaptateur `localStorage` injectables; sauvegarde principale, copie de secours et récupération conservent leur comportement, sans backend ni nouvelle persistance réseau.
- Enveloppe portable versionnée séparant manifeste de contenu et état joueur, avec identifiants stables, alias legacy centralisés et sérialisation canonique; le format de sauvegarde locale reste inchangé.
- Validations éditoriales actionnables pour textes trop longs, copies de scène identiques, hotspots sans nom, sorties absentes et métadonnées de révélation incohérentes.
- Profils de personnages révélés progressivement, fiches d’indices séparant observation/interprétation/conclusion, lore d’objets et liens de relecture vers les indices déjà découverts.
- 11 boucles d’ambiance et 7 effets sonores personnalisés, pré-rendus en MP3 et servis depuis `public/audio/`.
- Un script local `pnpm audio:generate` pour régénérer les ressources audio.
- Documentation actualisée : fonctionnalités, structure du dépôt et consignes destinées aux agents contributeurs.

### Modifié
- L’ouverture et les scènes du naufrage, de la forêt, de la clairière, de la grotte, du village, des traces de Marie/Émile et du sommet distinguent désormais faits observés, témoignages et hypothèses; les 19 scènes utilisent le schéma de métadonnées V2.
- Les entrées de première visite dans les lieux décrivent les traces visibles sans annoncer les conclusions des interactions ni affirmer le sort actuel d’Étienne ou de Marie.
- Les trois fins distinguent désormais les choix du joueur sans présenter comme établis les éléments encore incertains sur Étienne et l’histoire de l’île.
- Les indices chronologiques distinguent la date de 1961, la disparition des registres en 1986 et les témoignages non vérifiés; les lettres s’adressent désormais au petit-enfant.
- Le service audio lit désormais des fichiers MP3 locaux au lieu de synthétiser les sons dans le navigateur.
- Les descriptions optionnelles suivent une grammaire observation sensorielle → détail actionnable; quelques revisites évoluent selon des preuves, avec fallback stable.
- L’objectif et la progression restent visibles dans la carte et les scènes sans recouvrir les commandes; les dialogues sont accessibles au clavier et le journal reste navigable à petite largeur.
- La documentation reflète le jeu narratif actuel : scènes et ramifications, puzzle de séquence, journal, sauvegarde locale, fins et post-jeu.

### Vérification
- `pnpm ci:verify` : réussi après les dernières corrections narratives (49 tests, typecheck, lint, validation et rapport de contenu, contrôle des assets).
- `pnpm build` : réussi avec Next.js 16.4.6.
- Preview navigateur : dialogues testés à 690×392, focus clavier et Échap restituant le focus au hotspot; le défilement vertical révèle les choix sans recouvrement par l’inventaire. Journal vérifié à 320×640 et scène à 390×844, sans débordement horizontal. Compréhension humaine et lecteur d’écran sur appareil réel restent à confirmer.
- Preview navigateur : le témoignage de la taverne s’affiche comme une inscription non vérifiée; le parcours complet jusqu’aux indices de la forêt et de la radio n’a pas été rejoué.
- Preview navigateur : sauvegarde altérée restaurée sur la carte ; alias `compas` affiché comme « Boussole de navigation », références inconnues écartées et sauvegarde normalisée réécrite. Un état initial affiche « Commencer » malgré l’autosauvegarde vide ; une progression réelle affiche « Continuer » et reprend sur la carte.
- Preview audio : interaction utilisateur, MP3 locaux chargés après le geste, transition vers la piste de plage et bascule musique/effets vérifiées.
- La lecture audio sur appareil réel reste à vérifier manuellement.

## [1.0.0] - 2026-04-17

### Ajouté
- Écran titre avec Continuer et Nouvelle partie.
- Carte interactive, scènes narratives et hotspots.
- Inventaire, progression sauvegardée localement et fins multiples.
- Contrôles audio et transitions entre les vues.
- Thème pirate et premières ressources graphiques.
