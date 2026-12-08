import { existsSync, statSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { findAudioTrack } from "./audio-catalog"
import { gameMap } from "./game-data"

function publicFile(relativeUrl: string): string {
  return fileURLToPath(new URL(`../public/${relativeUrl.replace(/^\.\//, "")}`, import.meta.url))
}

describe("catalogue audio unique", () => {
  it("résout chaque piste de musique vers son fichier local", () => {
    for (const track of gameMap.audio_tracks) {
      const resolved = findAudioTrack(track.id)
      expect(resolved, track.id).toBe(track)
      expect(resolved!.url, track.id).toContain("./audio/")
      expect(existsSync(publicFile(resolved!.url)), track.id).toBe(true)
    }
  })

  it("résout les trois pistes historiquement absentes du service audio", () => {
    for (const trackId of ["ambiance_cale_1782", "ambiance_carre_capitaine", "ambiance_chambre_cartes", "ambiance_chapelle_basse", "ambiance_epilogue_passeuse"]) {
      const track = findAudioTrack(trackId)
      expect(track, trackId).toBeDefined()
      expect(statSync(publicFile(track!.url)).size, trackId).toBeGreaterThan(100_000)
    }
  })
})
