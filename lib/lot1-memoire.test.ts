import { afterEach, describe, expect, it, vi } from "vitest"
import { existsSync, statSync } from "node:fs"
import { gameMap, journalCharacters, narrativeFlags, type Choice } from "./game-data"
import { ENDING_BADGES, formatEndingLabel, getPersonalizedEndingText } from "./ending-copy"
import { gameReducer, initialState, type GameState } from "./game-context"
import { assertStateInvariant } from "./game-state/invariants"
import { checkChoice } from "./narrative-engine"
import { CURRENT_SCHEMA_VERSION, loadGameStateWithStatus } from "./storage-service"

function state(overrides: Partial<GameState> = {}): GameState {
  return { ...initialState, ...overrides, gameStartTime: 1 }
}

function activateAuthoredHotspot(current: GameState, zoneId: string, hotspotId: string): GameState {
  const zone = gameMap.zones.find((candidate) => candidate.id === zoneId)
  const hotspot = zone?.scene.hotspots?.find((candidate) => candidate.id === hotspotId)
  if (!zone || !hotspot) throw new Error(`Hotspot ${hotspotId} introuvable dans ${zoneId}`)
  const requiredItemAvailable = !hotspot.required_item || current.inventory.includes(hotspot.required_item)
  const action = hotspot.required_item
    ? requiredItemAvailable ? hotspot.on_use : undefined
    : current.interactedHotspots.includes(hotspotId)
      ? hotspot.on_repeat_click
      : hotspot.on_first_click ?? hotspot.on_click
  if (!action) throw new Error(`Aucune action disponible pour ${hotspotId}`)
  let next: GameState = { ...current, currentZoneId: zoneId }
  next = gameReducer(next, { type: "INTERACT_HOTSPOT", payload: hotspotId })
  return gameReducer(next, { type: "APPLY_HOTSPOT_ACTION", payload: { hotspotId, action } })
}

function authoredChoice(zoneId: string, target: string): Choice {
  const zone = gameMap.zones.find((candidate) => candidate.id === zoneId)
  const choice = zone?.scene.choices.find((candidate) => candidate.target === target)
  if (!choice) throw new Error(`Choix ${zoneId} vers ${target} introuvable`)
  return choice
}

function snapshot(overrides: Record<string, unknown> = {}) {
  return {
    inventory: [] as string[],
    flags: [] as string[],
    discoveredZones: [] as string[],
    choiceHistory: [] as string[],
    currentZoneId: "plage" as string | null,
    gameCompleted: false,
    ...overrides,
  }
}

describe("lot 1, la mémoire des veilleurs", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("écrit les trois pages du livre de bord et la fiche du premier veilleur", () => {
    const pages = ["page_route_1782", "page_cargaison_1782", "page_marge_1782"]
    for (const pageId of pages) {
      const page = narrativeFlags.find((flag) => flag.id === pageId)
      expect(page, pageId).toBeDefined()
      expect(page?.observation.length, pageId).toBeGreaterThan(60)
      expect(page?.nextStep.length, pageId).toBeGreaterThan(20)
    }
    const route = narrativeFlags.find((flag) => flag.id === "page_route_1782")!
    expect(route.observation).toContain("1782")
    expect(route.observation).toContain("cartes")
    const keeper = journalCharacters.find((character) => character.id === "premier_veilleur")!
    expect(keeper.name).toContain("Yves Le Goff")
    expect(keeper.unknowns).toContain("Étienne")
    expect(keeper.clueIds).toEqual(expect.arrayContaining(pages))
  })

  it("distingue la cale, le carré, la chambre des cartes et la chapelle basse", () => {
    for (const zoneId of ["epave_1782", "carre_capitaine", "chambre_cartes", "chapelle_basse"]) {
      const zone = gameMap.zones.find((candidate) => candidate.id === zoneId)
      expect(zone, zoneId).toBeDefined()
      expect(zone?.scene.metadata?.schemaVersion).toBe(2)
      expect(zone?.scene.detailText?.trim(), zoneId).toBeTruthy()
      expect(zone?.scene.revisitDescriptions?.length, zoneId).toBeGreaterThan(0)
    }
    const ending = gameMap.endings.find((candidate) => candidate.id === "la_passeuse")
    expect(ending).toBeDefined()
    expect(ending?.condition.has_items).toContain("livre_bord_1782")
    expect(ending?.condition.visited_zones).toEqual(expect.arrayContaining(["epave_1782", "carre_capitaine", "chambre_cartes", "chapelle_basse"]))
    expect(ENDING_BADGES.la_passeuse).toBeDefined()
    expect(formatEndingLabel("la_passeuse")).toBe("La Passeuse")
  })

  it("garde la cale inaccessible avant la première fin", () => {
    const beach = gameMap.zones.find((zone) => zone.id === "plage")!
    const route = beach.scene.choices.find((choice) => choice.target === "epave_1782")!
    expect(route.requires_completed_game).toBe(true)
    expect(route.hideUntilAvailable).toBe(true)
    expect(checkChoice(route, snapshot(), gameMap).allowed).toBe(false)
    expect(checkChoice(route, snapshot({ gameCompleted: true }), gameMap).allowed).toBe(true)

    const locked = gameReducer(state({ currentZoneId: "plage", gameCompleted: false, unlockedZones: ["plage", "foret"] }), {
      type: "NAVIGATE_TO_ZONE",
      payload: "epave_1782",
    })
    expect(locked.currentZoneId).toBe("plage")
    expect(locked.notificationText).toContain("inaccessible")
  })

  it("exige le serment de la chapelle et le livre de bord pour la quatrième fin", () => {
    const chapel = gameMap.zones.find((zone) => zone.id === "chapelle_basse")!
    const endingChoice = chapel.scene.choices.find((choice) => choice.target === "la_passeuse")!
    const base = {
      inventory: ["livre_bord_1782"],
      flags: ["horloge_marees_reglee", "deux_serments"],
      currentZoneId: "chapelle_basse",
      gameCompleted: true,
    }
    expect(checkChoice(endingChoice, snapshot(base), gameMap).allowed).toBe(false)
    expect(checkChoice(endingChoice, snapshot({ ...base, flags: [...base.flags, "serment_chapelle"] }), gameMap).allowed).toBe(true)

    const blocked = gameReducer(state({
      currentZoneId: "chapelle_basse",
      inventory: [],
      flags: [],
      discoveredZones: ["chapelle_basse"],
    }), { type: "NAVIGATE_TO_ENDING", payload: "la_passeuse" })
    expect(blocked.gameCompleted).toBe(false)
    expect(blocked.notificationText).toBeTruthy()
  })

  it("parcourt la cale, le compas, la chapelle et enregistre la fin sans effacer la précédente", () => {
    let current = state({
      view: "scene",
      currentZoneId: "plage",
      gameCompleted: true,
      completedEndingId: "tresor_trouve",
      endingHistory: ["tresor_trouve"],
      discoveredZones: ["plage"],
      unlockedZones: ["plage", "foret"],
      flags: ["serment_chapelle"],
      inventory: [],
    })

    current = gameReducer(current, { type: "APPLY_CHOICE", payload: authoredChoice("plage", "epave_1782") })
    current = gameReducer(current, { type: "NAVIGATE_TO_ZONE", payload: "epave_1782" })
    expect(current.currentZoneId).toBe("epave_1782")
    current = activateAuthoredHotspot(current, "epave_1782", "livre_route_1782")
    expect(current.flags).toContain("page_route_1782")

    current = gameReducer(current, { type: "NAVIGATE_TO_ZONE", payload: "carre_capitaine" })
    expect(current.inventory).toContain("livre_bord_1782")
    current = activateAuthoredHotspot(current, "carre_capitaine", "page_cargaison_1782")
    expect(current.flags).toContain("page_cargaison_1782")
    current = gameReducer(current, { type: "APPLY_CHOICE", payload: authoredChoice("carre_capitaine", "chambre_cartes") })
    current = gameReducer(current, { type: "NAVIGATE_TO_ZONE", payload: "chambre_cartes" })
    expect(current.flags).toContain("compas_marees_resolu")

    current = activateAuthoredHotspot(current, "chambre_cartes", "page_marge_1782")
    expect(current.flags).toContain("page_marge_1782")
    current = gameReducer(current, { type: "APPLY_CHOICE", payload: authoredChoice("chambre_cartes", "chapelle_basse") })
    current = gameReducer(current, { type: "NAVIGATE_TO_ZONE", payload: "chapelle_basse" })
    expect(current.currentZoneId).toBe("chapelle_basse")

    current = activateAuthoredHotspot(current, "chapelle_basse", "horloge_marees")
    current = activateAuthoredHotspot(current, "chapelle_basse", "deux_serments")
    expect(current.flags).toEqual(expect.arrayContaining(["horloge_marees_lue", "deux_serments"]))

    const clockChoice = current.currentZoneId
      ? gameMap.zones.find((zone) => zone.id === current.currentZoneId)!.scene.choices.find((choice) => choice.sets_flags?.includes("horloge_marees_reglee"))!
      : undefined
    expect(clockChoice).toBeDefined()
    current = gameReducer(current, { type: "APPLY_CHOICE", payload: clockChoice! })
    expect(current.flags).toContain("horloge_marees_reglee")

    current = gameReducer(current, { type: "APPLY_CHOICE", payload: authoredChoice("chapelle_basse", "la_passeuse") })
    current = gameReducer(current, { type: "NAVIGATE_TO_ENDING", payload: "la_passeuse" })
    expect(current.endingId).toBe("la_passeuse")
    expect(current.gameCompleted).toBe(true)
    expect(current.completedEndingId).toBe("la_passeuse")
    expect(current.endingHistory).toEqual(["tresor_trouve", "la_passeuse"])
    expect(() => assertStateInvariant(current)).not.toThrow()
  })

  it("relit une sauvegarde qui contient la quatrième fin", () => {
    const values = new Map<string, string>()
    vi.stubGlobal("window", { localStorage: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) } })
    const saved = JSON.stringify({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      currentView: "map",
      endingHistory: ["tresor_trouve", "la_passeuse"],
      completedEndingId: "la_passeuse",
      gameCompleted: true,
      flags: ["serment_chapelle", "horloge_marees_reglee", "deux_serments"],
      inventory: ["livre_bord_1782"],
      discoveredZones: ["plage", "epave_1782", "carre_capitaine", "chambre_cartes", "chapelle_basse"],
      unlockedZones: ["plage", "foret", "epave_1782", "carre_capitaine", "chambre_cartes", "chapelle_basse"],
    })
    const result = loadGameStateWithStatus({ readPrimary: () => saved, readBackup: () => null, writePrimary: () => {}, writeBackup: () => {}, removePrimary: () => {}, removeBackup: () => {} })
    expect(result.state.endingHistory).toEqual(["tresor_trouve", "la_passeuse"])
    expect(result.state.completedEndingId).toBe("la_passeuse")
    expect(result.state.inventory).toContain("livre_bord_1782")
    expect(result.state.flags).toEqual(expect.arrayContaining(["serment_chapelle", "horloge_marees_reglee", "deux_serments"]))
  })

  it("ajoute la note de marge à l'épilogue de la Passeuse", () => {
    const text = getPersonalizedEndingText("Fin.", {
      endingId: "la_passeuse",
      motivation: "heritage",
      flags: ["page_marge_1782", "acte_naissance_emile"],
    })
    expect(text).toContain("confié sans être possédé")
    expect(text).toContain("le sang n'est pas une pureté")
    expect(text).toContain("Émile")
  })

  it("fournit les médias locaux de la vague", () => {
    const assets = [
      "../public/assets/images/scenes/cale_1782_scene.webp",
      "../public/assets/images/scenes/carre_capitaine_scene.webp",
      "../public/assets/images/scenes/chambre_cartes_scene.webp",
      "../public/assets/images/scenes/chapelle_basse_scene.webp",
      "../public/assets/images/clues/livre_bord_pages.webp",
      "../public/assets/images/clues/page_cargaison_1782.webp",
      "../public/assets/images/clues/page_marge_1782.webp",
      "../public/assets/images/clues/deux_serments.webp",
      "../public/assets/images/clues/horloge_marees.webp",
      "../public/audio/music/cale-1782.mp3",
      "../public/audio/music/carre-capitaine.mp3",
      "../public/audio/music/chambre-cartes.mp3",
      "../public/audio/music/chapelle-basse.mp3",
      "../public/audio/music/epilogue-passeuse.mp3",
    ]
    for (const asset of assets) {
      const path = new URL(asset, import.meta.url)
      expect(existsSync(path), asset).toBe(true)
      expect(statSync(path).size, asset).toBeGreaterThan(10_000)
    }
  })
})
