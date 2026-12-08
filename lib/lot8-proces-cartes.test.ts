import { describe, expect, it } from "vitest"
import { gameMap, journalCharacters, narrativeFlags, type Choice } from "./game-data"
import { gameReducer, initialState, type GameState } from "./game-context"
import { assertStateInvariant } from "./game-state/invariants"
import { checkChoice } from "./narrative-engine"
import { postGameObjectives } from "./acts"
import { documentPuzzles, documentSequenceResult, isDocumentPuzzleWellFormed } from "./puzzles/documentaires"
import { puzzleOutcomeFlags } from "./puzzles"

const newZoneIds = ["archives_publiques", "bureau_conservateur", "salle_audience", "cour_capitainerie"]
const newClueIds = ["inventaire_fonds_moreau", "registre_communications", "copie_marie_1961", "demande_musee_1986", "refus_famille_2004", "acte_notoriete"]

function zone(id: string) {
  const found = gameMap.zones.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`Zone absente: ${id}`)
  return found
}

function state(overrides: Partial<GameState> = {}): GameState {
  return { ...initialState, ...overrides, gameStartTime: 1 }
}

function authoredChoice(zoneId: string, target: string): Choice {
  const choice = zone(zoneId).scene.choices.find((candidate) => candidate.target === target)
  if (!choice) throw new Error(`Choix ${zoneId} vers ${target} introuvable`)
  return choice
}

function snapshot(overrides: Record<string, unknown> = {}) {
  return {
    inventory: [],
    flags: [],
    discoveredZones: [],
    choiceHistory: [],
    currentZoneId: "cour_capitainerie" as string | null,
    gameCompleted: true,
    ...overrides,
  }
}

describe("le procès des cartes, 2.15.0", () => {
  it("ajoute quatre scènes intérieures sans nouveau marqueur de carte", () => {
    for (const id of newZoneIds) {
      expect(zone(id).coords.width, id).toBe(0)
      expect(zone(id).coords.height, id).toBe(0)
    }
    expect(gameMap.zones.filter((entry) => (entry.coords.width ?? 0) > 0)).toHaveLength(18)
  })

  it("ouvre le chapitre depuis la capitainerie après la décision sur la radiation", () => {
    const choice = authoredChoice("maison_capitainerie", "archives_publiques")
    expect(choice.requires_completed_game).toBe(true)
    expect(checkChoice(choice, snapshot({ flags: [] }), gameMap).allowed).toBe(false)
    expect(checkChoice(choice, snapshot({ flags: ["radiation_choisie"] }), gameMap).allowed).toBe(true)
  })

  it("documente six indices dont deux illustrés", () => {
    for (const id of newClueIds) {
      expect(narrativeFlags.find((entry) => entry.id === id), id).toBeTruthy()
    }
    const illustrated = newClueIds.filter((id) => narrativeFlags.find((entry) => entry.id === id)?.image)
    expect(illustrated).toEqual(["inventaire_fonds_moreau", "refus_famille_2004"])
  })

  it("garde les deux énigmes documentaires jouables et testées", () => {
    expect(puzzleOutcomeFlags).toEqual(expect.arrayContaining(["enigme_dates_resolue", "enigme_cachets_resolue"]))
    for (const definition of Object.values(documentPuzzles)) {
      expect(isDocumentPuzzleWellFormed(definition), definition.id).toBe(true)
      expect(documentSequenceResult(definition, [])).toBe("partial")
      expect(documentSequenceResult(definition, [definition.solution[0]])).toBe("partial")
      expect(documentSequenceResult(definition, [definition.solution[0], definition.solution[1]])).toBe("partial")
      expect(documentSequenceResult(definition, definition.solution)).toBe("solved")
      expect(documentSequenceResult(definition, [definition.solution[1]])).toBe("wrong")
    }
    expect(documentPuzzles.dates.solution).toEqual(["inventaire", "copie", "communications"])
    expect(documentPuzzles.cachets.solution).toEqual(["port", "musee", "archives"])
  })

  it("propose trois verdicts exclusifs et une cinquième fin depuis la cour", () => {
    const verdicts = zone("cour_capitainerie").scene.choices.filter((choice) => choice.sets_flags?.includes("verdict_choisi"))
    expect(verdicts).toHaveLength(3)
    expect(new Set(verdicts.map((choice) => choice.id))).toEqual(new Set(["verdict_copies"]))
    expect(verdicts.map((choice) => choice.sets_flags).flat()).toEqual(expect.arrayContaining(["verdict_publie", "verdict_protege", "verdict_famille"]))
    for (const choice of verdicts) {
      expect(choice.once).toBe(true)
      expect(checkChoice(choice, snapshot({ flags: ["acte_notoriete", "enigme_cachets_resolue"], choiceHistory: ["verdict_copies"] }), gameMap).allowed).toBe(false)
      expect(checkChoice(choice, snapshot({ flags: ["acte_notoriete", "enigme_cachets_resolue"] }), gameMap).allowed).toBe(true)
    }
    const endingChoice = authoredChoice("cour_capitainerie", "le_dernier_veilleur")
    expect(endingChoice.action).toBe("ending")
  })

  it("inscrit la cinquième fin sans effacer les quatre autres", () => {
    const endingChoice = authoredChoice("cour_capitainerie", "le_dernier_veilleur")
    let current = state({
      view: "scene",
      currentZoneId: "cour_capitainerie",
      discoveredZones: newZoneIds,
      unlockedZones: newZoneIds,
      gameCompleted: true,
      completedEndingId: "la_passeuse",
      endingHistory: ["tresor_trouve", "explorateur_complet", "depart_sans_tresor", "la_passeuse"],
      flags: ["enigme_dates_resolue", "enigme_cachets_resolue", "acte_notoriete", "conservatrice_rencontree"],
    })
    current = gameReducer(current, { type: "APPLY_CHOICE", payload: endingChoice })
    current = gameReducer(current, { type: "NAVIGATE_TO_ENDING", payload: "le_dernier_veilleur" })
    expect(current.endingId).toBe("le_dernier_veilleur")
    expect(current.completedEndingId).toBe("le_dernier_veilleur")
    expect(current.endingHistory).toEqual(["tresor_trouve", "explorateur_complet", "depart_sans_tresor", "la_passeuse", "le_dernier_veilleur"])
    expect(() => assertStateInvariant(current)).not.toThrow()

    const blocked = gameReducer(state({
      currentZoneId: "cour_capitainerie",
      flags: ["acte_notoriete"],
    }), { type: "NAVIGATE_TO_ENDING", payload: "le_dernier_veilleur" })
    expect(blocked.gameCompleted).toBe(false)
    expect(blocked.notificationText).toBeTruthy()
  })

  it("ajoute l'objectif post-jeu du procès", () => {
    expect(postGameObjectives.find((entry) => entry.id === "proces_cartes")).toEqual({
      id: "proces_cartes",
      title: "Le procès des cartes",
      steps: ["Entrer dans les archives publiques", "Entendre la conservatrice", "Trancher sur les copies"],
      signals: ["archives_publiques", "conservatrice_rencontree", "verdict_choisi"],
    })
  })

  it("présente Hélène Vautier sans en faire une ennemie", () => {
    const helene = journalCharacters.find((character) => character.id === "helene_vautier")
    expect(helene).toBeTruthy()
    expect(helene?.known).toMatch(/ne les revendique pas/)
    expect(helene?.unknowns).toMatch(/n'a pas signé le refus/)
    expect(helene?.portrait).toBeUndefined()
  })

  it("garde les nouveaux textes sans tiret cadratin ni demi-cadratin", () => {
    const texts = newZoneIds.flatMap((id) => {
      const scene = zone(id).scene
      return [
        scene.text,
        scene.detailText ?? "",
        ...(scene.revisitDescriptions ?? []).map((entry) => entry.text),
        ...scene.choices.map((entry) => entry.text),
        ...(scene.hotspots ?? []).flatMap((hotspot) => [hotspot.name, hotspot.on_click?.text ?? ""]),
      ]
    })
    expect(texts.join(" ")).not.toMatch(/[—–]/)
  })
})
