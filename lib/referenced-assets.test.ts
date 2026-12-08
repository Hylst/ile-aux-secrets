import { existsSync, statSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { narrativeFlags } from "./flags"
import { gameConfig, gameMap, journalCharacters } from "./game-data"

function publicFile(relativeUrl: string): string {
  return fileURLToPath(new URL(`../public/${relativeUrl.replace(/^\.\//, "")}`, import.meta.url))
}

function expectLocalImage(relativeUrl: string, label: string): void {
  const path = publicFile(relativeUrl)
  expect(existsSync(path), `${label} : ${relativeUrl}`).toBe(true)
  expect(statSync(path).size, `${label} : ${relativeUrl}`).toBeGreaterThan(8_000)
}

describe("images référencées par le contenu", () => {
  it("fournit le fond de carte et les quatre slides d'introduction", () => {
    expectLocalImage(gameMap.background, "carte")
    for (const [index, slide] of gameConfig.intro_slides.entries()) {
      expectLocalImage(slide.image, `slide ${index + 1}`)
    }
  })

  it("fournit le fond de chaque scène et de chaque fin", () => {
    for (const zone of gameMap.zones) expectLocalImage(zone.scene.background, `scène ${zone.id}`)
    for (const ending of gameMap.endings) expectLocalImage(ending.scene.background, `fin ${ending.id}`)
  })

  it("fournit les icônes d'objets et les portraits des personnages", () => {
    for (const item of gameMap.items) expectLocalImage(item.icon, `objet ${item.id}`)
    for (const character of journalCharacters) {
      if (character.portrait) expectLocalImage(character.portrait, `portrait ${character.id}`)
    }
  })

  it("fournit l'illustration de chaque indice qui en déclare une", () => {
    for (const flag of narrativeFlags) {
      if (flag.image) expectLocalImage(flag.image, `indice ${flag.id}`)
    }
  })
})
