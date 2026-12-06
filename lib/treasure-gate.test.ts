import { describe, expect, it } from "vitest"
import { formatMissingEvidence, getTreasureGateMissing } from "./treasure-gate"

const complete = {
  inventory: ["medaillon", "carte_montagne"],
  discoveredZones: ["plage", "foret", "clairiere", "grotte", "village", "montagne"],
  flags: ["fresque_observee", "initiales_dechiffrees"],
  currentZoneId: "montagne",
}

describe("porte du sommet", () => {
  it("laisse passer un parcours qui relie les preuves", () => {
    expect(getTreasureGateMissing(complete)).toEqual([])
  })

  it("nomme les preuves manquantes sans consommer le hotspot", () => {
    const missing = getTreasureGateMissing({
      ...complete,
      inventory: ["medaillon"],
      discoveredZones: ["plage", "montagne"],
      flags: ["fresque_observee"],
    })
    expect(missing).toContain("le fragment de carte de la montagne")
    expect(missing).toContain("la Forêt Maudite")
    expect(missing).toContain("les initiales de la Forêt")
    expect(missing).not.toContain("la Montagne du Crâne")
  })

  it("accepte la montagne comme zone courante sans visite antérieure", () => {
    const missing = getTreasureGateMissing({ ...complete, discoveredZones: complete.discoveredZones.filter((zone) => zone !== "montagne") })
    expect(missing).toEqual([])
  })

  it("formate une liste lisible", () => {
    expect(formatMissingEvidence(["la carte", "la fresque"])).toBe("la carte et la fresque")
    expect(formatMissingEvidence(["la carte", "la fresque", "les initiales"])).toBe("la carte, la fresque et les initiales")
    expect(formatMissingEvidence([])).toBe("")
  })
})
