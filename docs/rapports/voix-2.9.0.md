# Rapport 2.9.0 : voix et carnet sonore

Date : 8 décembre 2026. Étape A du grand arc, lot 3 du plan d'enrichissement.

## Livré

- Trois voix Piper locales, documentées dans `docs/voix-casting.md` et
  `docs/audio-provenance.md`.
- Un lecteur réutilisable dans les fiches d'indice et dans le carnet sonore.
- Un onglet Voix dans le journal, avec transcriptions et mention d'incertitude.
- Deux effets d'amorce déterministes.
- Une vignette d'onde décorative sans texte.

## Voix

| Fichier | Rôle | Modèle | Durée | Loudness |
| --- | --- | --- | ---: | ---: |
| `etienne-radio.mp3` | message attribué à Étienne | `fr_FR-upmc-medium`, locuteur 1 | 10,93 s | -16,0 LUFS |
| `lagune-porte.mp3` | gardien sous la porte noyée | `fr_FR-upmc-medium`, locuteur 1, hauteur -6 % | 5,38 s | -16,0 LUFS |
| `marie-cloche.mp3` | voix attribuée à Marie | `fr_FR-siwis-medium` | 5,74 s | -16,1 LUFS |

Le modèle `fr_FR-upmc-medium` contient deux locuteurs. Le locuteur 0 est
féminin et sert à la narration ; le locuteur 1 est masculin. Marie utilise une
voix féminine distincte pour ne pas être confondue avec la narratrice. Cet écart
au plan est consigné dans `docs/suivi-grand-arc.md` et
`docs/plan-enrichissement.md`.

## Effets

- `radio-static.mp3`, seed 293, 1,67 s.
- `lagoon-breath.mp3`, seed 307, 2,66 s.
- Les deux sont produits par `scripts/generate-audio-assets.mjs`. Le script
  régénère les fichiers historiques à l'identique : les empreintes SHA-256 des
  fichiers existants n'ont pas changé.

## Interface

- `components/game/voice-player.tsx` : lecture, pause, reprise, progression,
  transcription permanente, volume du jeu, arrêt à la fermeture et une seule
  voix active à la fois.
- `components/game/journal-modal.tsx` : onglet Voix, compteur des voix
  découvertes, bandeau d'onde, mention « Voix attribuée, identité non
  confirmée » et lecteur dans les fiches d'indice concernées.
- `lib/voice-catalog.ts` : catalogue unique des trois prises.
- `lib/flags/index.ts` : liens entre les fiches `message_radio`, `voix_etienne`
  et `appel_chapelle` et leurs voix.

## Tests

- 127 tests Vitest, dont 3 pour le catalogue des voix.
- 33 E2E Playwright, dont 6 dédiés : lecture, pause, reprise, arrêt à la
  fermeture, volume à zéro, absence de révélation avant l'indice, 320 px,
  nom accessible, cible de 44 px et requêtes réseau des deux effets d'amorce.
- `pnpm ci:verify` vert.
- Transcription Whisper locale correcte pour les trois prises après réglage de
  l'écho de la lagune.
- Tesseract français sans texte sur la vignette d'onde.
- `deploy/check-touch.mjs` étendu à la lecture, la pause et l'arrêt au doigt.

## Correctif 2.9.1

La capture 1440 et la capture 320 ont montré que le titre « Carnet sonore »
se superposait aux barres d'onde. Le titre et le sous-titre sont désormais
placés sous la vignette, et la vignette est masquée en dessous de 640 px pour
laisser la place aux cartes de voix. Le correctif ne change ni les voix, ni les
transcriptions, ni les tests de lecture. Il est déployé en 2740, hash
`cd089993969b8868`.

## Limites

- Aucun iPhone ou Android réel.
- Les voix n'ont pas été validées par un auditeur humain dans cette session.
- La vignette d'onde est décorative, pas calculée sur les prises.
- Lighthouse n'est pas remesuré dans ce lot ; la vague 6 garde les contrastes.

## Production 2.9.0

- Source : `1d5e637`.
- Build de plateforme : `c795b35`.
- Déploiement : 2738.
- Version servie : 2.9.0.
- Hash de `index.html` : `c0e65aa58d0f3027`.
- Les trois MP3, les deux effets et la vignette répondent en 200.
- 33 E2E Playwright rejoués contre la production.
- `check-touch` 13/13 avec la voix, `check-a11y` 4 états, `check-prod` 342
  contrôles et 88 pages, `check-save-resilience` 2 clés et 0 exception,
  `platform-smoke` 92 applications, `check-ocr-names` 207 images, `check-assets`,
  `check-counts`, `check-lastmod`, `check-sources`, `check-docs`, `check-origins`,
  `check-archives` et `check-portal-filter` à 0.
- CI source verte : exécution `48042586309`.
