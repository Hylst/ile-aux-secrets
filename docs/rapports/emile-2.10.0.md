# Rapport 2.10.0 : Émile et la maison

Date : 8 décembre 2026. Étape B du grand arc, lot 4 du plan d'enrichissement.

## Livré

- Deux scènes de post-jeu dans le village : `maison_emile_seuil` et
  `maison_emile`.
- Deux lettres croisées, datées du 3 mars 1963 et du 3 mars 1987.
- Trois issues : poser les registres sur la table, raconter une version
  apaisée, ou repartir sans le voir.
- Un portrait d'Émile âgé, deux fonds peints, deux illustrations de lettres et
  la boucle intimiste `maison-emile.mp3`.
- Trois indices : `lettre_marie_emile`, `lettre_emile_marie` et
  `emile_rencontre`, avec une variante de la fiche d'Émile après la rencontre.

## Récit et structure

Le village gagne une route de post-jeu, visible seulement après une première
fin. Le seuil est accessible à tous les joueurs qui ont terminé une première
fois. Il montre la maison de famille à la tombée du jour, une enveloppe sur le
seuil et une fenêtre allumée. Émile n'apparaît pas dans cette scène.

La cuisine n'est accessible que si `acte_naissance_emile` a été trouvé. Le
joueur peut alors parler à Émile, lire sa lettre à Marie et choisir quoi
raconter. Sans l'acte, le bouton « Frapper et entrer » reste visible, désactivé,
avec la raison annoncée ; le joueur peut lire l'enveloppe et repartir.

Les deux lettres partagent le 3 mars, à vingt-quatre ans d'écart. Marie écrit
pour les vingt-cinq ans d'Émile et lui demande d'ouvrir la boîte de cartes ce
jour-là. Émile écrit le jour de ses vingt-cinq ans, après avoir attendu. Ni
l'une ni l'autre ne dit si Marie est venue, partie ou morte, et aucune ne nomme
le père. Le doute reste la matière du récit.

Les trois issues écrivent une entrée « Ce que je choisis de raconter » dans les
événements du journal. Elles ne touchent ni à `gameCompleted`, ni à
`completedEndingId`, ni à `endingHistory`. La fin obtenue reste acquise.

## Médias

| Fichier | Sujet | Modèle | Seed |
| --- | --- | --- | ---: |
| `scenes/maison_emile_seuil_scene.webp` | maison au crépuscule, fenêtre éclairée et enveloppe sur le seuil | `qwen-image-21-uc-sdcpp` | 402 |
| `scenes/maison_emile_scene.webp` | cuisine, Émile âgé à la table, deux tasses et boîte de cartes | `qwen-image-21-uc-sdcpp` | 403 |
| `characters/emile_age_portrait.webp` | recadrage carré du visage d'Émile | recadrage de 403 | - |
| `clues/lettre_marie_emile.webp` | enveloppe scellée sur le seuil | `qwen-image-21-uc-sdcpp` | 404 |
| `clues/lettre_emile_marie.webp` | lettre ancienne sur la table de cuisine | `qwen-image-21-uc-sdcpp` | 405 |

Les images ont été produites avec `wainsfw`, 1024 x 1024, 20 steps, guidance
2.5, WebP qualité 86. Le serveur Qwen déjà chargé a été réutilisé pour éviter
un second modèle en VRAM. Les prompts excluent les visages sur la maison et les
lettres, et le lettrage lisible partout. Tesseract en français ne relève aucun
mot sur les cinq images ; le seuil renvoie seulement des marques de ponctuation
sur un détail de pierre.

`maison-emile.mp3` est une boucle synthétique de 28 secondes, texture `hearth`,
seed 331, produite par `scripts/generate-audio-assets.mjs`. Le script régénère
les pistes historiques à l'identique : les fichiers existants n'ont pas changé.

## Tests

- 135 tests Vitest, dont 8 dans `lib/lot4-emile.test.ts`.
- 38 E2E Playwright, dont 5 dans `e2e/emile-maison.spec.ts` : les trois
  issues, le seuil sans acte, le journal, le rechargement, le retour à la carte
  et 320 px.
- `pnpm ci:verify` vert, `pnpm build` vert.
- Tesseract français sans mot lisible sur les cinq images.
- Captures 1440 et 320 px du seuil, de la cuisine et du carnet.

## Décisions

- La maison est un post-jeu en deux scènes : le seuil lisible sans acte, la
  cuisine et Émile avec l'acte.
- Les dates des deux lettres se répondent sans se confirmer.
- Les trois issues passent par le journal plutôt que par une modification de la
  fin obtenue.
- Le portrait d'Émile âgé est un recadrage de la cuisine, pour garder le même
  visage que la scène.

## Correctif 2.10.1

Le test 320 px a montré que la scène suivante conservait le défilement de la
précédente : le seuil s'ouvrait à 344 px du haut après un choix pris en bas du
village. `SceneView` remonte son conteneur à zéro à chaque changement de zone.
Le test vérifie le seuil et la cuisine dès l'entrée, avant le clic sur le texte
qui passe la machine à écrire. Le correctif ne change ni le contenu, ni les
médias, ni les choix.

## Limites

- Aucun iPhone ou Android réel. La vérification tactile reste automatisée.
- Émile est interprété par une image générée, pas par une voix ni un acteur.
- Un joueur qui n'a pas l'acte de naissance ne peut pas lire la lettre d'Émile
  avant d'avoir trouvé l'acte et de revenir.
- Le contraste reste le seul écart Lighthouse connu, prévu pour la vague 6.

## Production

- Version 2.10.0, déployée en 2742, hash `ab027402544e04e6`.
- Correctif 2.10.1 déployé en 2744, hash `714f186a11762a6b`.
