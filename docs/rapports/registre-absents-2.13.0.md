# Le registre des absents, 2.13.0

Date : 08/12/2026. Version : 2.13.0. Schéma de sauvegarde : 6, inchangé.

## Objectif

Répondre à la question administrative laissée ouverte par la disparition de
1986 sans prouver ce qu'Étienne est devenu, et sans invalider les quatre fins
existantes. Le chapitre doit distinguer la radiation du port de la disparition
personnelle.

## Livré

- Quatre scènes intérieures, sans nouveau marqueur de carte : le greffe
  maritime, la salle des douanes, le quai des lettres et la maison de la
  capitainerie. On entre depuis les archives après une première fin et la
  lecture du registre des veilleurs.
- Jeanne Vasseur, greffière du port. Elle reconnaît avoir signé la radiation du
  12 novembre 1986 sur un ordre téléphonique de la capitainerie. Elle ne sait
  pas où se trouvait Étienne et n'a pas conservé l'ordre oral.
- Huit indices documentaires : registre de radiation, note de service, cachet de
  la capitainerie, bordereau de douane, liste des navires, lettre de rappel,
  photographie du quai et registre des absences.
- Trois gestes finaux : rendre la radiation publique, la laisser dans les
  archives ou la remettre à Émile sans la lire. Ce dernier exige la rencontre
  d'Émile et reste sinon visible, désactivé, avec sa raison.
- Objectif post-jeu « Le registre des absents », deux illustrations d'indice,
  deux vues de lieu et deux boucles AudioGen.

## Décisions

- La radiation est signée par une greffière, pas par Marie ni par un juge. Le
  nom de la personne qui a donné l'ordre reste hors du registre : l'acte est
  authentique, son auteur humain ne l'est pas.
- La caisse de cartes et de registres quitte l'île le 13 novembre 1986. Le
  passager de La Mouette porte un prénom raturé : il peut être Étienne ou un
  autre Moreau, et rien ne permet de trancher.
- La lettre de rappel prouve que le port a écrit à Étienne après l'avoir radié.
  L'administration ne savait donc pas où le joindre.
- Le registre des absences porte la mention « revenu en 1988 » en face d'un
  autre nom. C'est la preuve que la radiation n'équivaut pas à une mort.
- Les quatre scènes ont des coordonnées nulles : elles ne changent ni les
  dix-huit marqueurs, ni les compteurs de carte, ni `check-touch`.

## Preuves

- 175 tests Vitest, 19 fichiers, dont dix tests dédiés au registre des absents.
- 55 E2E Playwright locaux, dont trois parcours de la radiation et un audit de
  contraste axe-core sur les quatre nouvelles scènes.
- `pnpm typecheck`, `pnpm content:validate`, `pnpm ci:verify` et `pnpm build`.
- Tesseract français : aucun mot lisible sur les quatre nouvelles images. La vue
  du quai renvoie seulement des marques isolées dues au gréement et aux oiseaux.
- Deux boucles AudioGen de 28 secondes, seeds 1986 et 1987, normalisées entre
  -18 et -18,5 LUFS, encodées en MP3 64 kbit/s.
- Le contrôle de contenu compte désormais les signaux des objectifs post-jeu
  comme des drapeaux consommés, au lieu d'exiger une déclaration terminale
  artificielle.

## Déploiement

- Source : commit `d650c4b`, CI GitHub verte `48144944587`.
- Build plateforme : commit `05c204a`, déploiement Coolify 2761.
- Production : HTTP 200, hash `122f903445ce9acb`, version 2.13.0 servie.
- 55 E2E de production verts, dont les trois gestes de la radiation.
- Lighthouse production sur le titre : performance 0,97, accessibilité 1,00,
  bonnes pratiques 1,00, SEO 1,00, CLS 0,000, LCP 2,6 s.
- `check-touch` 13/13, `check-a11y` 0 commande sans nom, `check-prod` 342
  contrôles et 88 pages, `check-save-resilience` 2 clés, `platform-smoke` 92
  applications, `check-ocr-names` 207 images, garde-fous de dépôt à 0.

## Limites

- Aucun appareil réel. Les nouvelles scènes sont vérifiées en 320, 390, 1024,
  1440 et 1920 px, au clavier et par axe-core.
- Les deux boucles n'ont pas été écoutées sur appareil réel. L'absence de voix
  n'a pas été confirmée par transcription.
- Le sort d'Étienne reste ouvert : le chapitre explique le geste administratif,
  pas la destination personnelle.
