import { describe, expect, it } from "vitest"
import {
  createFreshGameState,
  getActiveSaveSlot,
  listSaveSlots,
  loadGameStateWithStatus,
  resetGameState,
  saveGameStateToSlot,
} from "./storage-service"
import { createLocalStorageSaveRepository } from "./save-repository"

function memoryStorage() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
    removeItem: (key: string) => { values.delete(key) },
    values,
  }
}

function setup() {
  const storage = memoryStorage()
  const repository = createLocalStorageSaveRepository(() => storage)
  return { storage, repository }
}

function stateWith(name: string, moves: number) {
  return {
    ...createFreshGameState(),
    currentView: "map" as const,
    playerName: name,
    totalMoves: moves,
    gameStartTime: Date.now() - 90_000,
  }
}

describe("deux emplacements de sauvegarde", () => {
  it("garde l'ancienne clé comme emplacement 1 et lit une sauvegarde sans emplacement actif", () => {
    const { storage, repository } = setup()
    storage.setItem("ile_aux_secrets_v2_save", JSON.stringify({ schemaVersion: 6, playerName: "Ancienne", currentView: "map" }))

    const loaded = loadGameStateWithStatus(repository)

    expect(loaded.state.playerName).toBe("Ancienne")
    expect(loaded.activeSlot).toBe(1)
    expect(getActiveSaveSlot(repository)).toBe(1)
  })

  it("écrit l'emplacement 2 sans toucher à l'emplacement 1", () => {
    const { repository } = setup()
    saveGameStateToSlot(stateWith("Camille", 12), 1, repository)
    saveGameStateToSlot(stateWith("Noé", 34), 2, repository)

    expect(getActiveSaveSlot(repository)).toBe(2)
    expect(loadGameStateWithStatus(repository).state.playerName).toBe("Noé")
    expect(listSaveSlots(repository).map((slot) => slot.metadata?.name)).toEqual(["Camille", "Noé"])
  })

  it("liste les deux emplacements avec leur nom, leur date et l'emplacement actif", () => {
    const { repository } = setup()
    saveGameStateToSlot(stateWith("Camille", 12), 1, repository)
    saveGameStateToSlot(stateWith("Noé", 34), 2, repository)

    const slots = listSaveSlots(repository)

    expect(slots).toHaveLength(2)
    expect(slots[0]).toMatchObject({ slot: 1, active: false, metadata: { name: "Camille", gameCompleted: false } })
    expect(slots[1]).toMatchObject({ slot: 2, active: true, metadata: { name: "Noé" } })
    expect(slots[1].metadata?.savedAt).toBeGreaterThan(0)
    expect(slots[1].metadata?.playtimeSeconds).toBeGreaterThanOrEqual(90)
  })

  it("réinitialise seulement l'emplacement actif", () => {
    const { repository } = setup()
    saveGameStateToSlot(stateWith("Camille", 12), 1, repository)
    saveGameStateToSlot(stateWith("Noé", 34), 2, repository)

    resetGameState(repository, 2)

    expect(listSaveSlots(repository)[0].metadata?.name).toBe("Camille")
    expect(listSaveSlots(repository)[1].metadata).toBeNull()
  })

  it("récupère le secours de l'emplacement 2 sans emprunter celui de l'emplacement 1", () => {
    const { storage, repository } = setup()
    saveGameStateToSlot(stateWith("Camille", 12), 1, repository)
    saveGameStateToSlot(stateWith("Noé", 20), 2, repository)
    saveGameStateToSlot(stateWith("Noé", 34), 2, repository)
    const backupKey = "ile_aux_secrets_v2_save:slot2:backup"
    expect(storage.values.has(backupKey)).toBe(true)
    storage.setItem("ile_aux_secrets_v2_save:slot2", "{pas-du-json")

    const loaded = loadGameStateWithStatus(repository)

    expect(loaded.status).toBe("recovering")
    expect(loaded.state.playerName).toBe("Noé")
    expect(loaded.state.totalMoves).toBe(20)
  })
})
