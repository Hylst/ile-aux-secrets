import { describe, expect, it } from "vitest"
import { CURRENT_SCHEMA_VERSION, loadGameStateWithStatus } from "./storage-service"
import type { SaveRepository } from "./save-repository"

function repository(primary: string | null, backup: string | null = null): SaveRepository {
  return {
    readPrimary: () => primary,
    readBackup: () => backup,
    writePrimary: () => {},
    writeBackup: () => {},
    removePrimary: () => {},
    removeBackup: () => {},
  }
}

function load(raw: unknown) {
  return loadGameStateWithStatus(repository(JSON.stringify(raw)))
}

describe("matrice de migration des sauvegardes", () => {
  // Chaque schéma ne porte que les champs de son époque. La migration doit
  // ajouter les suivants sans perdre les précédents.
  for (const version of [1, 2, 3, 4, 5, 6]) {
    it(`migre le schéma ${version} vers le schéma ${CURRENT_SCHEMA_VERSION}`, () => {
      const raw: Record<string, unknown> = {
        schemaVersion: version,
        currentView: "map",
        discoveredZones: ["plage"],
        unlockedZones: ["plage", "foret"],
        inventory: ["medaillon"],
        journalEntries: version >= 5 ? [{ id: "entry", text: "Indice ancien", timestamp: 1 }] : undefined,
      }
      if (version >= 2) raw.flags = ["message_bouteille_lu"]
      if (version >= 3) raw.endingHistory = ["depart_sans_tresor"]
      if (version >= 4) raw.chapterId = "verite"
      if (version >= 6) raw.hypotheses = {}

      const result = load(raw)

      expect(result.status).toBe("ready")
      expect(result.state.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
      expect(result.state.inventory).toEqual(["medaillon"])
      if (version >= 2) expect(result.state.flags).toContain("message_bouteille_lu")
      if (version >= 3) expect(result.state.endingHistory).toContain("depart_sans_tresor")
      expect(result.state.chapterId).toBe(version >= 4 ? "verite" : "arrivee")
      if (version >= 5) {
        expect(result.state.journalEntries[0]).toMatchObject({ id: "entry", category: "indice", status: "revele" })
      }
      expect(result.state.hypotheses).toEqual({})
    })
  }

  it("ramène une fin en cours sur la carte sans perdre l'historique", () => {
    const result = load({
      schemaVersion: 6,
      currentView: "ending",
      currentZone: "montagne",
      gameCompleted: true,
      completedEndingId: "tresor_trouve",
      endingHistory: ["tresor_trouve"],
      inventory: ["medaillon"],
    })

    expect(result.status).toBe("ready")
    expect(result.state.currentView).toBe("map")
    expect(result.state.currentZone).toBeNull()
    expect(result.state.gameCompleted).toBe(true)
    expect(result.state.completedEndingId).toBe("tresor_trouve")
    expect(result.state.endingHistory).toEqual(["tresor_trouve"])
  })

  it("récupère une sauvegarde de secours écrite avec l'ancien schéma", () => {
    const backup = JSON.stringify({ schemaVersion: 1, inventory: ["medaillon"], currentView: "map" })
    const result = loadGameStateWithStatus(repository("{pas-du-json", backup))

    expect(result.status).toBe("recovering")
    expect(result.state.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
    expect(result.state.inventory).toEqual(["medaillon"])
    expect(result.state.currentView).toBe("map")
  })
})
