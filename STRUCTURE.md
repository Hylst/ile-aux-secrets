# Structure du projet

## Arborescence

```text
app/
  globals.css                 Styles globaux et thème
  layout.tsx                  Layout racine et métadonnées
  page.tsx                    Point d’entrée de l’application
hooks/
  use-text-only.ts            Lecture et persistance du mode texte seul
components/game/
  audio-controls.tsx          Contrôles audio et activation après geste
  ending-screen.tsx           Résumé, fin et options post-jeu
  game-app.tsx                Composition des vues du jeu
  intro-screen.tsx            Profil et introduction
  inventory-bar.tsx           Inventaire et détails des objets
  hypothesis-section.tsx      Onglet Hypothèses, preuves reliées et verdicts prudents
  journal-modal.tsx           Journal, recherche, filtres, portraits, illustrations, notes, événements, objectifs et page finale
  final-page.tsx              Page finale imprimable et exportable en texte local
  lantern-sequence-puzzle.tsx Énigme des quatre lanternes de la Crique et bannière peinte
  pause-menu.tsx              Pause et réglages
  scene-view.tsx              Scène, revisites, dialogues en portail, progression et choix accessibles
  stone-sequence-puzzle.tsx   Puzzle de séquence de la Grotte
  document-puzzle.tsx         Énigmes documentaires du procès des cartes (dates et cachets)
  title-screen.tsx            Accueil et reprise
  treasure-map.tsx            Carte, zones, calques, objectifs et indices
  typewriter-text.tsx         Affichage progressif du texte
  view-transition.tsx         Transitions entre vues
  zone-icon.tsx               Marqueurs de zones
lib/
  acts/                       Registre des actes/chapitres
  flags/                      Identifiants et règles des flags
  game-state/                 Événements, sélecteurs et invariants
  puzzles/                    Contrats et logique des puzzles
  scenes/                     Données et contrats de scènes
  audio-service.ts            Lecture des MP3 locaux et effets
  content-contracts.ts        Types/contrats éditoriaux
  content-registry.ts         Registre et validation du contenu
  ending-copy.ts              Badges, épilogues et justifications de fin testables
  derniere-maree.ts           Décisions finales, drapeaux et variantes d'épilogue de la dernière marée
  final-page.ts               Construction testable de la page finale du journal
  game-context.tsx            Provider, reducer et accès UI à l’état
  game-data.ts                Source de contenu canonique, profils et manifeste audio local
  game-identifiers.ts         Identifiants historiques et alias
  game-types.ts               Types partagés
  hypotheses.ts               Questions ouvertes, preuves et nettoyage des hypothèses
  journal-search.ts           Recherche sans accents et filtres des indices
  map-layers.ts               Calques vectoriels de la carte et conditions de déblocage
  narrative-engine.ts         Règles et analyses narratives déterministes
  objectives.ts               Évaluation des signaux d’objectif de chapitre
  portable-data.ts            Enveloppe portable et sérialisation canonique
  preferences.ts              Préférences globales de confort hors sauvegarde
  save-repository.ts          Contrat et adaptateur des deux emplacements locaux
  storage-service.ts          Lecture, migration, métadonnées et écriture des sauvegardes
  treasure-gate.ts            Preuves requises avant d'ouvrir la porte du sommet
  ending-copy.test.ts         Tests des textes de fin
  hypotheses.test.ts          Tests des hypothèses, de la recherche, de la sauvegarde et des épilogues
  lot1-memoire.test.ts        Tests de la cale de 1782, du compas, de la chapelle basse et de La Passeuse
  lot4-emile.test.ts          Tests de la maison d'Émile, des deux lettres croisées et des trois issues
  lot5-cartes.test.ts         Tests des cartes corrigées, des calques et de la route alternative
  lot6-absents.test.ts        Tests du registre des absents et des trois gestes de radiation
  lot7-maison-marees.test.ts  Tests de l’atelier, du jardin et des transmissions
  lot9-derniere-maree.test.ts Tests des trois scènes finales, des épilogues et de la page finale
  preferences.test.ts         Tests du mode texte seul et de sa persistance
  save-slots.test.ts          Tests des deux emplacements, de la reprise et du secours isolé
  game-qa.test.ts             Tests des parcours et propriétés du jeu
  objectives.test.ts          Tests des objectifs de chapitre
  treasure-gate.test.ts       Tests de la porte du sommet
e2e/
  clavier.spec.ts             Calques, carte et carnet sonore au clavier
  contraste.spec.ts           Audit axe-core des cartes, scènes, fiches et onglets
  save-slots.spec.ts          Deux emplacements, reprise et réinitialisation isolée
  derniere-maree.spec.ts      Parcours final, gestes exclusifs et export de la page
public/
  assets/images/              Illustrations WebP et manifeste local
  assets/images/characters/   Portraits carrés d’Étienne, Marie, Anselmo, Émile et Émile âgé
  assets/images/clues/        Vingt-neuf illustrations d’indice du journal
  assets/images/scenes/       Fonds de scène
  audio/music/                Trente-six boucles d’ambiance MP3, une par zone, thèmes du titre et du voyage, climax, cale de 1782, chapelle basse, maison d’Émile, atelier, greffe, quai, archives publiques, audience et quatre fins
  audio/sfx/                  Dix effets sonores MP3
docs/
  audio-provenance.md         Sources, seeds et licences des pistes audio
  illustrations.md            Prompts, seeds et licences des illustrations d’indice
  plan-enrichissement.md      Plan de progression, backlog et suivi des lots
  rapports/lot-1-memoire-veilleurs.md Rapport du lot 1, contrôles et limites
  rapports/lot-2-hypotheses.md Rapport du lot 2, contrôles et limites
  rapports/emile-2.10.0.md   Rapport du lot 4, maison d'Émile, contrôles et limites
  rapports/cartes-2.11.0.md  Rapport du lot 5, cartes corrigées, calques et route alternative
scripts/
  ci-verify.mjs               Vérification automatisée agrégée
  generate-asset-manifest.mjs Génération du manifeste visuel
  generate-audio-assets.mjs   Génération des 28 boucles synthétiques et des effets MP3 ; les 3 boucles de l'épave de 1782 viennent d'AudioGen
  generate-content-report.mjs Rapport de contenu
  validate-content.mjs        Validation du registre narratif
reports/                      Rapports générés par les outils de contenu/CI
tools/                        Utilitaires de conversion d’images
```

## Flux de données

1. `lib/game-data.ts` définit le contenu canonique et les références narratives.
2. `lib/narrative-engine.ts` et les modules `lib/game-state/` appliquent ou vérifient les règles déterministes.
3. `lib/game-context.tsx` expose les actions au jeu et orchestre l’état d’interface.
4. `lib/storage-service.ts` migre l’état joueur versionné et délègue sa persistance au contrat `SaveRepository` (adaptateur `localStorage`).
5. `lib/portable-data.ts` décrit un export versionné distinct du stockage courant : le manifeste de contenu (version et identifiants stables) reste séparé de l’état joueur; la sérialisation trie les clés sans changer le format local.
6. Les composants `components/game/` rendent l’état et dispatchent les interactions.
7. `lib/audio-service.ts` sélectionne les fichiers MP3 statiques sous `public/audio/`.

## Commandes de vérification

- `pnpm ci:verify` : suite intégrée de validation.
- `pnpm content:validate` et `pnpm content:report` : cohérence et rapport narratifs.
- `pnpm assets:check` : manifeste des images.
- `pnpm audio:generate` : régénération des sons locaux.
- `pnpm build` : validation des assets puis build Next.js.
