# Provenance audio

Les musiques et effets de L'Île aux Secrets sont générés localement. Les
vingt-sept boucles historiques et les huit effets viennent de
`scripts/generate-audio-assets.mjs`, avec `@breezystack/lamejs`. Les trois
boucles de l'épave de 1782 (`cale-1782.mp3`, `carre-capitaine.mp3` et
`chambre-cartes.mp3`) viennent d'AudioGen, modèle Stable Audio 3 Small-SFX,
avec des seeds documentés. Aucun échantillon, boucle ou enregistrement tiers
n'est utilisé.

- Licence du code et des rendus : AGPL-3.0-or-later pour le projet ; les trois
  rendus Stable Audio 3 suivent la Stability AI Community License.
- Commande de régénération des boucles synthétiques : `pnpm audio:generate`.
  Les trois boucles AudioGen ne sont pas reproduites par ce script.
- Les fichiers synthétiques existants sont déterministes : les seeds et les
  textures produisent les mêmes octets tant que le renderer n'est pas modifié.
- Les 30 boucles sont dans `public/audio/music/`, les 8 effets dans
  `public/audio/sfx/`. Toutes sont encodées en MP3 22 050 Hz, stéréo,
  64 kbit/s. Les trois boucles AudioGen ont été normalisées à -18 LUFS.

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

Les six MP3 de `public/audio/voice/` viennent de Piper, voix
`fr_FR-upmc-medium`, encodés en 128 kbit/s et normalisés à -16 LUFS. Ils ne
sont pas régénérés par `pnpm audio:generate`.
