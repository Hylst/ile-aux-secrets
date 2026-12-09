# Grand arc de L'Île aux Secrets

Document de programme, distinct du plan détaillé des lots 0 à 7. Il fixe la
direction narrative et les paliers de contenu après la 2.8.2. Le suivi
d'exécution vit dans [`suivi-grand-arc.md`](./suivi-grand-arc.md).

Version de référence : 2.11.0, 8 décembre 2026.

## 1. Point de départ

Le jeu tient aujourd'hui en 38 scènes, 18 marqueurs de carte, 13 objets,
5 fins et environ 35 à 45 minutes pour un parcours complet. Les lots 3 à 7 du
plan détaillé visent 70 à 90 minutes. Le grand arc ajoute une seconde ambition :
faire de l'après-trouvaille une histoire jouable, sans remplacer les quatre fins
existantes.

La cible finale est de 110 à 130 minutes pour un parcours qui suit la route
principale, les deux énigmes et une première fin, avec 25 à 35 minutes de
rejouabilité pour les autres fins et les enquêtes facultatives.

## 2. Ce que le joueur doit pouvoir raconter à la fin

1. Ce que la famille Moreau a protégé, transmis et perdu entre 1782 et 1986.
2. Pourquoi l'île a été retirée des cartes, et par quelles mains administratives.
3. Ce qu'Émile a choisi de garder du silence familial.
4. Ce que le joueur, personnellement, décide de rendre public ou de protéger.
5. Pourquoi deux personnes peuvent avoir raison en choisissant des issues
   opposées.

## 3. Règles de conception

- **Une scène, une question.** Aucune zone nouvelle sans une question du journal
  à laquelle elle répond, ou une contradiction qu'elle rend visible.
- **Le doute reste moteur.** Aucun document ne tranche la paternité d'Étienne,
  l'identité définitive de la silhouette de Marie ou la nature exacte du pacte.
- **Chaque preuve a une source.** Les nouveaux documents sont datés, attribués
  ou explicitement incertains.
- **Les choix coûtent.** Chaque nouvelle issue retire quelque chose au joueur :
  une relation, un lieu, une version confortable du passé.
- **Pas de remplissage.** Une scène qui ne fait que rallonger le trajet est
  coupée ou fusionnée.
- **Tout est local.** Images, sons, voix et textes restent dans le build.
- **Un contenu sans test n'est pas terminé.** Chaque scène, indice, fin et média
  entre avec son test de contenu, son parcours E2E et sa fiche.

## 4. Les étapes

### Étape A. Voix et carnet sonore, version 2.9.0

Reprend le lot 3 du plan détaillé.

Contenu :

- Voix radio d'Étienne, voix de la lagune et voix de Marie sous la cloche.
- Lecteur avec sous-titre, pause, reprise, volume du jeu et arrêt en quittant.
- Carnet sonore dans le journal, avec transcription et mention « voix
  attribuée, identité non confirmée ».
- Deux effets : amorce de radio et souffle de lagune.

Critère de sortie : 3 MP3 locaux documentés, 3 fiches de casting, 3 sous-titres,
lecture et pause testées au clavier et au doigt.

### Étape B. Émile et la maison, version 2.10.0

Reprend le lot 4.

Contenu :

- Scène de la maison d'Émile au village, après une première fin.
- Deux lettres croisées, une d'Émile à Marie, une de Marie à Émile, dont les
  dates se répondent sans se confirmer.
- Trois choix : montrer les registres, raconter une version apaisée, repartir
  sans le voir.
- Portrait d'Émile âgé, illustration de la maison et de la table de cuisine.
- Une boucle intimiste.

Critère de sortie : les trois choix sont possibles, aucun ne bloque les fins,
Émile n'apparaît pas sans l'acte de naissance, et le texte ne tranche pas la
paternité.

### Étape B2. Canon et crédits, version 2.10.3

Consolidation avant l'étape C, sans nouvelle zone ni nouveau média.

Contenu :

- Bible du jeu et matrice des indices, des routes, des fins et des objectifs.
- Objectifs post-jeu distincts de l'épilogue : la première fin ne coche plus la
  maison, les lettres ni les issues.
- Trois indices de la maison dans les hypothèses, avec une cinquième question
  sur ce qu'il faut raconter à Émile.
- Prénom du narrateur dans la maison, chez Anselmo, dans le journal et dans
  l'épilogue.
- Hook de la maison derrière la taverne avant la première fin.
- Crédit exact « Graphismes, voix et narration générés par IA, orchestrés /
  guidés par Geoffroy alias Hylst. ».

Critère de sortie : aucun objectif post-jeu n'est coché par la seule fin, les
trois indices de la maison sont reliés à au moins une hypothèse, et le crédit
est identique dans le jeu, le README, la fiche et la capture.

### Étape C. Les cartes corrigées, version 2.11.0

Reprend le lot 5.

Contenu :

- Trois fragments de cartes corrigées dans des lieux secondaires.
- Calques superposables : tracé d'origine, corrections d'Étienne, corrections de
  Marie.
- Route alternative vers la chapelle basse, révélée par le troisième fragment.
- Animation de calque respectant `prefers-reduced-motion`.

Critère de sortie : chaque fragment a une source, la carte reste lisible en
320 px et au clavier, aucun fragment ne casse une route existante.

### Étape D. Confort et accessibilité, version 2.12.0

Reprend le lot 6.

Contenu :

- Contrastes corrigés sur la carte, la scène, les fiches et les états verrouillés.
- Deux emplacements de sauvegarde locale, avec nom et date.
- Mode texte seul, au-delà de `prefers-reduced-motion`.
- Navigation clavier complète sur la carte, les calques et le carnet sonore.
- Tests 320 à 1920 px, zoom 200 %, lecteur d'écran réel.

Critère de sortie : accessibilité Lighthouse à 1,00 sur le titre, la carte et la
scène, zéro commande sans nom, zéro débordement au zoom 200 %.

### Étape E. Le registre des absents, version 2.13.0

Nouveau chapitre court, après l'épilogue.

Objectif : répondre à la question administrative laissée ouverte par la
disparition de 1986. Pourquoi le nom d'Étienne disparaît-il des registres du port
le 12 novembre 1986, et qui a signé la radiation ?

Contenu :

- Quatre scènes : le greffe maritime, la salle des douanes, le quai des lettres
  recommandées et la maison de la capitainerie.
- Un personnage nouveau, archiviste ou greffier, dont le témoignage est
  partiel et daté.
- Huit indices documentaires : registre de radiation, bordereau de douane,
  lettre de rappel, note de service, cachet de la capitainerie, liste des
  navires, photographie de quai, registre des absences.
- Un choix : rendre la radiation publique, la laisser dans les archives, ou la
  remettre à Émile sans la lire.
- Deux illustrations d'indice et une illustration de lieu.
- Deux boucles : greffe et quai.

Critère de sortie : le chapitre explique la radiation sans prouver ce qu'Étienne
est devenu ; aucune fin existante n'est invalidée ; le journal distingue la
décision administrative de la disparition personnelle.

### Étape F. La maison des marées, version 2.14.0

Approfondit Émile et le présent.

Objectif : faire de la maison un lieu de décision, pas seulement une scène de
révélation.

Contenu :

- Trois scènes : la cuisine, l'atelier de cartographie, le jardin des marées.
- Deux lettres supplémentaires et un objet de famille, par exemple une règle
  de cartographe ou un carnet de marées.
- Quatre indices sur le travail d'Émile et sur ce qu'il a refusé de transmettre.
- Un choix de transmission : publier les cartes, les confier à un musée local,
  ou les garder dans la famille.
- Trois illustrations et une boucle intimiste.
- Une entrée de journal « Ce que je choisis de raconter ».

Critère de sortie : les trois choix sont possibles après une fin, le journal
garde la trace du choix, et aucun ne transforme la fin obtenue en échec.

### Étape G. Le procès des cartes, version 2.15.0 (fait)

Nouveau chapitre de confrontation publique.

Objectif : sortir l'histoire de la famille et mettre la mémoire face à ses
ayants droit, sans tribunal caricatural.

Contenu :

- Quatre scènes : la salle des archives publiques, le bureau du conservateur, la
  salle d'audience et la cour de la capitainerie.
- Deux énigmes documentaires : recouper trois dates, retrouver l'ordre de trois
  cachets.
- Six indices sur la propriété des cartes, les copies, les demandes de
  communication et les refus.
- Un personnage antagoniste non méchant : un conservateur qui veut protéger les
  documents, ou une historienne qui veut les publier.
- Un choix final : publier, protéger ou rendre à la famille.
- Une cinquième fin, « Le Dernier Veilleur » ou « La Veilleuse », qui ne remplace
  pas La Passeuse.
- Deux illustrations d'indice, une illustration de lieu et deux boucles.

Critère de sortie : la cinquième fin est enregistrée dans l'historique sans
effacer les quatre autres ; le texte ne désigne pas un camp unique comme
moralement supérieur ; les deux énigmes ont une solution testée.

### Étape H. La dernière marée, version 2.16.0 (fait)

Conclusion du grand arc.

Objectif : donner au joueur un dernier geste qui ne soit ni un combat ni une
révélation, mais une décision de transmission.

Contenu :

- Trois scènes : la plage au petit matin, la chapelle des Mémoires, le quai.
- Un dernier choix : rester, partir, revenir plus tard.
- Une variante d'épilogue pour chacune des cinq fins.
- Trois illustrations et deux boucles.
- Une page de journal finale, imprimable ou exportable en texte local.

Critère de sortie : 5 fins, 30 scènes, 13 objets, 89 images WebP, 38 boucles,
110 à 130 minutes de parcours principal, 25 à 35 minutes de rejouabilité.

### Étape I. Version 3.0.0 (fait)

Intégration et clôture.

- Équilibrage des indices, des objets et des fins.
- Parcours complet de bout en bout, cinq fins, toutes les énigmes.
- Audit a11y, Lighthouse, tactile, OCR et sauvegardes.
- Mise à jour de la fiche, des captures, du sitemap et des documents de
  plateforme.
- Rapport de version et décision sur le badge « En chantier ».

Résultat : l'audit de contenu confirme 56 indices produits par le jeu et aucun
avertissement de graphe. Le sceau des veilleurs devient une condition mécanique
des trois gestes finaux, et la fin « Trésor découvert » reçoit son parcours E2E
en jeu. Le badge « En chantier » est retiré. Les chiffres réels dépassent les
cibles : 38 scènes, 95 WebP, 5 fins, 13 objets, 203 tests Vitest et 66 E2E.

## 5. Tableau de suivi du programme

Statuts : `fait`, `en cours`, `à faire`, `à décider`, `bloqué`.

| ID | Étape | Version | Priorité | Statut | Dépend de | Critère de sortie |
| --- | --- | --- | --- | --- | --- | --- |
| A.1 | Voix radio d'Étienne | 2.9.0 | Haute | fait | 2.8.2 | MP3, sous-titre, pause |
| A.2 | Voix de la lagune | 2.9.0 | Moyenne | fait | A.1 | Lecture et arrêt |
| A.3 | Voix de Marie | 2.9.0 | Haute | fait | A.1 | Fiche et transcription |
| A.4 | Carnet sonore | 2.9.0 | Moyenne | fait | A.1 | Journal accessible |
| B.1 | Maison d'Émile | 2.10.0 | Haute | fait | A.4 | Trois choix |
| B.2 | Deux lettres croisées | 2.10.0 | Moyenne | fait | B.1 | Dates cohérentes |
| B.3 | Portrait d'Émile âgé | 2.10.0 | Haute | fait | B.1 | OCR sans texte |
| C.1 | Trois fragments de cartes | 2.11.0 | Moyenne | fait | B.1 | Sources et fiches |
| C.2 | Calques de la carte | 2.11.0 | Haute | fait | C.1 | 320 px et clavier |
| C.3 | Route alternative | 2.11.0 | Moyenne | fait | C.2 | Pas de régression |
| D.1 | Contrastes et cibles | 2.12.0 | Haute | fait | 2.8.2 | Lighthouse 1,00 |
| D.2 | Deux sauvegardes | 2.12.0 | Moyenne | fait | D.1 | Migration sûre |
| D.3 | Mode texte seul | 2.12.0 | Moyenne | fait | D.1 | Préférence persistée |
| E.1 | Greffe maritime | 2.13.0 | Haute | fait | B.1 | Quatre scènes |
| E.2 | Huit indices administratifs | 2.13.0 | Haute | fait | E.1 | Sources datées |
| E.3 | Choix de la radiation | 2.13.0 | Moyenne | fait | E.2 | Trois issues |
| F.1 | Cuisine, atelier, jardin | 2.14.0 | Haute | fait | B.1 | Trois scènes |
| F.2 | Choix de transmission | 2.14.0 | Haute | fait | F.1 | Journal et épilogue |
| G.1 | Archives publiques | 2.15.0 | Haute | fait | E.1 | Quatre scènes |
| G.2 | Deux énigmes documentaires | 2.15.0 | Moyenne | fait | G.1 | Solutions testées |
| G.3 | Cinquième fin | 2.15.0 | Haute | fait | G.2 | Historique 5/5 |
| H.1 | Dernière marée | 2.16.0 | Haute | fait | G.3 | Trois scènes |
| H.2 | Variantes des cinq fins | 2.16.0 | Haute | fait | H.1 | Cinq épilogues |
| I.1 | Équilibrage et QA 3.0 | 3.0.0 | Haute | fait | A à H | 38 scènes, 5 fins |
| I.2 | Documentation et diffusion | 3.0.0 | Haute | fait | I.1 | Tous les .md à jour |

## 6. Médias à produire

| Type | Quantité | Détail | Contrainte |
| --- | ---: | --- | --- |
| Illustrations d'indice | 12 | radiation, douane, quai, lettres, maison, cartes corrigées, procès | 1024 x 1024, WebP 86, sans texte |
| Illustrations de lieu | 8 | greffe, douane, quai, maison, atelier, jardin, archives, audience | cohérence painterly |
| Portraits | 3 | Émile âgé, archiviste, conservatrice ou historien | recadrage carré |
| Musiques | 8 | greffe, quai, maison, atelier, jardin, archives, audience, dernière marée | 28 s, seed et texture |
| Voix | 3 | Étienne radio, lagune, Marie | Piper fr_FR-upmc-medium, 128 kbit/s |
| Effets | 4 | radio, lagune, papier ancien, horloge | seeds documentés |
| Vignettes | 3 | ondes, calques, maison | WebP, sans texte |

Le total de 26 pièces comprend des remplacements de fonds réutilisés et des
variantes : le net attendu est d'environ 20 fichiers, pour arriver à 89 images
WebP. Chaque média entre dans `docs/illustrations.md` ou
`docs/audio-provenance.md`, dans le manifeste et dans un test d'existence. Les
images générées passent Tesseract en français avant intégration.

## 7. Indicateurs de réussite

| Indicateur | 2.9.0 | Cible 3.0 |
| --- | ---: | ---: |
| Scènes jouables | 23 | 30 |
| Marqueurs de carte | 18 | 18, sans nouveau marqueur |
| Objets | 9 | 13 |
| Indices | 32 | 56 |
| Fins | 4 | 5 |
| Images WebP | 70 | 89 |
| Boucles audio | 30 | 38 |
| Tests Vitest | 127 | 180 |
| Tests E2E | 33 | 45 |
| Parcours principal | 35 à 45 min | 110 à 130 min |
| Rejouabilité | 10 à 15 min | 25 à 35 min |

## 8. Risques et réductions

| Risque | Impact | Réduction |
| --- | --- | --- |
| Ajouter des scènes sans question | Temps de jeu artificiel | Une scène, une question, sinon fusion |
| Transformer le doute en révélation | Perte du sujet | Aucune paternité tranchée, dates et sources incertaines |
| Alourdir le journal | Lisibilité mobile | Recherche, filtres, fiches repliées, 320 px |
| Casser les sauvegardes | Perte de progression | Migrations défensives, matrice de schémas |
| Voix inaudibles ou trop présentes | Rupture d'immersion | Volume par piste, sous-titres, pause |
| Médias avec du texte | Incohérence éditoriale | OCR, prompts négatifs, revue visuelle |
| Cinquième fin qui écrase les autres | Perte des quatre issues | Fin autonome, historique 5/5, aucun remplacement |

## 9. Décisions à prendre

- La cinquième fin s'appelle-t-elle « Le Dernier Veilleur » ou « La Veilleuse » ?
- Le conservateur ou l'historienne est-il un antagoniste, un allié, ou les deux
  selon les preuves reliées ?
- La radiation de 1986 est-elle une décision de l'administration, de la famille,
  ou d'un tiers qui a falsifié le registre ?
- Le mode texte seul remplace-t-il les animations ou seulement la machine à
  écrire et les particules ?
- Les deux emplacements de sauvegarde sont-ils nommés par le joueur ou par la
  date automatique ?

Ces décisions ne bloquent pas les étapes A à D. Elles doivent être tranchées
avant l'étape E.
