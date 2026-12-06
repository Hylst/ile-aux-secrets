import { describe, expect, it } from "vitest"
import { chapterObjectives } from "./game-data"
import { isObjectiveSignalMet, type ObjectiveState } from "./objectives"

function state(overrides: Partial<ObjectiveState> = {}): ObjectiveState {
  return {
    flags: [],
    cluesFound: [],
    discoveredZones: [],
    inventory: [],
    gameCompleted: false,
    ...overrides,
  }
}

describe("objectifs de chapitre", () => {
  it("reconnaît les scènes, drapeaux, indices et objets", () => {
    expect(isObjectiveSignalMet("plage", state({ discoveredZones: ["plage"] }))).toBe(true)
    expect(isObjectiveSignalMet("initiales_dechiffrees", state({ flags: ["initiales_dechiffrees"] }))).toBe(true)
    expect(isObjectiveSignalMet("trace_crane", state({ cluesFound: ["trace_crane"] }))).toBe(true)
    expect(isObjectiveSignalMet("medaillon", state({ inventory: ["medaillon"] }))).toBe(true)
    expect(isObjectiveSignalMet("medaillon", state())).toBe(false)
  })

  it("accomplit les étapes de l'acte I avec les bons signaux", () => {
    const objective = chapterObjectives.arrivee
    const done = objective.signals.map((signal) => isObjectiveSignalMet(signal, state({
      discoveredZones: ["interieur_epave"],
      flags: ["message_bouteille_lu", "carte_montagne_lue"],
    })))
    expect(done).toEqual([true, true, true])
  })

  it("accomplit les étapes de l'acte II après la rencontre d'Anselmo", () => {
    const objective = chapterObjectives.traces
    const done = objective.signals.map((signal) => isObjectiveSignalMet(signal, state({
      discoveredZones: ["foret"],
      flags: ["initiales_dechiffrees", "ermite_rencontre"],
    })))
    expect(done).toEqual([true, true, true])
  })

  it("accomplit les étapes de l'acte III avec la clairière, la fresque et le disque", () => {
    const objective = chapterObjectives.coeur
    const done = objective.signals.map((signal) => isObjectiveSignalMet(signal, state({
      discoveredZones: ["clairiere"],
      flags: ["fresque_observee", "constellation_lue"],
    })))
    expect(done).toEqual([true, true, true])
  })

  it("accomplit les étapes de l'acte IV avec le pacte, le village et la montagne", () => {
    const objective = chapterObjectives.verite
    const done = objective.signals.map((signal) => isObjectiveSignalMet(signal, state({
      flags: ["pacte_etienne"],
      discoveredZones: ["village", "montagne"],
    })))
    expect(done).toEqual([true, true, true])
  })

  it("marque l'épilogue comme accompli dès qu'une fin est atteinte", () => {
    const objective = chapterObjectives.consequences
    const done = objective.signals.map((signal) => isObjectiveSignalMet(signal, state({ gameCompleted: true })))
    expect(done).toEqual([true, true, true])
  })

  it("garde une étape non accomplie quand le signal manque", () => {
    const objective = chapterObjectives.verite
    const done = objective.signals.map((signal) => isObjectiveSignalMet(signal, state({
      flags: ["pacte_etienne"],
      discoveredZones: ["village"],
    })))
    expect(done).toEqual([true, true, false])
  })
})
