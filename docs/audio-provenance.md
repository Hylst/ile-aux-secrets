# Provenance audio

Les musiques et effets de L'Île aux Secrets sont générés localement. Les
vingt-huit boucles synthétiques et les dix effets viennent de
`scripts/generate-audio-assets.mjs`, avec `@breezystack/lamejs`. Les dix
boucles AudioGen (`cale-1782.mp3`, `carre-capitaine.mp3`,
`chambre-cartes.mp3`, `greffe.mp3`, `quai.mp3`, `maison-atelier.mp3`,
`archives-publiques.mp3`, `audience.mp3`, `derniere-maree.mp3` et
`quai-final.mp3`) viennent de Stable Audio 3, avec des seeds documentés. Aucun échantillon, boucle ou
enregistrement tiers n'est utilisé.

- Licence du code et des rendus : AGPL-3.0-or-later pour le projet ; les dix
  rendus Stable Audio 3 suivent la Stability AI Community License.
- Commande de régénération des boucles synthétiques : `pnpm audio:generate`.
  Les dix boucles AudioGen ne sont pas reproduites par ce script.
- Les fichiers synthétiques existants sont déterministes : les seeds et les
  textures produisent les mêmes octets tant que le renderer n'est pas modifié.
- Les 38 boucles sont dans `public/audio/music/`, les 10 effets dans
  `public/audio/sfx/`. Toutes sont encodées en MP3 22 050 Hz, stéréo,
  64 kbit/s. Les dix boucles AudioGen ont été normalisées entre -18 et
  -18,7 LUFS.

## Boucles d'ambiance

| Fichier | Zone | Seed | Texture | Durée |
| --- | --- | ---: | --- | ---: |
| `title-theme.mp3` | écran titre | 251 | beacon | 24,00 s |
| `onboarding-voyage.mp3` | introduction et carte | 11 | surf | 26,07 s |
| `shoreline.mp3` | Plage du Naufrage | 23 | surf | 28,06 s |
| `epave.mp3` | Ventre de l'Épave | 131 | hull | 28,06 s |
| `woodland.mp3` | Forêt Maudite | 37 | leaves | 28,06 s |
| `glade.mp3` | Clairière Ancienne | 41 | glade | 28,06 s |
| `cavern.mp3` | Grotte des Murmures | 53 | cavern | 28,06 s |
| `ruins.mp3` | Village Abandonné | 67 | ruins | 28,06 s |
| `highlands.mp3` | Montagne du Crâne | 71 | wind | 28,06 s |
| `montagne-climax.mp3` | Montagne, deux énigmes résolues | 263 | storm | 28,06 s |
| `cove.mp3` | Crique des Lanternes | 83 | cove | 28,06 s |
| `ancres.mp3` | Cimetière des Ancres | 139 | chains | 28,06 s |
| `phare.mp3` | Phare des Veilleurs | 151 | beacon | 28,06 s |
| `sanctuaire.mp3` | Sanctuaire des Marées | 157 | basalt | 28,06 s |
| `cabane.mp3` | Cabane du Cartographe | 167 | paper | 28,06 s |
| `lagune.mp3` | Lagune des Échos | 179 | underwater | 28,06 s |
| `jardin.mp3` | Jardin des Lucioles | 163 | fireflies | 28,06 s |
| `radio.mp3` | Station Radio des Veilleurs | 173 | radio | 28,06 s |
| `observatoire-jour.mp3` | Observatoire des Marées | 181 | brass | 28,06 s |
| `observatory.mp3` | Observatoire de Nuit | 101 | stars | 28,06 s |
| `archives.mp3` | Archives Maritimes | 97 | paper | 28,06 s |
| `chapel.mp3` | Chapelle des Mémoires | 113 | water | 28,06 s |
| `epilogue-tresor.mp3` | Fin Trésor découvert | 229 | water | 28,06 s |
| `epilogue-secret.mp3` | Fin Explorateur accompli | 233 | stars | 28,06 s |
| `epilogue-depart.mp3` | Fin Départ sans trésor | 239 | surf | 28,06 s |
| `cale-1782.mp3` | Cale de 1782 | 1782 | AudioGen, coque inondée | 28,00 s |
| `carre-capitaine.mp3` | Carré du Capitaine | 1783 | AudioGen, bois, compas, papier | 28,00 s |
| `chambre-cartes.mp3` | Chambre des Cartes | 1784 | AudioGen, gouttes, cartes, laiton | 28,00 s |
| `chapelle-basse.mp3` | Chapelle Basse | 277 | water | 28,06 s |
| `epilogue-passeuse.mp3` | Fin La Passeuse | 281 | water | 28,06 s |
| `maison-emile.mp3` | Maison d'Émile | 331 | hearth | 28,06 s |

La texture `hearth` a été ajoutée au générateur pour la 2.10.0 : un souffle
doux, un bourdonnement lent et une respiration de feu. La boucle est
synthétique et déterministe ; elle ne vient pas d'AudioGen.

## Effets sonores

| Fichier | Usage | Seed | Durée |
| --- | --- | ---: | ---: |
| `ui-click.mp3` | clic d'interface | 149 | 0,18 s |
| `item-discovery.mp3` | objet trouvé | 163 | 1,15 s |
| `clue-reveal.mp3` | indice découvert | 269 | 1,05 s |
| `zone-unlock.mp3` | zone ou énigme résolue | 179 | 1,45 s |
| `scene-transition.mp3` | changement de scène | 191 | 0,72 s |
| `journal-page.mp3` | ouverture du journal | 197 | 0,34 s |
| `error-thud.mp3` | action refusée | 211 | 0,32 s |
| `victory-chime.mp3` | fin et victoire | 227 | 2,20 s |
| `radio-static.mp3` | amorce de radio, souffle et crackle | 293 | 1,67 s |
| `lagoon-breath.mp3` | souffle de lagune, eau et bulles | 307 | 2,66 s |

## Boucles AudioGen de la cale

Les trois boucles de la 2.8.2 ont été générées le 7 décembre 2026 avec le modèle
Stable Audio 3 Small-SFX, 28 secondes, 8 steps, encodage Q8_0, sur une RTX 5070
8 Go. Les prompts et les seeds sont conservés dans
`docs/audio-provenance/` (`*.wav.provenance.json`). Les rendus ont été
normalisés à -18 LUFS puis encodés en MP3 64 kbit/s. Aucune parole ni voix
n'est demandée. Le contrôle de transcription locale n'a pas été mené à terme :
l'absence de voix reste à confirmer à l'écoute sur appareil réel.

| Fichier | Prompt | Seed |
| --- | --- | ---: |
| `cale-1782.mp3` | coque inondée, bois qui craque, eau contre les membrures, chaîne lointaine, drone bas | 1782 |
| `carre-capitaine.mp3` | cabine du capitaine, bois qui craque, compas de laiton, papier sec, bougie, mer lointaine | 1783 |
| `chambre-cartes.mp3` | salle des cartes basse, gouttes sur la pierre, rouleaux de cartes, résonance de laiton, marée lointaine | 1784 |

## Narration

Les six MP3 de narration de `public/audio/voice/` viennent de Piper, voix
`fr_FR-upmc-medium`, locuteur 0, encodés en 128 kbit/s et normalisés à
-16 LUFS. Ils ne sont pas régénérés par `pnpm audio:generate`.

## Voix des fiches d'indice

Les trois voix de la 2.9.0 sont des prises Piper locales, documentées dans
`docs/voix-casting.md`. Le modèle `fr_FR-upmc-medium` contient deux locuteurs :
le locuteur 0, féminin, sert à la narration ; le locuteur 1, masculin, sert à
Étienne et au gardien. Marie utilise `fr_FR-siwis-medium`, voix féminine
distincte. Les prises sont mono, 44,1 kHz, MP3 128 kbit/s, normalisées à
-16 LUFS. Aucune voix réelle n'est clonée.

Commandes de production, depuis un dossier temporaire hors dépôt :

```bash
python -m piper.download_voices fr_FR-upmc-medium fr_FR-siwis-medium --download-dir piper-voices

piper.exe -m piper-voices/fr_FR-upmc-medium.onnx \
  -c piper-voices/fr_FR-upmc-medium.onnx.json \
  -i etienne.txt -f raw/etienne.wav -s 1 \
  --length-scale 1.02 --sentence-silence 0.35

ffmpeg -y -i raw/etienne.wav \
  -af "highpass=f=280,lowpass=f=3300,acompressor=threshold=-20dB:ratio=3:attack=5:release=90,volume=6dB,alimiter=limit=0.95,adelay=700|700,loudnorm=I=-16:TP=-2:LRA=7" \
  -ar 44100 -ac 1 etienne.wav

ffmpeg -y -i etienne.wav -codec:a libmp3lame -b:a 128k -ar 44100 -ac 1 etienne-radio.mp3
```

| Fichier | Voix | Texte | Durée | Loudness | SHA-256 |
| --- | --- | --- | ---: | ---: | --- |
| `etienne-radio.mp3` | upmc, locuteur 1 | message attribué à Étienne | 10,93 s | -16,0 LUFS | `2b78ad81f7a4c2df...` |
| `lagune-porte.mp3` | upmc, locuteur 1, hauteur -6 % | gardien sous la porte noyée | 5,38 s | -16,0 LUFS | `6a9c76701fab1f9c...` |
| `marie-cloche.mp3` | siwis, locuteur 0 | voix attribuée à Marie | 5,74 s | -16,1 LUFS | `8db99b7abedf3d54...` |

Les deux effets d'amorce sont produits par
`scripts/generate-audio-assets.mjs` : `radio-static.mp3` (seed 293) et
`lagoon-breath.mp3` (seed 307). Ils sont joués avec le début de la prise
correspondante, à 50 % du volume, et respectent la case « effets sonores ».
Les transcriptions Whisper locales sont correctes pour les trois prises après
réglage de l'écho de la lagune.


## Boucles du registre des absents 2.13.0

Deux boucles ont été générées le 8 décembre 2026 avec Stable Audio 3 Small-SFX,
28 secondes, 8 steps, Q8_0, sur une RTX 5070 8 Go. Elles ont été normalisées à
-18 LUFS (quai) et -18,5 LUFS (greffe), puis encodées en MP3 64 kbit/s,
22 050 Hz, stéréo. Les prompts et seeds sont dans
`docs/audio-provenance/greffe.wav.provenance.json` et
`docs/audio-provenance/quai.wav.provenance.json`. Aucune parole ni voix n'est
demandée.

| Fichier | Zone | Prompt | Seed | Loudness |
| --- | --- | --- | ---: | ---: |
| `greffe.mp3` | Greffe maritime et capitainerie | pluie sur les vitres, horloge, pages, lampe de laiton, corne lointaine, bois qui craque | 1986 | -18,5 LUFS |
| `quai.mp3` | Quai des lettres | eau contre la pierre, mouettes, cordages, coque, corne douce, pas sur les pavés | 1987 | -18,0 LUFS |


## Boucle de l'atelier 2.14.0

`maison-atelier.mp3` a été générée le 8 décembre 2026 avec Stable Audio 3
Small-SFX, 28 secondes, 8 steps, Q8_0, seed 1962, sur une RTX 5070 8 Go. Elle a
été normalisée à -18,7 LUFS, puis encodée en MP3 64 kbit/s, 22 050 Hz, stéréo.
Le prompt et la seed sont dans
`docs/audio-provenance/maison-atelier.wav.provenance.json`. Aucune parole n'est
demandée.


## Boucles du procès des cartes 2.15.0

Deux boucles ont été générées le 8 décembre 2026 avec Stable Audio 3 Medium,
30 secondes, 8 steps, Q8_0, sur une RTX 5070 8 Go. Elles ont été normalisées à
-18,3 LUFS (archives) et -17,8 LUFS (audience), puis encodées en MP3 64 kbit/s,
22 050 Hz, stéréo. Les prompts et seeds sont dans
`docs/audio-provenance/archives-publiques.wav.provenance.json` et
`docs/audio-provenance/audience.wav.provenance.json`. Aucune parole ni voix
n'est demandée.

| Fichier | Zone | Prompt | Seed | Loudness |
| --- | --- | --- | ---: | ---: |
| `archives-publiques.mp3` | Archives publiques et bureau de la conservatrice | papier, poussière, drone chaud, horloge lointaine, bourdonnement de laiton | 2151 | -18,3 LUFS |
| `audience.mp3` | Salle d'audience et cour de la capitainerie | cordes basses tenues, pulsation de bois, vent du port par les hautes fenêtres | 2152 | -17,8 LUFS |

## Boucles de la dernière marée 2.16.0

Deux boucles ont été générées le 9 décembre 2026 avec Stable Audio 3 Medium,
30 secondes, 8 steps, Q8_0, sur une RTX 5070 8 Go. Elles ont été normalisées à
-18,2 LUFS, puis encodées en MP3 64 kbit/s, 22 050 Hz, stéréo. Les prompts et
seeds sont dans `docs/audio-provenance/derniere-maree.wav.provenance.json` et
`docs/audio-provenance/quai-final.wav.provenance.json`. Aucune parole ni voix
n'est demandée.

| Fichier | Zone | Prompt | Seed | Loudness |
| --- | --- | --- | ---: | ---: |
| `derniere-maree.mp3` | Plage au petit matin | musique ambiante calme à l'aube, vagues douces sur le sable, cordes basses chaudes, piano épars, 60 BPM | 2161 | -18,2 LUFS |
| `quai-final.mp3` | Quai, dernière marée | musique d'adieu calme, marée contre la pierre, violoncelle bas, cloche lointaine, 54 BPM | 2162 | -18,2 LUFS |
