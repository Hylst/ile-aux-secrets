import { existsSync, statSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { voiceClips } from "./voice-catalog"
import { narrativeFlags } from "./flags"

function publicFile(relativeUrl: string): string {
  return fileURLToPath(new URL(`../public/${relativeUrl.replace(/^\.\//, "")}`, import.meta.url))
}

describe("catalogue des voix", () => {
  it("déclare les trois voix du lot 3 et leurs fichiers locaux", () => {
    expect(Object.keys(voiceClips).sort()).toEqual(["etienne-radio", "lagune-porte", "marie-cloche"])
    for (const clip of Object.values(voiceClips)) {
      expect(clip.src, clip.id).toMatch(/^\.\/audio\/voice\/[a-z0-9-]+\.mp3$/)
      expect(existsSync(publicFile(clip.src)), clip.src).toBe(true)
      expect(statSync(publicFile(clip.src)).size, clip.src).toBeGreaterThan(50_000)
      expect(clip.transcript.length, clip.id).toBeGreaterThan(30)
      expect(clip.attribution, clip.id).toContain("identité non confirmée")
      expect(clip.transcript).not.toMatch(/[\u2014\u2013]/)
      expect(clip.attribution).not.toMatch(/[\u2014\u2013]/)
      if (clip.sfx) {
        expect(existsSync(publicFile(clip.sfx)), clip.sfx).toBe(true)
        expect(statSync(publicFile(clip.sfx)).size, clip.sfx).toBeGreaterThan(1_000)
      }
    }
  })

  it("relie chaque voix à une fiche d'indice existante", () => {
    const linked = narrativeFlags.filter((flag) => flag.voiceId)
    expect(linked.map((flag) => flag.id).sort()).toEqual(["appel_chapelle", "message_radio", "voix_etienne"])
    for (const flag of linked) {
      expect(voiceClips[flag.voiceId!], flag.id).toBeDefined()
    }
  })

  it("conserve les phrases prononcées dans les textes du jeu", () => {
    expect(voiceClips["etienne-radio"].transcript).toContain("Le gardien ne doit pas être sauvé contre son gré")
    expect(voiceClips["etienne-radio"].transcript).toContain("Choisis avec soin")
    expect(voiceClips["lagune-porte"].transcript).toContain("Le gardien n'est pas prisonnier")
    expect(voiceClips["marie-cloche"].transcript).toContain("Nous t'avons entendu")
  })
})
