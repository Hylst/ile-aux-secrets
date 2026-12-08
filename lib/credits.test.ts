import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

const root = new URL("../", import.meta.url)
const credit = "Graphismes, voix et narration générés par IA, orchestrés / guidés par Geoffroy alias Hylst."

function read(relativePath: string): string {
  return readFileSync(new URL(relativePath, root), "utf8")
}

describe("crédits et transparence", () => {
  it("affiche la formule exacte sur l'écran titre et le menu pause", () => {
    for (const file of ["components/game/title-screen.tsx", "components/game/pause-menu.tsx"]) {
      expect(read(file), file).toContain(credit)
    }
  })

  it("garde la formule dans le README de la source", () => {
    expect(read("README.md")).toContain(credit)
  })
})
