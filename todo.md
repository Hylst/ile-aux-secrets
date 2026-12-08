# Suivi du projet : L’Île aux Secrets

État révisé le 8 décembre 2026 (version 2.11.0). Ce document remplace les anciennes listes de souhaits génériques, qui ne correspondaient plus à l'implémentation. Pour le détail des capacités, voir [`FEATURES.md`](./FEATURES.md) ; pour les règles de contribution, voir [`AGENTS.md`](./AGENTS.md).

## Terminé et vérifié
- [x] 2.11.0, cartes corrigées : trois fragments avec fiche et source, panneau Calques superposables, animation respectant `prefers-reduced-motion`, route alternative vers la chapelle basse après une première fin, objectif post-jeu « Les cartes corrigées », trois illustrations Agnes Image 2.1 Flash sans texte. Aucun nouveau marqueur, schéma 6 inchangé. 155 tests Vitest, 45 E2E.

- [x] Restauration défensive : alias legacy, filtrage des références inconnues, reprise sûre de vue, cohérence des fins et bouton Continuer fondé sur la progression réelle ; tests reducer/sélecteur. Le preview confirme les libellés Commencer/Continuer et la reprise sur carte.
- [x] Progression narrative par chapitres, choix, flags, indices, journal et conséquences.
- [x] Scènes secondaires et embranchements, puzzle de séquence, climax, fins calculées et post-jeu.
- [x] Sauvegarde locale versionnée, migration défensive et contrôles d’invariants.
- [x] Interface responsive et interactions clavier/tactile avec annonces accessibles et mouvement réduit.
- [x] Journal enrichi : profils de personnages, lore d’objets, indices structurés et liens internes; descriptions de revisite conditionnelles dans les 25 scènes, détails sensoriels facultatifs, avec priorité aux conditions les plus spécifiques.
- [x] Dialogues de scène en portail accessible avec focus initial, restitution au déclencheur et fermeture clavier; onglets du journal visibles sur petit écran et choix accessibles après défilement vertical.
- [x] Audio local : 31 boucles, dont une par zone, un thème de titre, un thème de voyage, un climax, la cale de 1782, le carré du capitaine, la chambre des cartes, la chapelle basse, la maison d’Émile et quatre fins, et 10 effets sonores MP3 personnalisés ; aucun son n’est synthétisé dans l’application.
- [x] 2.3.0 : objectifs de chapitre évalués sur des signaux réels, notes d'indice et objets auto-collectés dans le journal, portraits d'Étienne, Marie et Anselmo, énigme des quatre lanternes à la Crique, sentier de gauche vers la clairière, marqueurs de carte de 48 px sans chevauchement et épilogue qui reprend le choix de la chapelle.
- [x] 2.3.0 : QA locale en 1440 x 900, 1920 x 1080, 1024 x 768, 390 x 844 et 320 x 568 ; énigme des lanternes résolue, archives déverrouillées, journal des objets et portraits vérifiés, aucun chevauchement de marqueurs, aucune erreur console, aucun débordement horizontal.
- [x] 2.4.0 : pelle, lanterne et corde trouvées par un point d’intérêt, énigmes des lanternes et des pierres avec boutons mélangés, fresque à quatre signes, fin secrète conditionnée aux deux puzzles, page d’état civil d’Émile, quatre portraits carrés, sept illustrations d’indice et des fonds de scène réutilisés.
- [x] 2.4.0 : compteurs de zones corrigés (l’épave intérieure ne compte plus dans les dix-huit marqueurs), retour visible sur une zone verrouillée sans objet, objets manquants affichés sur les choix de destination.
- [x] 2.4.0 : QA locale en 320 x 568, 390 x 844, 1024 x 768, 1440 x 900 et 1920 x 1080 ; bannière et boutons de l’énigme à 48 px, onze images d’indice chargées, quatre portraits carrés, zéro débordement, zéro erreur console ; fins trésor et Explorateur accompli vérifiées avec et sans puzzles ; `check-touch` local 13/13.
- [x] 2.5.0 : foulard du sanctuaire séparé de la photographie, fiche de Marie adaptée à l’acte de naissance, sept fiches d’indice enrichies, liens d’indice complétés et rappel des deux énigmes dans les pistes facultatives.
- [x] 2.5.0 : compteur du menu pause borné à dix-huit zones, reprise directe depuis l’écran titre, confirmation de Nouvelle partie accessible, justification de la fin sans trésor corrigée et carillon de victoire unique.
- [x] 2.5.0 : trois illustrations d’indice sur mesure et trois musiques de fin, soit vingt-trois boucles locales. E2E : parcours complet vers l’Explorateur accompli (23 contrôles), 34 contrôles ciblés, 48 hotspots, 19 pistes de zone, 320, 390 et 1440 px sans débordement ni erreur.
- [x] 2.6.0 : porte du sommet avec preuves nommées, calcul d'acte corrigé, carte initiale limitée à la plage et à la forêt, noms des lieux secrets masqués avant visite, lien de la bouteille vers `message_bouteille_lu`, journal protégé derrière un dialogue, focus du menu pause stabilisé et date du télescope clarifiée.
- [x] 2.6.0 : trois illustrations d'indice supplémentaires (bouteille, lanterne, Anselmo), trois sons (thème de titre, climax du sommet, indice), volume par piste et thème de la carte. E2E : parcours complet, fin secrète avec climax, porte incomplète, sauvegarde/reprise, restauration de secours, énigmes et fin en 320.
- [x] 2.6.0 : plan d'enrichissement et fichier de suivi dans [`docs/plan-enrichissement.md`](./docs/plan-enrichissement.md), avec lots, dépendances, critères d'acceptation et backlog.
- [x] 2.7.0, lot 2 : onglet Hypothèses avec quatre questions et deux lectures par question, deux ou trois indices découverts à relier, verdicts prudents, note de journal, effets d'épilogue, filtre À relire et recherche par nom, lieu ou mot-clé. Le menu pause affiche les preuves reliées.
- [x] 2.7.0, sauvegarde : schéma 6, migration 5 vers 6 et nettoyage des liens inconnus, non découverts ou sans appui.
- [x] 2.7.0, contrôles : 101 tests Vitest, typecheck, validation et rapport de contenu, build. E2E local et production 320, 390, 1024, 1440 et 1920 px : relier, délier, recharger, rechercher, filtrer, compteur pause, contradiction visible, zéro erreur console.
- [x] 2.8.0, lot 1 : cale de 1782 sous l'épave après la première fin, trois pages du livre de bord, compas des marées, chambre des cartes, chapelle basse avec horloge et deux serments, et fin supplémentaire « La Passeuse » enregistrée dans l'historique sans effacer les trois fins existantes.
- [x] 2.8.0, médias : livre de bord, horloge des marées et chapelle basse en WebP locaux, trois boucles (cale, chapelle basse, épilogue de La Passeuse). Aucun texte lisible ajouté.
- [x] 2.8.0, contrôles : 110 tests Vitest, typecheck, validation et rapport de contenu, build. E2E local 320, 390, 1024, 1440 et 1920 px : route masquée avant la fin, parcours complet, rechargement, historique 2/4, zéro débordement, zéro erreur console.
- [x] 2.8.1, fiabilité : suite Playwright dans `e2e/`, CI GitHub, dix tests dont parcours complet, quatre fins, deux énigmes et cinq viewports ; matrice de sauvegarde des schémas 1 à 6 et fin en cours ; `check-touch` étendu à la cale, au compas, à l'horloge et aux serments ; `check-a11y` démarre le jeu et audite onboarding, carte, carnet et scène.
- [x] 2.8.1, contrôles : 118 tests Vitest, typecheck, `ci:verify` et build. E2E 10/10, `check-touch` 13/13, `check-a11y` 0 commande sans nom sur quatre états, Lighthouse titre 1,00, carte 0,91 et scène 0,94 en performance.
- [x] 2.8.1, limites documentées : accessibilité Lighthouse à 0,91 sur la carte et 0,96 sur la scène ; contrastes, cibles d'indice de 20 px et libellé d'inventaire inscrits pour la vague 6 ; aucun appareil réel testé, protocole dans `docs/qa-appareils.md`.
- [x] 2.8.2, corrections : catalogue audio unique et trois musiques du lot 1 réellement chargées ; Échap et focus du panneau audio, de l'inventaire et de l'aide ; navigation du journal aux flèches ; focus du dialogue Nouvelle partie ; texte narratif achevé sans rôle de bouton ; revisite nommée ; indice à 28 px ; libellé d'inventaire complet.
- [x] 2.8.2, médias : trois fonds de scène pour la cale, le carré et la chambre des cartes ; quatre illustrations d'indice ; trois boucles AudioGen normalisées à -18 LUFS, prompts et seeds documentés.
- [x] 2.8.2, contrôles : 124 tests Vitest, 27 E2E Playwright en local et en production, Tesseract sans texte sur les sept images, `ci:verify` et build verts. Production 2731, hash `9165b51a88d5b5f9`, `check-touch` 13/13, `check-a11y` 4 états, `check-prod` 342 contrôles et 88 pages, `platform-smoke` 92 applications. La transcription des boucles AudioGen reste à confirmer à l'écoute.
- [x] 2.8.3, noms accessibles : le texte narratif en cours d'écriture ne masque plus son récit par un `aria-label` ; le bouton d'inventaire reprend son libellé, son compteur et son pourcentage visibles. Lighthouse local : accessibilité 0,96 sur la carte et la scène, seul le contraste reste à corriger en vague 6.
- [x] 2.10.3, canon et crédits : bible du jeu et matrices, objectifs post-jeu corrigés (la première fin ne coche plus la maison d'Émile ni les trois issues), trois indices de la maison dans les hypothèses, cinquième question « Que faut-il raconter à Émile ? », prénom du narrateur dans la maison, chez Anselmo, dans le journal et dans l'épilogue, hook de la maison derrière la taverne avant la première fin, crédit exact « Graphismes, voix et narration générés par IA, orchestrés / guidés par Geoffroy alias Hylst. ». Aucun nouveau média, schéma 6. 147 tests Vitest, 40 E2E.
- [x] 2.10.2, crédits des voix générées par IA : l'écran titre et le menu pause nomment les voix avec les graphismes et la narration, comme la fiche publique. Aucun changement de gameplay, de média ni de sauvegarde. 135 tests Vitest, 38 E2E et build verts, déploiement 2748, hash `8a95619834e31c49`.
- [x] 2.10.1, défilement des scènes : le conteneur de scène remonte à zéro à chaque changement de zone, pour que la maison d'Émile ne s'ouvre plus au milieu de son contenu en 320 px. Le test 320 px vérifie le seuil et la cuisine dès l'entrée. 135 tests Vitest, 38 E2E.
- [x] 2.10.0, étape B : maison d'Émile après une première fin, seuil et cuisine, deux lettres croisées de 1963 et 1987, portrait d'Émile âgé, boucle intimiste, trois issues consignées dans les événements du journal. Émile reste invisible sans l'acte de naissance; l'historique des fins n'est pas modifié. 135 tests Vitest, 38 E2E.
- [x] 2.9.1, bandeau du carnet sonore : titre et sous-titre sous la vignette, vignette masquée en dessous de 640 px, captures 1440 et 320 px vérifiées. 127 tests Vitest, 33 E2E, déploiement 2740, hash `cd089993969b8868`.
- [x] 2.9.0, voix et carnet sonore : trois MP3 Piper locaux (Étienne radio, gardien de la lagune, Marie sous la cloche), transcriptions permanentes, lecteur avec pause, reprise, volume du jeu et arrêt à la fermeture, onglet Voix du journal, deux effets d'amorce et vignette d'onde. Six E2E dédiés et garde-fou tactile étendu. La voix de Marie utilise `fr_FR-siwis-medium` et les deux voix masculines le locuteur 1 de `fr_FR-upmc-medium`, décision documentée dans `docs/voix-casting.md`.
- [x] Contrôle automatisé : `pnpm ci:verify` réussi après les dernières corrections (110 tests, types, lint, validation/rapport éditorial et assets).
- [x] Preview navigateur : à 562×392, panneau de détail consultable, puis interaction bouteille → retour carte → revisite de la plage vérifiée; le texte conditionnel apparaît et aucune erreur applicative n'est relevée en console.
- [x] Build de production : `pnpm build` réussi.
- [x] Preview navigateur : sauvegarde manipulée chargée sans blocage ; reprise sur la carte, alias canonique visible dans l’inventaire, sauvegarde nettoyée et réécrite.
- [x] Preview audio : MP3 locaux demandés après interaction, changement de piste à l’entrée en zone et commutateurs musique/effets testés.

## À faire / à confirmer

- [ ] Vérifier sur un appareil réel la lecture audio et les préférences du navigateur, non simulables dans le sandbox.
- [ ] Faire tester la compréhension des indices et des conséquences par une personne qui ne connaît pas le scénario.
- [ ] Confirmer le parcours avec un lecteur d’écran réel; le sandbox ne permet pas de valider l’expérience sur appareil.

## Vérifications exécutées

- [x] `pnpm ci:verify` : réussi après les dernières corrections (110 tests, types, lint, contenu et assets).
- [x] `pnpm build` : réussi avec Next.js 16 et manifeste de 62 assets WebP.
- [x] E2E 2.6.0 : parcours complet vers le trésor, fin secrète avec `montagne-climax.mp3`, porte incomplète sans fin, reprise après rechargement, restauration de secours, énigmes et fin en 320 px, aucune erreur console.

Limite connue : le preview confirme le chargement des pistes locales et les commutateurs ; l’audibilité et le comportement sur un appareil réel restent à confirmer manuellement.
