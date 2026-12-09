# Changelog

## [3.0.0] - 2026-12-09

### Ajouté
- Parcours E2E de la fin « Trésor découvert » déclenchée en jeu depuis la montagne, sans les deux énigmes facultatives.
- Verrou E2E du sceau des veilleurs sur les trois gestes finaux.

### Modifié
- Le sceau des veilleurs devient une condition mécanique des trois gestes finaux, en plus du drapeau de cueillette. L'indice de scène annonçait déjà « Scellez la page avant de décider » ; le choix verrouillé nomme désormais l'objet manquant.
- Version 3.0.0 : clôture du grand arc. Le jeu compte trente-huit scènes, cinq fins, cinquante-six indices, treize objets, quatre-vingt-quinze images WebP, trente-huit boucles audio et dix effets.
- Le jeu quitte le badge « En chantier » du portail.

### Vérification
- 203 tests Vitest, 66 E2E Playwright, typecheck, validation de contenu et build verts.
- Schéma 6 inchangé, aucune migration de partie nécessaire.

## [2.16.0] - 2026-12-09

### Ajouté
- Trois scènes de conclusion après une première fin, accessibles depuis la plage : la plage au petit matin, la chapelle des Mémoires à sec et le quai de la dernière marée. Une ligne de pierres découvre une boîte de laiton qui contient une page vierge.
- Trois objets qui composent la page finale : la page de la dernière marée, la plume de laiton et le sceau des veilleurs, chacun pris dans une scène différente.
- Un dernier choix exclusif entre rester et tenir la veille, partir avec la page ou laisser la page au quai et revenir. Chaque geste est consigné au journal.
- Une variante d'épilogue pour chacune des cinq fins, visible à l'écran de fin et sur la page finale.
- Une page finale dans le journal, une fois la décision prise : parcours, fins découvertes, épilogue et questions ouvertes. Elle s'imprime ou s'exporte en texte local.
- Objectif post-jeu « La dernière marée », trois illustrations de scène, trois icônes d'objet et deux boucles AudioGen (`derniere-maree.mp3`, `quai-final.mp3`).

### Corrigé
- Les choix qui partagent un identifiant (les trois verdicts du procès, les trois gestes finaux) appliquent désormais exactement celui qui a été cliqué, et non le premier de la liste.

### Technique
- 203 tests Vitest, 64 E2E Playwright, typecheck, validation de contenu et build verts.

## [2.15.0] - 2026-12-09

### Ajouté
- Quatre scènes après la décision sur la radiation : les archives publiques, le bureau de la conservatrice, la salle d'audience et la cour de la capitainerie. Elles restent des scènes intérieures, sans nouveau marqueur de carte.
- Six indices sur la propriété des cartes, les copies et les demandes de communication : inventaire du fonds Moreau, registre des communications, copie manuscrite de 1961, demande du musée en 1986, refus opposé à Émile en 2004 et acte de notoriété.
- Hélène Vautier, conservatrice, défend la stabilisation et la numérisation du fonds sans être présentée comme une ennemie. Son argument sur la conservation et l'accès familial reste vérifiable.
- Deux énigmes documentaires testables hors rendu : l'ordre des trois dates du carton B-14 (1897, 1961, 1986) et l'ordre des trois cachets du transfert (port, musée, archives).
- Trois verdicts exclusifs et sauvegardés : publier les copies, protéger les originaux ou rendre les copies à la famille. Un quatrième geste ouvre la cinquième fin, « Le Dernier Veilleur », qui ajoute un rôle public à la transmission privée de La Passeuse.
- Objectif post-jeu « Le procès des cartes », deux illustrations d'indice, une vue de lieu et deux boucles AudioGen (`archives-publiques.mp3`, `audience.mp3`).

### Vérification
- 193 tests Vitest, 61 E2E Playwright, typecheck, validation de contenu et build verts.
- Les quatre fins existantes restent enregistrées ; la cinquième s'ajoute à l'historique sans l'effacer. Le sort d'Étienne n'est pas tranché.
- Schéma 6 inchangé, aucune migration de partie nécessaire.

## [2.14.0] - 2026-12-08

### Ajouté
- L'atelier de cartographie et le jardin des marées, deux scènes intérieures accessibles depuis la maison d'Émile après la lettre de 1987.
- Quatre indices : carnet de marées, règle de cartographe, réponse d'Émile au musée, caisse de cartes préparée. La règle devient le dixième objet de l'inventaire.
- Deux lettres : la demande du musée local et la réponse d'Émile, écrite mais jamais envoyée.
- Trois gestes de transmission sauvegardés : publier les cartes, les confier au musée local ou les garder dans la famille. Aucun ne modifie une fin existante.
- Objectif post-jeu « La maison des marées », deux vues de lieu, une illustration d'indice et la boucle AudioGen `maison-atelier.mp3`.

### Vérification
- 184 tests Vitest, 58 E2E Playwright, typecheck, validation de contenu et build verts.
- 58 E2E de production, Lighthouse production du titre à 1,00 en accessibilité, bonnes pratiques et SEO, performance 0,96. Source `7e121a5`, build `ca97c89`, déploiement 2762, hash `2230eca1aab38e2c`.
- Schéma 6 inchangé, aucune migration de partie nécessaire.

Toutes les modifications notables du projet sont consignées ici.

## [2.13.0] - 2026-12-08

### Ajouté
- Quatre scènes administratives après l'épilogue : le greffe maritime, la salle des douanes, le quai des lettres et la maison de la capitainerie. Elles restent des scènes intérieures, sans nouveau marqueur de carte.
- Huit indices documentaires sur la radiation de 1986 : registre de radiation, note de service, cachet de la capitainerie, bordereau de douane, liste des navires, lettre de rappel, photographie du quai et registre des absences.
- Jeanne Vasseur, greffière du port, dont le témoignage partiel reconnaît la signature sans nommer l'auteur de l'ordre.
- Trois gestes finaux : rendre la radiation publique, la laisser dans les archives ou la remettre à Émile sans la lire. Le troisième exige la rencontre d'Émile.
- Objectif post-jeu « Le registre des absents », deux illustrations d'indice, deux vues de lieu et deux boucles AudioGen (`greffe.mp3`, `quai.mp3`).

### Corrigé
- Le contrôle de contenu compte désormais les signaux des objectifs post-jeu comme des drapeaux consommés, au lieu d'exiger une déclaration terminale artificielle.

### Vérification
- 175 tests Vitest, 55 E2E Playwright locaux, typecheck, validation de contenu et build verts.
- La radiation est expliquée sans établir ce qu'Étienne est devenu ; les quatre fins existantes restent inchangées.
- 55 E2E de production, Lighthouse production du titre à 1,00 en accessibilité, bonnes pratiques et SEO, performance 0,97. Source `d650c4b`, build `05c204a`, déploiement 2761, hash `122f903445ce9acb`.
- Schéma 6 inchangé, aucune migration de partie nécessaire.

## [2.12.0] - 2026-12-08

### Ajouté
- Deux emplacements de sauvegarde locale, avec nom, date et durée. L'ancienne sauvegarde reste l'emplacement 1 ; l'emplacement 2 a sa propre clé et son propre secours. L'écran titre liste les deux parties, le menu pause indique l'emplacement actif et la réinitialisation ne supprime que celui-ci.
- Mode texte seul, persisté dans une préférence globale séparée de la partie : particules masquées, machine à écrire coupée, écran titre affiché immédiatement. Réglable depuis l'écran titre et le menu pause.
- Tests permanents de navigation clavier sur les calques, la carte et le carnet sonore, et audit de contraste axe-core onglet par onglet.

### Corrigé
- Contrastes de la carte, de la scène, du journal, des fiches d'indice, des hypothèses, des objectifs et du carnet sonore. Les textes dorés de petite taille passent par la couleur `primary-readable` ; les choix de scène ont un fond opaque et les états indisponibles restent lisibles.
- L'écran titre tient en 320 px avec les deux emplacements et ses textes passent à 12 px pour rester lisibles et conserver les bonnes pratiques Lighthouse à 1,00.
- La métadonnée d'un emplacement est recalculée depuis la sauvegarde réelle si une ancienne méta est orpheline, pour ne jamais afficher un nom qui contredit la partie chargée.

### Vérification
- 165 tests Vitest, 51 E2E Playwright, typecheck, validation de contenu, `ci:verify` et build verts.
- Lighthouse local sur le build final : accessibilité 1,00 sur le titre, la carte et la scène ; bonnes pratiques 1,00 ; CLS 0,000 à 0,001.
- Schéma 6 inchangé, aucune migration de partie nécessaire.

## [2.11.0] - 2026-12-08

### Ajouté
- Trois fragments de cartes corrigées, chacun avec sa fiche d'indice, sa source et son illustration : le calque du portulan aux archives maritimes, les corrections attribuées à Étienne à l'observatoire de nuit, les corrections attribuées à Marie au phare.
- Panneau Calques sur la carte : trois couches superposables, activables séparément, avec une animation de tracé qui se désactive sous `prefers-reduced-motion`.
- Route alternative vers la chapelle basse depuis la chapelle des Mémoires, révélée par le calque de Marie. Elle demande une première fin et ne remplace pas la route de la chambre des cartes.
- Objectif post-jeu « Les cartes corrigées », avec les trois fragments comme signaux réels.
- Trois illustrations WebP 1024 x 1024, générées avec Agnes Image 2.1 Flash, sans texte lisible.

### Corrigé
- Un choix peut désormais rester masqué sur une route de post-jeu tant que ses drapeaux de révélation manquent (`hideUntilFlags`).
- La carte garde dix-huit marqueurs et les routes existantes : les fragments ajoutent des calques, pas des zones.

### Vérification
- 155 tests Vitest, 45 E2E Playwright, typecheck, validation de contenu et build verts.
- Sauvegarde schéma 6, aucun champ obligatoire ajouté. Les fragments sont des drapeaux et des indices.

## [2.10.3] - 2026-12-08

### Ajouté
- `docs/canon.md` : chronologie 1782 à présent, personnages, lieux, documents, quatre fins et règles du doute.
- `docs/matrice-contenus.md` : matrice des 35 indices, des 5 questions, des routes, des fins et des objectifs.
- Cinquième question d'enquête, « Que faut-il raconter à Émile ? », avec deux lectures : montrer les registres ou raconter une version apaisée. Elle n'apparaît qu'après la lettre de Marie à Émile, pour ne pas annoncer la maison avant le seuil.
- Objectifs post-jeu réels pour la maison d'Émile, les deux lettres, les trois issues et La Passeuse.
- Hook de la maison derrière la taverne : une maison fermée, un prénom à demi effacé et une entrée de journal avant la première fin.
- Le prénom du narrateur apparaît chez Émile, dans la première réponse d'Anselmo, dans le journal et dans l'épilogue.

### Corrigé
- `gameCompleted` ne coche plus tous les objectifs de conséquence. Une fin est reconnue par son identifiant dans `endingHistory`, pas par le seul fait d'avoir terminé.
- Les trois indices de la maison entrent dans les hypothèses de paternité et d'autre nom.
- Crédit exact sur l'écran titre, le menu pause et le README : « Graphismes, voix et narration générés par IA, orchestrés / guidés par Geoffroy alias Hylst. ».

### Vérification
- 147 tests Vitest, 40 E2E Playwright, typecheck, validation de contenu et build verts.
- Aucun nouveau média, aucune migration de sauvegarde. Schéma 6.

## [2.10.2] - 2026-12-08

### Corrigé
- Les crédits de l'écran titre et du menu pause nomment désormais les voix générées par IA avec les graphismes et la narration. La fiche publique et les documents de provenance les annonçaient déjà.
- Aucun changement de gameplay, de média, de sauvegarde ou de parcours.

### Vérification
- 135 tests Vitest, 38 E2E Playwright et build de production verts. Déploiement 2748, hash `8a95619834e31c49`.

## [2.10.1] - 2026-12-08

### Corrigé
- Changer de scène replace le défilement en haut. Après un choix en bas d'une scène, la scène suivante ne s'ouvre plus au milieu de son contenu en 320 px.
- Le test E2E 320 px de la maison d'Émile vérifie le défilement dès l'entrée dans le seuil et dans la cuisine.

### Vérification
- Build et 38 E2E locaux. Déploiement 2744, hash `714f186a11762a6b`.

## [2.10.0] - 2026-12-08

### Ajouté
- Deux scènes de post-jeu dans le village : le seuil de la maison, accessible après une première fin, et la cuisine d'Émile, qui exige l'acte de naissance.
- Deux lettres croisées, datées du 3 mars 1963 et du 3 mars 1987. Elles se répondent sans confirmer ce qui s'est passé entre les deux et sans nommer le père d'Émile.
- Trois issues : poser les registres sur la table, raconter une version apaisée, ou repartir sans le voir. Chacune écrit une entrée « Ce que je choisis de raconter » dans les événements du journal.
- Un portrait d'Émile âgé, deux fonds peints (le seuil et la cuisine), deux illustrations de lettres et la boucle intimiste `maison-emile.mp3` (texture `hearth`, seed 331).
- Trois indices : `lettre_marie_emile`, `lettre_emile_marie` et `emile_rencontre`, avec une variante de la fiche d'Émile après la rencontre.

### Vérification
- 135 tests Vitest, 38 E2E Playwright en local et en production, dont cinq dédiés à la maison.
- Tesseract français sans mot lisible sur les cinq images ; le seuil renvoie seulement des marques de ponctuation.
- Déploiement 2742, hash `ab027402544e04e6`.

## [2.9.1] - 2026-12-08

### Corrigé
- Le titre et le sous-titre du carnet sonore ne se superposent plus aux barres d'onde. Ils sont placés sous la vignette, lisibles en 1440 comme en 320 px.
- La vignette reste purement décorative, avec un dégradé plus léger en bas.

### Vérification
- 33 E2E en local et en production, captures 1440 et 320 px, déploiement 2740, hash `cd089993969b8868`.

## [2.9.0] - 2026-12-08

### Ajouté
- Trois voix locales Piper : le message radio attribué à Étienne, l'écho du gardien sous la porte noyée et la réponse attribuée à Marie sous la cloche. MP3 mono 44,1 kHz, 128 kbit/s, normalisés à -16 LUFS.
- Un lecteur avec sous-titre permanent, pause, reprise, volume du jeu et arrêt en quittant la fiche ou le journal. Aucune lecture automatique.
- Un carnet sonore dans le journal, avec les trois transcriptions, la mention « Voix attribuée, identité non confirmée » et une vignette d'onde locale.
- Deux effets locaux : `radio-static.mp3` et `lagoon-breath.mp3`, seeds 293 et 307.
- Les fiches de casting, les commandes de production et les mesures de hauteur dans `docs/voix-casting.md`.

### Corrigé
- Le modèle `fr_FR-upmc-medium` contient deux locuteurs. Étienne et le gardien utilisent le locuteur masculin 1 ; Marie utilise `fr_FR-siwis-medium`, voix féminine distincte de la narratrice.
- La lecture s'arrête dès la fermeture du journal, sans attendre la fin de l'animation.
- L'effet d'amorce respecte la case « effets sonores » ; la voix suit le volume du jeu.

### Vérification
- Catalogue de voix testé, 6 E2E dédiés, garde-fou tactile étendu, build et typecheck verts.
- Transcription Whisper locale des trois prises et OCR Tesseract de la vignette sans texte.

## [2.8.3] - 2026-12-08

### Corrigé
- Le texte narratif en cours d'écriture n'utilise plus un `aria-label` qui masquait son texte visible : il porte une description « Cliquer pour passer le texte » et laisse son nom accessible au récit.
- Le bouton d'inventaire n'a plus de `aria-label` divergent : son nom accessible reprend le libellé, le nombre d'objets, le pourcentage et le compteur visibles.
- Lighthouse accessibilité locale passe de 0,91 à 0,96 sur la carte et de 0,96 à 0,96 sur la scène, sans erreur de nom accessible ; le contraste reste le seul écart, inscrit pour la vague 6.

### Vérification
- Build et 27 E2E Playwright à rejouer avant copie.
- Les deux corrections sont couvertes par les tests d'interface existants.

## [2.8.2] - 2026-12-08

### Ajouté
- Trois fonds de scène dédiés à l'épave de 1782 : `cale_1782_scene.webp`, `carre_capitaine_scene.webp` et `chambre_cartes_scene.webp`.
- Quatre illustrations d'indice : `livre_bord_pages.webp`, `page_cargaison_1782.webp`, `page_marge_1782.webp` et `deux_serments.webp`.
- Trois boucles d'ambiance AudioGen : `cale-1782.mp3`, `carre-capitaine.mp3` et `chambre-cartes.mp3`, normalisées à -18 LUFS.
- Dix contrôles E2E d'interface et sept contrôles E2E de gameplay : 27 tests Playwright au total.
- `lib/audio-catalog.test.ts` et `lib/referenced-assets.test.ts` vérifient les chemins audio et toutes les images référencées.

### Corrigé
- Le service audio ne connaissait pas `ambiance_epave_1782`, `ambiance_chapelle_basse` ni `ambiance_epilogue_passeuse` : ces trois pistes étaient silencieuses. Le service lit maintenant le catalogue unique du jeu.
- Le panneau audio, l'inventaire et l'aide de la carte se ferment avec Échap et rendent le focus ; ils n'ouvrent plus le menu pause par accident.
- Le journal se parcourt avec les flèches, Home et End ; chaque onglet a un `tabIndex` cohérent.
- Le dialogue de Nouvelle partie piège le focus entre Annuler et Recommencer.
- Le texte narratif achevé n'est plus un `role="button"` focusable sans action.
- Un lieu déjà examiné est nommé dans le message de revisite.
- Le bouton d'indice de la carte passe de 20 à 28 px, avec une zone tactile élargie.
- Le libellé accessible de l'inventaire reprend le nombre d'objets et le pourcentage.

### Vérification
- 124 tests Vitest, typecheck, `ci:verify` et build de production.
- `pnpm test:e2e` : 27 tests, 27 réussis, dont les 23 scènes et les cinq viewports.
- Les sept nouvelles images passent Tesseract en français sans détection de texte.
- Les trois boucles AudioGen sont documentées avec prompts, seeds, licence et provenance.
- Production : source `9583e47`, build `56fbe01`, déploiement 2731, hash `9165b51a88d5b5f9`, 27 E2E de production, `check-touch` 13/13, `check-a11y` 4 états, `check-prod` 342 contrôles et 88 pages, `platform-smoke` 92 applications.

## [2.8.1] - 2026-12-07

### Ajouté
- Suite Playwright dans `e2e/` : parcours complet vers L'Explorateur Accompli avec les deux énigmes, cale de 1782 vers La Passeuse, route masquée avant la première fin, fins de l'Explorateur et du Départ, cinq viewports sans débordement.
- CI GitHub `.github/workflows/e2e.yml` : Chromium, build et suite E2E à chaque push et pull request.
- `lib/storage-matrix.test.ts` : schémas 1 à 6, fin en cours ramenée sur la carte, sauvegarde de secours écrite avec l'ancien schéma.
- Section 13 de `deploy/check-touch.mjs` étendue à la cale, au compas, à l'horloge, aux deux plaques et à la dernière porte, joués au doigt jusqu'à La Passeuse.
- Démarrage réel de L'Île aux secrets dans `deploy/check-a11y.mjs`, avec audit de l'onboarding, de la carte, du carnet et d'une scène.
- `scripts/serve-out.mjs` et sa route locale `__seed`, `scripts/run-e2e-prod.mjs`.
- `docs/qa-performance.md`, `docs/qa-appareils.md`, `docs/plan-vague-0.md` et `docs/rapports/vague-0-fiabilisation.md`.

### Modifié
- La version du jeu passe à 2.8.1, sans changement de gameplay.
- La suite Vitest utilise `vitest.config.mts` et ne ramasse plus les fichiers Playwright.
- Les budgets sont écrits : performance mobile 0,85 minimum, accessibilité 0,90 minimum en 2.8.1 avec cible 1,00 en vague 6, CLS sous 0,10, build sous 20 Mo.

### Vérification
- 118 tests Vitest, typecheck, `content:validate`, `content:report`, `ci:verify` et build de production.
- `pnpm test:e2e` : 10 tests, 10 réussis, en local.
- `node deploy/check-touch.mjs` : 13 contrôles, 0 échec, 0 avertissement.
- `node deploy/check-a11y.mjs --games=ile-aux-secrets` : 4 états, 0 commande sans nom.
- Lighthouse mobile sur le titre, la carte et la scène : performance 0,91 à 1,00, CLS sous 0,01, bonnes pratiques et SEO à 1,00. Accessibilité 0,91 sur la carte et 0,96 sur la scène, écarts de contraste, de cible d'indice et de libellé d'inventaire inscrits pour la vague 6.

## [2.8.0] - 2026-12-06

### Ajouté
- Cale de 1782 sous l'épave, accessible depuis la plage après la première fin : trois scènes courtes (la cale, le carré du capitaine, la chambre des cartes), un livre de bord en trois pages et un compas de marées.
- Chapelle basse sous la chapelle des Mémoires, avec une horloge de marées à régler et deux plaques qui rappellent que protéger et transmettre ont coexisté.
- Fin supplémentaire « La Passeuse », quatrième issue autonome enregistrée dans l'historique. Elle ne remplace ni le Trésor de l'Île, ni l'Explorateur accompli, ni Un Autre Jour.
- Fiche du premier veilleur Yves Le Goff, trois pages du livre de bord et deux indices de la chapelle basse.
- `livre_bord_1782`, neuvième objet, auto-collecté dans le carré du capitaine.
- Deux illustrations d'indice (livre de bord, horloge des marées), une illustration de lieu (chapelle basse) et trois boucles audio (cale de 1782, chapelle basse, épilogue de La Passeuse).
- Choix `requires_completed_game` et `hideUntilAvailable` : la route de la cale reste absente avant la première fin, et le reducer refuse une navigation forgée.

### Modifié
- Le jeu passe à 23 scènes, 9 objets, 62 images WebP et 28 boucles audio, sans ajouter de dix-neuvième marqueur de carte.
- L'écran de fin compte quatre fins, affiche l'historique complet et garde La Passeuse distincte des trois autres.
- Le journal affiche la fiche du premier veilleur, les trois pages de 1782 et les deux serments de la chapelle basse.
- La version du jeu passe à 2.8.0.

### Vérification
- 110 tests Vitest, typecheck, `content:validate`, `content:report`, `ci:verify` et build de production.
- E2E local en 320 x 568, 390 x 844, 1024 x 768, 1440 x 900 et 1920 x 1080 : route masquée avant la fin, parcours complet de la cale à la chapelle basse, fin La Passeuse, historique 2/4, sauvegarde et rechargement, zéro débordement, zéro erreur console.
- Médias locaux vérifiés : aucune image générée ne contient de mots lisibles ; les trois boucles sont déterministes et documentées dans `docs/audio-provenance.md`.
- Production : build `999cc7e`, déploiement 2713, hash identique (`8e6152ffab5f0ad0`), E2E production en 320, 390, 1024, 1440 et 1920 px, `check-prod` 342 contrôles et 88 pages, `check-touch` 13/13, `platform-smoke` 92 applications, `check-save-resilience` couvre désormais le jeu (2 clés, 0 exception, 0 erreur console) et `check-a11y` est à 0 sur l'écran de démarrage (scènes internes non couvertes).

## [2.7.0] - 2026-12-06

### Ajouté
- Onglet « Hypothèses » dans le journal : quatre questions ouvertes (paternité d'Étienne, autre nom de Marie, choix du gardien, usage du trésor), deux lectures par question et deux ou trois indices découverts à relier.
- Verdicts prudents qui gardent les contradictions visibles : compatible, contradictoire, fragile, indices insuffisants. Le carnet ne valide aucune réponse unique.
- Note de journal et phrase d'épilogue propres à chaque hypothèse retenue, sans modifier ni bloquer les trois fins existantes.
- Compteur « preuves reliées » dans le menu pause et rappel des indices liés dans le journal.
- Recherche sans accents dans les indices et filtres Tous, À relire et Reliés.
- `lib/hypotheses.ts`, `lib/journal-search.ts`, `components/game/hypothesis-section.tsx`, `lib/hypotheses.test.ts` et le rapport `docs/rapports/lot-2-hypotheses.md`.
- Sauvegarde schéma 6 : migration 5 vers 6, nettoyage des hypothèses inconnues, des indices non découverts et des liens sans appui.

### Modifié
- Le journal passe à huit onglets, avec un compteur d'hypothèses retenues et une largeur vérifiée de 320 à 1920 px.
- Les hypothèses restent consultables après une fin et après un rechargement.
- La version du jeu passe à 2.7.0.

### Vérification
- 101 tests Vitest, typecheck, `content:validate`, `content:report`, `ci:verify` et build de production.
- E2E local en 320 x 568, 390 x 844, 1024 x 768, 1440 x 900 et 1920 x 1080 : relier, délier, contradiction, sauvegarde et rechargement, recherche, filtres, compteur du menu pause, zéro débordement, zéro erreur console.
- Production : déploiement 2701, build `7881bc2`, hash identique (`651938d2aaa39464`), E2E production en 320, 390, 1024, 1440 et 1920 px, `check-prod` 342 contrôles et 88 pages, `check-touch` 13/13, `platform-smoke` 92 applications, `check-save-resilience` à 0.

## [2.6.0] - 2026-12-06

### Corrigé
- Porte du sommet : une tentative avec le médaillon mais sans les preuves convergentes n'ouvre plus silencieusement la fin « Un Autre Jour ». La fissure reste fermée, le dialogue nomme les preuves manquantes et le hotspot reste disponible pour la suite.
- Actes : le journal du village ne fait plus sauter directement à l'acte IV. L'acte de la vérité exige le village après une preuve du cœur de l'île; une visite trop tôt reste dans les traces. Le chapitre est recalculé au chargement d'une sauvegarde au lieu de faire confiance au libellé enregistré.
- Carte : la Clairière et le Village ne sont plus accessibles depuis la carte au premier écran ; le joueur les rejoint par les sentiers ou les choix narratifs. Les lieux secrets non visités affichent « Lieu non identifié » au lieu de leur nom.
- Journal : la bouteille de la plage pointe vers l'indice `message_bouteille_lu` au lieu d'un identifiant `initiale_a` sans fiche. Le contenu valide désormais tous les `clueId` contre les drapeaux connus.
- Le raccourci J n'ouvre plus le journal derrière un dialogue ou une confirmation de fin.
- Le menu pause ne perd plus le focus après un changement de réglage audio ; les callbacks de fermeture sont stabilisés.
- L'Observatoire de Nuit rappelle explicitement la date du 12 novembre pour le réglage du télescope.
- Le libellé « Utilise : » des choix devient « Nécessite : », plus juste pour une destination qui demande un objet sans le consommer.
- Le volume des musiques respecte enfin le modificateur de chaque piste au lieu d'un gain fixe.

### Modifié
- Anselmo réagit à la bouteille de la plage quand elle a été lue : il ne revendique pas l'initiale A et laisse la piste ouverte.
- Les fiches de la bouteille, de la lanterne et de la rencontre avec Anselmo ont une illustration dédiée.
- La carte utilise le thème du voyage et l'écran titre un thème propre. Le sommet bascule sur une version climax quand `sequence_pierres` et `ordre_lanternes` sont réunies.
- Le jeu gagne un son d'indice distinct des effets d'objet, de page et d'énigme.

### Ajouté
- `title-theme.mp3`, `montagne-climax.mp3` et `clue-reveal.mp3`. Le jeu passe à vingt-cinq boucles et huit effets sonores locaux.
- `bouteille_message.webp`, `lanterne_boue.webp` et `ermite_rencontre.webp`, générées localement en 1024 x 1024 avec Z-Image Turbo, format WebP qualité 86, sans texte lisible.
- `lib/treasure-gate.ts` et ses tests : la porte du sommet nomme les preuves manquantes sans consommer l'interaction.
- `lib/treasure-gate.test.ts` et un test du lien entre la bouteille et son indice éditorial.
- `docs/plan-enrichissement.md` : plan de progression en plusieurs lots pour allonger l'histoire, les zones, les énigmes et les médias.

### Vérification
- 87 tests Vitest, typecheck, `content:validate`, `content:report`, `ci:verify` et build de production.
- E2E locale : parcours complet onboarding vers Trésor de l'Île, fin secrète Explorateur accompli avec musique climax, tentative de porte incomplète, sauvegarde/reprise et restauration de secours.
- Matrice 320 x 568, 390 x 844, 1024 x 768, 1440 x 900 et 1920 x 1080 : zéro débordement, zéro image cassée, zéro erreur console. Énigmes et écran de fin vérifiés en 320.
- OCR local des trois nouvelles illustrations : aucun texte lisible.
- `check-touch` local 13/13, `check-a11y --games=ile-aux-secrets` à 0 commande sans nom.

## [2.5.0] - 2026-12-06

### Corrigé
- Menu pause : le compteur de zones utilise les dix-huit marqueurs de la carte et n'affiche plus 19/18 après la visite de l'épave intérieure.
- Fin sans trésor : la justification distingue un départ avant la convergence des preuves d'un départ choisi après avoir réuni la fresque et les initiales.
- Fin : un seul carillon de victoire est joué. Le doublon entre la transition de vue et l'écran de fin est supprimé.
- Foulard du sanctuaire : le tissu et son fragment de carte étoilée ont leur propre indice, `foulard_marie`. Le choix « Retourner au village avec le foulard » ne dépend plus de la photographie du village.
- Ancienne sauvegarde : un foulard déjà marqué comme visité peut être reconsulter et pose le nouveau drapeau, ce qui évite de bloquer le choix de preuve.
- Écran titre : Continuer reprend la scène en cours quand elle est encore accessible, au lieu de renvoyer systématiquement à la carte. Le libellé de reprise utilise le nom du lieu. Après une fin, Continuer revient à la carte pour laisser le post-jeu respirer.
- Le raccourci J n'ouvre plus le journal derrière le menu pause.
- Confirmation de Nouvelle partie : dialogue `alertdialog` nommé, focus initial sur Annuler, fermeture par Échap et retour du focus au bouton d'origine.
- `package.json` passe à 2.5.0 ; il était resté à 2.3.0 alors que le jeu affichait déjà 2.4.0.

### Modifié
- Le journal affiche sept fiches d'indice supplémentaires : foulard bleu, message radio, voix sous la lagune, trois cercles du jardin, carnet sous la coupole, cloche de la chapelle et serment de la chapelle.
- Les liens d'indice des lieux sont complétés pour la Lagune, le Jardin, la Station radio, la Crique, les Archives, l'Observatoire de Nuit et la Chapelle. La Cabane ne renvoie plus vers l'acte de naissance, qui se trouve aux Archives.
- Marie apparaît dans les personnages dès que l'acte de naissance ou le foulard est trouvé. Sa fiche adapte son texte quand l'acte est découvert.
- La section « Pistes facultatives » rappelle que les deux énigmes ouvrent une issue réservée aux explorateurs accomplis.
- L'image de la constellation des veilleurs est une illustration dédiée. Le disque de laiton et le serpent restent réservés à la constellation du phare.

### Ajouté
- Trois illustrations d'indice : `foulard_marie.webp`, `constellation_veilleurs.webp` et `serment_chapelle.webp`, générées localement en 1024 x 1024 avec Z-Image Turbo, format WebP qualité 86.
- Trois musiques de fin : `epilogue-tresor.mp3`, `epilogue-secret.mp3` et `epilogue-depart.mp3`. Le jeu passe à vingt-trois boucles locales.
- Tests de la distinction foulard/photographie, de la révélation de Marie, de la justification de fin, du foulard bleu dans l'épilogue et de l'existence des trois musiques de fin.

### Vérification
- 80 tests Vitest, typecheck, `content:validate`, `content:report`, `ci:verify` et build de production.
- E2E locale : parcours complet onboarding vers fin Explorateur accompli, 23 contrôles ; 34 contrôles ciblés ; 48 hotspots ; 19 pistes de zone ; 320, 390 et 1440 px sans débordement ni erreur console.
- `check-touch` local 13/13, `check-a11y --games=ile-aux-secrets` à 0 commande sans nom, aucune requête HTTP en erreur.

## [2.4.0] - 2026-12-06

### Corrigé
- Compteurs de zones : l'épave intérieure n'est plus comptée dans le total des dix-huit marqueurs de la carte, du journal et de l'écran de fin. Le jeu n'affiche plus 19/18 après une exploration complète.
- Carte : un clic sur une zone verrouillée sans objet requis affiche désormais une raison, au lieu de rester silencieux.
- Choix : une destination dont la zone exige un objet affiche l'objet manquant et se verrouille avant le clic. Les choix de la Cabane, de la Station radio, de la Lagune, des Archives, de l'Observatoire et de la Chapelle indiquent maintenant la corde, la lanterne, le journal ou la carte nécessaires.
- La lanterne n'est plus ramassée automatiquement dans la forêt. Le drapeau `lanterne_allumee` est posé en la trouvant, plus en lisant la lettre du phare.

### Modifié
- La pelle, la lanterne et la corde se trouvent par un point d'intérêt visible, avec un dialogue et un retour en cas de nouvelle visite. Le coffre, le puits et la grotte redeviennent de vraies étapes d'exploration.
- L'énigme des lanternes ne s'affiche qu'après l'examen des marques de la jetée. Les quatre boutons sont mélangés, la consigne rappelle le cycle des marées et une illustration de la Crique accompagne l'énigme.
- Le puzzle des pierres mélange aussi ses boutons. La fresque donne explicitement l'ordre spirale, lune, œil, soleil, et le texte parle de quatre signes au lieu de cinq.
- La fin secrète de l'Explorateur accompli demande maintenant les deux énigmes facultatives, `sequence_pierres` et `ordre_lanternes`, en plus des objets et des lieux. La fin trésor reste accessible sans les puzzles.
- Les objectifs de carte de la forêt et du cœur de l'île ne promettent plus une ouverture de chemin qui n'existe pas.

### Ajouté
- Une page d'état civil aux Archives maritimes : Émile, fils de Marie, né en 1962, sans nom de père. Le journal des personnages gagne Émile et son portrait.
- Sept nouvelles illustrations d'indice : la photographie d'Émile et Marie, le registre des veilleurs, le disque de la constellation, la silhouette de Marie, l'acte de naissance, les quatre lanternes et la lettre scellée. Trois fonds de scène réutilisés complètent les fiches du fragment de carte, de la fresque et de la révélation du sommet.
- Trois portraits carrés recadrés pour Étienne, Anselmo et Émile, en plus de Marie.
- Neuf ambiances MP3 supplémentaires : épave, ancres, phare, sanctuaire, cabane, lagune, jardin, radio et observatoire de jour. Les dix-neuf zones ont désormais chacune leur piste, avec le thème du titre, soit vingt boucles locales.
- Une section « Pistes facultatives » dans l'onglet Objectifs du journal, avec quatre curiosités suivies.
- Un document `docs/audio-provenance.md` et un document `docs/illustrations.md` qui répertorient les nouveaux médias, leurs prompts, leurs seeds et leur licence.

### Vérification
- 75 tests Vitest, typecheck, validation et rapport de contenu, build de production.
- QA locale 320 x 568, 390 x 844, 1024 x 768, 1440 x 900 et 1920 x 1080 : énigme visible après les marques, boutons mélangés à 48 px, onze images d'indice chargées, quatre portraits carrés, zéro débordement, zéro erreur console.
- `check-touch` local 13/13, dont le parcours de la pelle et de la lanterne, les marqueurs de carte et le desktop 1440 x 900.
- Fin trésor et fin Explorateur accompli vérifiées en navigateur, avec et sans les deux puzzles.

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
