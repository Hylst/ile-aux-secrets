# Finitions 2.8.2

Date : 08/12/2026
Statut : déployé en production 2731, vérifié.

## Objet

Deuxième passe E2E pessimiste après la 2.8.1. L'objectif n'était pas d'ajouter
un lot narratif, mais de trouver les incohérences restantes, de corriger les
interactions clavier et les retours d'interface, puis de donner à l'épave de
1782 des médias propres.

## Défauts réels trouvés et corrigés

1. **Trois musiques du lot 1 n'étaient jamais chargées.** `audio-service.ts`
   gardait une table locale de 25 pistes, sans `ambiance_epave_1782`,
   `ambiance_chapelle_basse` ni `ambiance_epilogue_passeuse`. Le service lit
   désormais `gameMap.audio_tracks` via `findAudioTrack`, et un test refuse une
   piste du catalogue sans fichier.
2. **Échap ouvrait le menu pause depuis l'inventaire et les réglages audio.**
   Les deux panneaux capturent maintenant Échap, se ferment et rendent le focus
   à leur bouton d'origine. Le test vérifie aussi que le menu pause n'apparaît
   pas.
3. **Le panneau audio ne se fermait pas au clavier.** Il gère Échap, annonce son
   état avec `aria-controls` et place le focus sur le premier réglage.
4. **L'aide de la carte n'était pas un dialogue utilisable au clavier.** Le
   panneau reçoit le focus, Échap le ferme et rend le focus au bouton Aide.
5. **Le journal ne suivait pas le motif ARIA des onglets.** Les flèches, Home et
   End changent d'onglet et déplacent le focus.
6. **Le dialogue Nouvelle partie laissait le focus sortir.** Le focus est piégé
   entre Annuler et Recommencer.
7. **Le texte narratif achevé restait un faux bouton.** Le `role="button"` et le
   `tabIndex` disparaissent une fois le texte complet.
8. **Un lieu déjà examiné répondait par un message générique.** Le message de
   revisite nomme désormais le lieu, avec des variantes pour les nouveaux
   hotspots de 1782.
9. **La cible du bouton d'indice de la carte faisait 20 px.** Elle passe à 28 px
   avec une zone tactile élargie.
10. **Le libellé d'inventaire omettait le total et le pourcentage.** Le nom
    accessible reprend le nombre d'objets et la progression.

## Médias ajoutés

- `scenes/cale_1782_scene.webp`, `scenes/carre_capitaine_scene.webp`,
  `scenes/chambre_cartes_scene.webp` : trois fonds carrés 1024 x 1024.
- `clues/livre_bord_pages.webp`, `clues/page_cargaison_1782.webp`,
  `clues/page_marge_1782.webp`, `clues/deux_serments.webp` : quatre
  illustrations d'indice.
- `audio/music/cale-1782.mp3`, `carre-capitaine.mp3`, `chambre-cartes.mp3` :
  trois boucles AudioGen Stable Audio 3, 28 secondes, 44,1 kHz source,
  normalisées à -18 LUFS, encodées en MP3 22 050 Hz, 64 kbit/s.

Les images sont générées localement avec `wainsfw`, modèle
`z-image-turbo-sdcpp`, 8 steps, 1024 x 1024, WebP qualité 86. Tesseract en
français ne détecte aucun texte sur les sept fichiers. Les cartes gardent des
traits et des blocs de légende illisibles, volontairement non porteurs
d'information.

## Tests

- 124 tests Vitest, 11 fichiers.
- 27 tests Playwright : 10 de la 2.8.1, 10 d'interface, 7 de gameplay.
- Le test des 23 scènes recharge chaque scène et vérifie le titre, l'absence
  d'erreur console et l'absence de débordement horizontal.
- Les deux énigmes sont testées en échec puis en réussite.
- Le journal est testé en recherche, filtre, hypothèse retenue et rechargement.
- Le mouvement réduit affiche les choix sans attendre la machine à écrire.
- Le 320 px garde l'inventaire et les choix dans la largeur.

## Production

- Source `9583e47` (2.8.2), build copié et commité `56fbe01`, déploiement
  Coolify 2731.
- `https://games.hylst.fr/ile-aux-secrets/` répond 200, hash
  `9165b51a88d5b5f9`, identique au fichier de plateforme ; la version 2.8.2 est
  présente dans le chunk servi.
- `pnpm test:e2e:prod` : 27 tests, 27 réussis.
- `check-touch` : 13 contrôles, 0 échec. `check-a11y` : 4 états, 0 commande
  sans nom. `check-prod` : 342 contrôles HTTP et 88 pages. `platform-smoke` :
  92 applications, 0 échec critique.
- `check-assets`, `check-counts`, `check-docs`, `check-ocr-names`,
  `check-sources`, `check-renames`, `check-origins` et `check-save-resilience` :
  0 échec.

## Complément 2.8.3

Lighthouse local a trouvé deux derniers noms accessibles divergents après la
2.8.2 :

- le texte narratif en cours d'écriture portait un `aria-label` qui remplaçait
  son récit visible ; il porte désormais une description et laisse le récit
  comme nom accessible ;
- le bouton d'inventaire portait un `aria-label` qui ne reprenait pas le
  compteur et le pourcentage visibles ; il n'a plus de nom divergent et son nom
  accessible vient de son contenu.

L'accessibilité Lighthouse locale passe de 0,91 à 0,96 sur la carte et reste à
0,96 sur la scène. Le contraste est le seul écart restant, inscrit pour la vague
6. La 2.8.3 est déployée en 2733.

## Limites

- Aucun iPhone ni Android réel.
- La transcription des trois boucles AudioGen n'a pas abouti ; l'absence de voix
  reste à confirmer à l'écoute.
- Les contrastes de la carte et de la scène restent dans la vague 6.
- Lighthouse n'a pas été remesuré sur la 2.8.2 avant déploiement.
