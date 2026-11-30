# Suivi du projet — L’Île aux Secrets

État révisé le 27 novembre 2026. Ce document remplace les anciennes listes de souhaits génériques, qui ne correspondaient plus à l’implémentation. Pour le détail des capacités, voir [`FEATURES.md`](./FEATURES.md) ; pour les règles de contribution, voir [`AGENTS.md`](./AGENTS.md).

## Terminé et vérifié

- [x] Restauration défensive : alias legacy, filtrage des références inconnues, reprise sûre de vue, cohérence des fins et bouton Continuer fondé sur la progression réelle ; tests reducer/sélecteur. Le preview confirme les libellés Commencer/Continuer et la reprise sur carte.
- [x] Progression narrative par chapitres, choix, flags, indices, journal et conséquences.
- [x] Scènes secondaires et embranchements, puzzle de séquence, climax, fins calculées et post-jeu.
- [x] Sauvegarde locale versionnée, migration défensive et contrôles d’invariants.
- [x] Interface responsive et interactions clavier/tactile avec annonces accessibles et mouvement réduit.
- [x] Journal enrichi : profils de personnages, lore d’objets, indices structurés et liens internes; descriptions de revisite conditionnelles dans les 19 scènes, détails sensoriels facultatifs, avec priorité aux conditions les plus spécifiques.
- [x] Dialogues de scène en portail accessible avec focus initial, restitution au déclencheur et fermeture clavier; onglets du journal visibles sur petit écran et choix accessibles après défilement vertical.
- [x] Audio local : 11 ambiances et 7 effets sonores MP3 personnalisés ; aucun son n’est synthétisé dans l’application.
- [x] Contrôle automatisé : `pnpm ci:verify` réussi après les dernières corrections et les descriptions contextuelles (49 tests, types, lint, validation/rapport éditorial et assets).
- [x] Preview navigateur : à 562×392, panneau de détail consultable, puis interaction bouteille → retour carte → revisite de la plage vérifiée; le texte conditionnel apparaît et aucune erreur applicative n'est relevée en console.
- [x] Build de production : `pnpm build` réussi.
- [x] Preview navigateur : sauvegarde manipulée chargée sans blocage ; reprise sur la carte, alias canonique visible dans l’inventaire, sauvegarde nettoyée et réécrite.
- [x] Preview audio : MP3 locaux demandés après interaction, changement de piste à l’entrée en zone et commutateurs musique/effets testés.

## À faire / à confirmer

- [ ] Vérifier sur un appareil réel la lecture audio et les préférences du navigateur, non simulables dans le sandbox.
- [ ] Faire tester la compréhension des indices et des conséquences par une personne qui ne connaît pas le scénario.
- [ ] Confirmer le parcours avec un lecteur d’écran réel; le sandbox ne permet pas de valider l’expérience sur appareil.

## Vérifications exécutées

- [x] `pnpm ci:verify` : réussi après les dernières corrections (tests, types, lint, contenu et assets).
- [x] `pnpm build` : réussi avec Next.js 16 et manifeste de 42 assets WebP.

Limite connue : le preview confirme le chargement des pistes locales et les commutateurs ; l’audibilité et le comportement sur un appareil réel restent à confirmer manuellement.
