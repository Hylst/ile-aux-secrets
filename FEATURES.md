# Fonctionnalités

## Progression narrative

- Exploration de l’île découpée en chapitres, zones et scènes.
- Hotspots et choix conditionnés par les objets ou la progression.
- Flags, indices, confiance et historique des choix pour matérialiser les conséquences.
- Objectifs de chapitre et pistes de reprise pour guider le joueur sans bloquer l’exploration facultative.
- Plusieurs conclusions calculées à partir des preuves, des objets et des décisions ; résumé, archive et rejouabilité après la fin.

## Exploration et énigmes

- Carte interactive avec zones accessibles, zones verrouillées et indices progressifs.
- Scènes illustrées avec texte narratif, interactions, inventaire et journal.
- Journal organisé en lieux, objets, personnages, indices, événements, fins et objectifs; les profils s’ouvrent avec les premières traces découvertes et renvoient uniquement vers des indices déjà trouvés.
- Lore des objets, détails sensoriels consultables dans chacune des 19 scènes et textes de revisite conditionnels qui évoluent selon les preuves recueillies, sans alourdir les textes principaux.
- Puzzle de séquence à la Grotte des Murmures, jouable au clavier et au tactile, avec feedback non punitif et progression d’indices.
- Des lieux secondaires et des preuves optionnelles enrichissent les branches sans constituer des prérequis obligatoires aux chemins principaux.

## Sauvegarde et fonctionnement hors ligne

- Sauvegarde automatique dans le stockage local du navigateur, avec migration versionnée et copie de secours.
- Contrat interne d’enveloppe portable séparant versions/identifiants du contenu et état joueur, avec sérialisation canonique; aucun écran d’import/export ni stockage distant n’est activé.
- Schéma versionné, migrations compatibles et normalisation défensive des données chargées.
- Contenu, illustrations, musique et effets servis comme fichiers du projet ; aucun backend de jeu ou fetch distant n’est requis.

## Audio

- 11 boucles musicales d’ambiance et 7 effets sonores personnalisés au format MP3.
- Les fichiers sont rangés dans `public/audio/music/` et `public/audio/sfx/`.
- La lecture ne démarre qu’après une interaction utilisateur, pour respecter la politique d’autoplay des navigateurs.
- Commandes de volume, activation de la musique et activation des effets sonores.
- L’application lit des ressources audio pré-rendues : elle ne synthétise pas de son en temps réel.

## Accessibilité et présentation

- Parcours responsive desktop/mobile, actions clavier et tactiles.
- Dialogues et modales avec rôles/labels accessibles, gestion et restitution du focus, fermeture clavier et préconditions annoncées pour les choix indisponibles.
- Objectif et progression intégrés à la carte et aux scènes sans recouvrir les commandes de navigation.
- Annonces dynamiques pour les notifications et la progression.
- Respect de la préférence système `prefers-reduced-motion`.

## Contrôle qualité

- `pnpm ci:verify` regroupe les contrôles automatisés du projet.
- `pnpm content:validate` contrôle les contrats et références du contenu.
- `pnpm content:report` produit un rapport de couverture narrative.
- `pnpm assets:check` actualise le manifeste des assets visuels.
- `pnpm build` vérifie les assets puis compile l’application de production.
