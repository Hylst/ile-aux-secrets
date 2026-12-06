# Fonctionnalités

## Progression narrative

- Exploration de l’île découpée en chapitres, zones et scènes.
- Hotspots et choix conditionnés par les objets ou la progression.
- Flags, indices, confiance et historique des choix pour matérialiser les conséquences.
- Objectifs de chapitre évalués sur des signaux réels (scène, drapeau, indice ou objet) et pistes de reprise pour guider le joueur sans bloquer l’exploration facultative.
- Plusieurs conclusions calculées à partir des preuves, des objets et des décisions ; résumé, archive et rejouabilité après la fin.

## Exploration et énigmes

- Carte interactive avec zones accessibles, zones verrouillées et indices progressifs; dix-huit marqueurs de 48 px qui ne se chevauchent pas, l’épave intérieure restant une scène de la plage.
- Scènes illustrées avec texte narratif, interactions, inventaire et journal.
- Journal organisé en lieux, objets, personnages, indices, événements, fins et objectifs; les profils s’ouvrent avec les premières traces découvertes, affichent un portrait local quand il existe et renvoient uniquement vers des indices déjà trouvés.
- Notes d’indice pour les découvertes sans fiche complète, contexte des objets trouvés et portraits d’Étienne, Marie, Anselmo et Émile.
- Sept nouvelles illustrations d’indice locales dans le journal : photographie de famille, registre, constellation, silhouette, acte de naissance, lanternes et lettre. Trois illustrations supplémentaires en 2.5.0 montrent le foulard aux trois étoiles, la projection de la chapelle et la bougie du serment. Des fonds de scène réutilisés complètent les fiches du fragment de carte, de la fresque, de la révélation du sommet, du message radio, de la voix de la lagune, des trois cercles du jardin, du carnet de l’observatoire et de la cloche de la chapelle.
- Lore des objets, détails sensoriels consultables dans chacune des 19 scènes et textes de revisite conditionnels qui évoluent selon les preuves recueillies, sans alourdir les textes principaux.
- Pelle, lanterne et corde se trouvent par un point d’intérêt visible, avec un dialogue et un retour en cas de nouvelle visite. Le coffre, le puits et la grotte redeviennent de vraies étapes d’exploration.
- Puzzle de séquence à la Grotte des Murmures, proposé après l’observation de la fresque, avec quatre signes gravés, boutons mélangés, feedback non punitif et un drapeau distinct.
- Énigme des quatre lanternes à la Crique des Lanternes : le puzzle n’apparaît qu’après l’examen des marques de la jetée, les boutons sont mélangés, le retour n’est pas punitif et la récompense ouvre les archives maritimes.
- Une section « Pistes facultatives » du journal suit les deux puzzles, le registre des veilleurs et la trace d’Émile. Elle rappelle que les deux énigmes de la Grotte et de la Crique ouvrent une issue réservée aux explorateurs accomplis.
- Le foulard du sanctuaire possède son propre indice, `foulard_marie`; le choix de preuve au village ne dépend plus de la photographie. Une ancienne sauvegarde peut le reconsulter même si le point d’intérêt était déjà visité.
- La justification de la fin sans trésor distingue un départ avant les preuves d’un départ choisi après les avoir réunies.
- Les trois fins ont leur propre musique : trésor, Explorateur accompli et départ sans trésor.
- La fin secrète de l’Explorateur accompli demande les deux énigmes facultatives en plus des objets et des lieux ; la fin trésor reste accessible sans elles.
- Des lieux secondaires et des preuves optionnelles enrichissent les branches sans constituer des prérequis obligatoires aux chemins principaux.

## Sauvegarde et fonctionnement hors ligne

- Sauvegarde automatique dans le stockage local du navigateur, avec migration versionnée et copie de secours.
- Contrat interne d’enveloppe portable séparant versions/identifiants du contenu et état joueur, avec sérialisation canonique; aucun écran d’import/export ni stockage distant n’est activé.
- Schéma versionné, migrations compatibles et normalisation défensive des données chargées.
- Contenu, illustrations, musique et effets servis comme fichiers du projet ; aucun backend de jeu ou fetch distant n’est requis.

## Audio

- 23 boucles musicales d’ambiance, dont une par zone, une pour le titre et trois pour les fins, et 7 effets sonores personnalisés au format MP3.
- Les fichiers sont rangés dans `public/audio/music/` et `public/audio/sfx/`.
- La lecture ne démarre qu’après une interaction utilisateur, pour respecter la politique d’autoplay des navigateurs.
- Commandes de volume, activation de la musique et activation des effets sonores.
- L’application lit des ressources audio pré-rendues : elle ne synthétise pas de son en temps réel.

## Accessibilité et présentation

- Parcours responsive desktop/mobile, actions clavier et tactiles.
- Dialogues et modales avec rôles/labels accessibles, gestion et restitution du focus, fermeture clavier et préconditions annoncées pour les choix indisponibles.
- La confirmation de Nouvelle partie est un dialogue nommé, avec focus initial sur Annuler, fermeture par Échap et retour du focus.
- Le menu pause compte les dix-huit marqueurs de carte, sans l’épave intérieure. Continuer depuis l’écran titre reprend la scène en cours quand elle reste accessible.
- Objectif et progression intégrés à la carte et aux scènes sans recouvrir les commandes de navigation.
- Annonces dynamiques pour les notifications et la progression.
- Respect de la préférence système `prefers-reduced-motion`.

## Contrôle qualité

- `pnpm ci:verify` regroupe les contrôles automatisés du projet.
- `pnpm content:validate` contrôle les contrats et références du contenu.
- `pnpm content:report` produit un rapport de couverture narrative.
- `pnpm assets:check` actualise le manifeste des assets visuels.
- `pnpm build` vérifie les assets puis compile l’application de production.
