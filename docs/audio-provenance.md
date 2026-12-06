# Provenance audio

Les musiques et effets de L'Île aux Secrets sont générés localement par
`scripts/generate-audio-assets.mjs`, avec `@breezystack/lamejs`. Aucun
échantillon, boucle ou enregistrement tiers n'est utilisé. Les pistes sont
synthétisées à partir d'oscillateurs, de bruits filtrés et de phases seedées,
puis encodées en MP3 22 050 Hz, stéréo, 64 kbit/s.

- Licence du code et des rendus : AGPL-3.0-or-later, comme le projet.
- Commande de régénération : `pnpm audio:generate`.
- Les fichiers existants sont déterministes : les seeds et les textures
  produisent les mêmes octets tant que le renderer n'est pas modifié.
- Les 28 boucles sont dans `public/audio/music/`, les 8 effets dans
  `public/audio/sfx/`.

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
| `epave-1782.mp3` | Cale de 1782 | 271 | hull | 28,06 s |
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

## Narration

Les six MP3 de `public/audio/voice/` viennent de Piper, voix
`fr_FR-upmc-medium`, encodés en 128 kbit/s et normalisés à -16 LUFS. Ils ne
sont pas régénérés par `pnpm audio:generate`.
