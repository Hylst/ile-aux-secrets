import { describe, expect, it } from "vitest"
import { chapterObjectives } from "./game-data"
import { postGameObjectives } from "./acts"
import { isObjectiveSignalMet, type ObjectiveState } from "./objectives"

function state(overrides: Partial<ObjectiveState> = {}): ObjectiveState {
  return {
    flags: [],
    cluesFound: [],
    discoveredZones: [],
    inventory: [],
    gameCompleted: false,
    completedEndingId: null,
    endingHistory: [],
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

  it("distingue une partie terminée d'une fin réellement inscrite", () => {
    const objective = chapterObjectives.consequences
    expect(objective.signals).toEqual(["partie_terminee", "fin_inscrite"])

    const onlyCompleted = objective.signals.map((signal) => isObjectiveSignalMet(signal, state({ gameCompleted: true })))
    expect(onlyCompleted).toEqual([true, false])

    const recorded = objective.signals.map((signal) => isObjectiveSignalMet(signal, state({
      gameCompleted: true,
      completedEndingId: "tresor_trouve",
      endingHistory: ["tresor_trouve"],
    })))
    expect(recorded).toEqual([true, true])
  })

  it("reconnaît une fin par son identifiant dans l'historique", () => {
    const recorded = state({
      gameCompleted: true,
      completedEndingId: "la_passeuse",
      endingHistory: ["tresor_trouve", "la_passeuse"],
    })
    expect(isObjectiveSignalMet("tresor_trouve", recorded)).toBe(true)
    expect(isObjectiveSignalMet("la_passeuse", recorded)).toBe(true)
    expect(isObjectiveSignalMet("la_passeuse", state({ gameCompleted: true, endingHistory: ["tresor_trouve"] }))).toBe(false)
  })

  it("ne coche pas les objectifs post-jeu sur la seule première fin", () => {
    const afterEnding = state({
      gameCompleted: true,
      completedEndingId: "tresor_trouve",
      endingHistory: ["tresor_trouve"],
    })
    const house = postGameObjectives.find((objective) => objective.id === "maison_emile")!
    expect(house.steps.length).toBe(house.signals.length)
    expect(house.signals.map((signal) => isObjectiveSignalMet(signal, afterEnding))).toEqual([false, false, false])

    const visited = state({
      ...afterEnding,
      discoveredZones: ["maison_emile_seuil"],
      flags: ["lettre_marie_emile", "emile_rencontre"],
    })
    expect(house.signals.map((signal) => isObjectiveSignalMet(signal, visited))).toEqual([true, true, true])

    const passeuse = postGameObjectives.find((objective) => objective.id === "passeuse")!
    expect(isObjectiveSignalMet(passeuse.signals[0], afterEnding)).toBe(false)
    expect(isObjectiveSignalMet(passeuse.signals[0], state({
      ...afterEnding,
      endingHistory: ["tresor_trouve", "la_passeuse"],
    }))).toBe(true)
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
