# Suivi du grand arc

Mis à jour le 8 décembre 2026. La spécification est
[`plan-grand-arc.md`](./plan-grand-arc.md). Ce fichier consigne l'exécution
réelle, les preuves et les écarts. Le suivi des lots 0 à 7 reste dans
[`suivi-enrichissement.md`](./suivi-enrichissement.md).

## Règles

- Une étape se termine par une version jouable, buildée, testée et déployée.
- Aucune étape n'est déclarée faite sans tests, build et parcours navigateur.
- Une décision qui s'écarte du plan est écrite ici avant d'être codée.
- Les documents du jeu et de la plateforme passent avant le commit de build.
- Les tests sur appareil réel restent une action manuelle séparée.

## État des étapes

| Étape | Version | Statut | Preuves | Limites |
| --- | --- | --- | --- | --- |
| A. Voix et carnet sonore | 2.9.1 | fait, production 2740 | 3 MP3, 2 effets, 6 E2E, transcriptions | aucun appareil réel |
| B. Émile et la maison | 2.10.1 | fait, production 2744 (2.10.0 en 2742) | 2 scènes, 2 lettres, 3 issues, 5 E2E | aucun appareil réel |
| B2. Canon et crédits | 2.10.3 | fait, production 2751 | bible, matrices, objectifs post-jeu, 5e question gatée, crédit | aucun nouveau média |
| C. Cartes corrigées | 2.11.0 | fait, production 2754 | 3 fragments, 3 calques, route alternative, 155 tests, 45 E2E | aucun appareil réel |
| D. Confort et accessibilité | 2.12.0 | fait, production 2759 | 2 emplacements, texte seul, a11y 1,00, 165 tests, 51 E2E | aucun appareil réel |
| E. Registre des absents | 2.13.0 | fait, production 2761 | 4 scènes, 8 indices, 3 gestes, 175 tests, 55 E2E | aucun appareil réel |
| F. Maison des marées | 2.14.0 | fait, production 2762 | 2 scènes, 4 indices, 3 transmissions, 184 tests, 58 E2E | aucun appareil réel |
| G. Procès des cartes | 2.15.0 | fait, production 2763 | 4 scènes, 6 indices, 2 énigmes, 3 verdicts, 5e fin, 193 tests, 61 E2E | aucun appareil réel |
| H. Dernière marée | 2.16.0 | fait, production 2765 | 3 scènes, 3 objets, 3 gestes, 5 épilogues, page finale, 203 tests, 64 E2E | aucun appareil réel |
| I. Version 3.0.0 | 3.0.0 | fait, production 2767 | 38 scènes, 5 fins, 56 indices, 13 objets, sceau exigé, 203 tests, 66 E2E | aucun appareil réel |

## Prochaine étape

La 3.0.0 ferme l'étape I et le grand arc. Le parcours complet couvre désormais
les cinq fins en jeu, y compris « Trésor découvert » déclenché depuis la
montagne. Le sceau des veilleurs devient une condition mécanique des trois
gestes finaux : le choix verrouillé nomme l'objet manquant, puis s'ouvre une fois
le sceau pris au quai. Les documents de jeu et de plateforme sont alignés sur les
chiffres réels, et le badge « En chantier » est retiré du portail.

La suite relève de la maintenance : appareils réels, écoute humaine des boucles
et des voix, resoumission du sitemap. Aucune nouvelle scène n'est prévue sans
question nouvelle à laquelle répondre.

## Historique des étapes

Étape I, 3.0.0 : l'audit a confirmé que les cinquante-six indices sont produits
par le jeu et que le rapport de contenu reste sans avertissement de graphe. Deux
écarts réels ont été corrigés : la fin « Trésor découvert » n'avait pas de
parcours E2E déclenché en jeu, et le sceau des veilleurs n'était exigé par aucun
choix. Le sceau devient une condition mécanique des trois gestes finaux, sans
consommation d'objet ; la sauvegarde reste en schéma 6. Le portail retire le
badge « En chantier ». 203 tests Vitest et 66 E2E, dont un parcours de chaque
fin. Rapport détaillé : [`rapports/cloture-3.0.0.md`](./rapports/cloture-3.0.0.md).

Étape D, lot 6 : le confort et l'accessibilité. Les contrastes de la carte, de la
scène et des états verrouillés, la navigation clavier complète et le mode texte
seul viennent après les cartes corrigées. La décision sur la paternité d'Étienne
reste ouverte, comme prévu.

La 2.10.3 a été validée par 147 tests Vitest, 40 E2E, le typecheck, la
validation de contenu et le build. Elle ne change ni média, ni schéma de
sauvegarde. Production 2751, hash `be40a40a35a4ab49`.

La 2.11.0 a été validée par 155 tests Vitest, 45 E2E, le typecheck, la
validation de contenu et le build. Elle ajoute trois indices, trois illustrations
et trois calques, sans nouveau marqueur ni changement de schéma. Production 2754,
hash `a315c719388328e1`.

La 2.13.0 ouvre et ferme l'étape E. Le greffe maritime, la salle des douanes,
le quai des lettres et la maison de la capitainerie répondent à la radiation de
1986 : Jeanne Vasseur en reconnaît la signature, la note de service et le cachet
en expliquent le cadre, le bordereau et la liste des navires suivent les papiers,
la lettre de rappel prouve que le port ne savait pas où joindre Étienne, la
photographie du quai ne montre qu'une silhouette de dos et le registre des
absences rappelle qu'un nom radié pouvait revenir. Trois gestes finaux sont
sauvegardés : publier, archiver ou remettre la radiation à Émile. 175 tests
Vitest, 55 E2E, quatre scènes sans nouveau marqueur. Le sort d'Étienne reste
ouvert et les quatre fins existantes ne sont pas modifiées.

La 2.12.0 ferme l'étape D. Elle ajoute deux emplacements de sauvegarde avec nom,
date et durée, un mode texte seul persisté hors partie, les contrastes mesurés
de la carte, de la scène, du journal, des fiches, des hypothèses, des objectifs
et du carnet sonore, la navigation clavier des calques et du carnet sonore, et
les tests 320 à 1920 px avec zoom 200 %. 165 tests Vitest, 51 E2E, Lighthouse
local à 1,00 en accessibilité sur le titre, la carte et la scène. Production
2759, build `860b1a7`, hash `654b531e0fed0804` ; Lighthouse production sur le
titre à 1,00 en accessibilité, bonnes pratiques et SEO, performance 0,97. Schéma
6 inchangé.

## Journal des décisions

| Date | Décision | Raison |
| --- | --- | --- |
| 2026-12-08 | Le grand arc prolonge le plan des lots 3 à 7 sans le remplacer | Garder un suivi détaillé par lot et une vision de programme |
| 2026-12-08 | La cible de parcours est 110 à 130 minutes | Aller au-delà des 70 à 90 minutes du plan initial sans remplissage |
| 2026-12-08 | La cinquième fin reste une issue autonome | Ne pas écraser les quatre fins existantes |
| 2026-12-08 | Les décisions de l'étape E sont repoussées après D | Elles ne bloquent pas les voix, Émile, les cartes et l'accessibilité |
| 2026-12-08 | Étienne et le gardien prennent le locuteur masculin 1 de `fr_FR-upmc-medium` ; Marie prend `fr_FR-siwis-medium` | Le locuteur 0 d'upmc est féminin et sert déjà à la narration ; le texte décrit une voix de femme pour Marie |
| 2026-12-08 | Le carnet sonore est un onglet Voix du journal | Il garde les transcriptions et la mention d'incertitude au même endroit que les indices |
| 2026-12-08 | La maison d'Émile est un post-jeu en deux scènes | Le seuil est lisible sans acte ; la cuisine et Émile exigent l'acte de naissance |
| 2026-12-08 | Les deux lettres partagent la date du 3 mars, à 24 ans d'écart | Les dates se répondent sans confirmer la présence, la mort ou le départ de Marie |
| 2026-12-08 | Les trois issues écrivent « Ce que je choisis de raconter » | Le journal garde la décision sans toucher à l'historique des fins |
| 2026-12-08 | Les crédits nomment les voix générées par IA | La fiche publique et la provenance les annoncent déjà ; la transparence doit être visible dans le jeu |
| 2026-12-08 | Le crédit complet est « Graphismes, voix et narration générés par IA, orchestrés / guidés par Geoffroy alias Hylst. » | Formulation validée par Geoffroy ; l'accord est au masculin pluriel, le sujet incluant graphismes, voix et narration |
| 2026-12-08 | La maison d'Émile est annoncée avant la première fin, sans être ouvrable | Le joueur doit savoir qu'elle existe, sans casser le post-jeu ni la condition de l'acte de naissance |
| 2026-12-08 | Les objectifs post-jeu ne dépendent plus du seul `gameCompleted` | Une fin ne prouve pas que la maison, les lettres ou les trois issues ont été vécues |
| 2026-12-08 | La cinquième fin sera décidée à l'étape G, après le registre des absents et le procès des cartes | Elle ne doit exister que si elle apporte un geste distinct des quatre fins actuelles |
| 2026-12-08 | Les fragments de cartes sont des indices et des drapeaux, pas des objets | La carte les collecte par `cluesFound`, l'inventaire reste à neuf objets et les étapes suivantes gardent leur marge |
| 2026-12-08 | Le calque de Marie ouvre la route alternative vers la chapelle basse, après une première fin | Le tracé d'origine et les corrections d'Étienne restent documentaires; la route de la chambre des cartes n'est pas remplacée |
| 2026-12-08 | Le choix de la faille porte `hideUntilFlags` | Une route de post-jeu peut rester invisible tant que son fragment manque, sans changer la porte d'Émile |
| 2026-12-08 | Les calques sont des tracés SVG | La carte reste nette en 320 px, sans nouveau poids d'image et sans recadrage |
| 2026-12-09 | Le sceau des veilleurs est une condition mécanique des trois gestes finaux | L'indice de scène annonçait déjà « Scellez la page avant de décider » ; un objet donné mais jamais exigé restait un jeton mort |
| 2026-12-09 | La fin « Trésor découvert » reçoit un parcours E2E en jeu | Les quatre autres fins en avaient un ; la fin de base ne peut plus casser sans test |
| 2026-12-09 | Le badge « En chantier » est retiré à la 3.0.0 | Le grand arc est clos, les cinq fins et les énigmes sont couvertes par des tests |
