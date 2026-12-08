# Fiches de casting des voix

Version 2.9.0, 8 décembre 2026. Les trois prises sont locales, générées avec
Piper, puis traitées avec ffmpeg. Aucune voix réelle n'est clonée. La mention
« voix générées par IA » est portée par les crédits du jeu.

## Décision de casting

Le plan prévoyait `fr_FR-upmc-medium` pour les trois voix. La mesure de hauteur
a montré que ce modèle contient deux locuteurs : le locuteur 0 est féminin
(environ 225 Hz de F0 médiane) et le locuteur 1 est masculin (environ 128 Hz).
Le locuteur 0 sert déjà à la narration des quatre slides d'introduction. Pour ne
pas donner une voix féminine à Étienne, les deux prises masculines utilisent le
locuteur 1. Marie utilise `fr_FR-siwis-medium`, voix féminine distincte de la
narratrice, pour que l'écoute ne confonde pas les deux rôles.

Cette décision est consignée dans `docs/suivi-grand-arc.md`.

| Voix | Modèle | Locuteur | F0 médiane mesurée | Rôle |
| --- | --- | --- | ---: | --- |
| Étienne radio | `fr_FR-upmc-medium` | 1 | 131 Hz | message attribué, radio |
| Gardien de la lagune | `fr_FR-upmc-medium` | 1 | 130 Hz | écho sous la porte noyée |
| Marie sous la cloche | `fr_FR-siwis-medium` | 0 | 200 Hz | réponse de la chapelle |

## Étienne radio

- Fichier : `public/audio/voice/etienne-radio.mp3`
- Durée : 10,93 s. Loudness : -16,0 LUFS. Encodage : MP3 mono 44,1 kHz,
  128 kbit/s. SHA-256 : `2b78ad81f7a4c2df...`
- Texte exact : « Le gardien ne doit pas être sauvé contre son gré. La montagne
  ouvrira le passage, mais seule la vérité décidera de la sortie. Choisis avec
  soin. »
- Direction : voix posée, un peu fatiguée, débit naturel. La radio coupe les
  aigus et les graves, avec une compression légère et un souffle local.
- Traitement : `highpass=280`, `lowpass=3300`, compression 3:1, +6 dB avant
  limiteur, 0,7 s de silence au début. Effet `radio-static.mp3` joué avec le
  début de la prise, jamais en autoplay.
- Transcription Whisper : correcte, « Choisis » est reconnu.

## Gardien de la lagune

- Fichier : `public/audio/voice/lagune-porte.mp3`
- Durée : 5,38 s. Loudness : -16,0 LUFS. Encodage : MP3 mono 44,1 kHz,
  128 kbit/s. SHA-256 : `6a9c76701fab1f9c...`
- Texte exact : « Le gardien n'est pas prisonnier. Il est celui qui dit non. »
- Direction : même timbre que la radio, plus lent, comme une voix qui remonte
  sous l'eau. La réverbération reste lisible, sans masquer les mots.
- Traitement : hauteur abaissée de 6 %, lowpass à 1800 Hz, deux échos courts
  (50 ms et 110 ms), 0,9 s de silence au début. Effet `lagoon-breath.mp3` joué
  avec le début de la prise.
- Transcription Whisper : correcte après réglage de l'écho.

## Marie sous la cloche

- Fichier : `public/audio/voice/marie-cloche.mp3`
- Durée : 5,74 s. Loudness : -16,1 LUFS. Encodage : MP3 mono 44,1 kHz,
  128 kbit/s. SHA-256 : `8db99b7abedf3d54...`
- Texte exact : « Nous t'avons entendu. Maintenant, choisis ce que le monde
  mérite de savoir. »
- Direction : voix de femme adulte, calme, un peu sourde, avec l'écho de la
  chapelle. Elle ne doit pas paraître menaçante.
- Traitement : highpass à 120 Hz, lowpass à 7000 Hz, deux échos (45 ms et
  95 ms), 0,9 s de silence au début. Aucun effet de cloche n'est ajouté : la
  cloche est déjà dans l'ambiance de la scène.
- Transcription Whisper : correcte.

## Commandes de production

Les modèles ont été téléchargés dans un dossier temporaire, hors du dépôt :

```bash
python -m piper.download_voices fr_FR-upmc-medium fr_FR-siwis-medium --download-dir piper-voices
```

Les prises brutes sont générées avec `piper.exe`, puis traitées avec ffmpeg.
Les commandes complètes et les seeds des deux effets sont dans
`docs/audio-provenance.md`.

## Correctif visuel 2.9.1

Le titre du carnet sonore est placé sous la vignette d'onde, et la vignette
est masquée en dessous de 640 px. Les captures 1440 et 320 px ont été revues
après le correctif. Déploiement 2740, hash `cd089993969b8868`.

## Règles de lecture

- Aucune lecture automatique : le bouton est le seul déclencheur.
- Le volume suit le réglage du jeu, sans dépasser 95 % pour la voix et 50 %
  pour l'effet d'amorce.
- Les effets d'amorce respectent la case « effets sonores ».
- La pause conserve la position ; la reprise continue au même endroit.
- La lecture s'arrête quand la fiche, l'onglet ou le journal est quitté.
- La transcription reste visible en permanence, y compris quand la lecture est
  en pause.
- Une seule voix peut être lue à la fois : démarrer une prise coupe la
  précédente.

## Vérification

- `lib/voice-catalog.test.ts` vérifie les trois fichiers, leurs tailles, les
  liens avec les fiches d'indice et l'absence de tiret cadratin.
- `e2e/audio-voices.spec.ts` vérifie la lecture, la pause, la reprise, l'arrêt
  à la fermeture, le volume à zéro, le nom accessible, la cible de 44 px et
  les requêtes réseau des effets `radio-static.mp3` et `lagoon-breath.mp3`.
- `deploy/check-touch.mjs` rejoue la lecture, la pause et l'arrêt au doigt sur
  la production.
- La vignette `public/assets/images/ui/onde-sonore.webp` est générée avec
  Pillow, sans texte. Tesseract en français ne doit rien y détecter.
