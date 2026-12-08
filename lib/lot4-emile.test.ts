import { afterEach, describe, expect, it, vi } from "vitest"
import { existsSync, statSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { gameMap, journalCharacters, narrativeFlags, type Choice, type Zone } from "./game-data"
import { findAudioTrack } from "./audio-catalog"
import { gameReducer, initialState, type GameState } from "./game-context"
import { checkChoice } from "./narrative-engine"
import { CURRENT_SCHEMA_VERSION, loadGameStateWithStatus } from "./storage-service"

const SEUIL = "maison_emile_seuil"
const MAISON = "maison_emile"

function state(overrides: Partial<GameState> = {}): GameState {
  return { ...initialState, ...overrides, gameStartTime: 1 }
}

function zone(id: string): Zone {
  const found = gameMap.zones.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`Zone ${id} introuvable`)
  return found
}

function choiceFrom(zoneId: string, predicate: (choice: Choice) => boolean): Choice {
  const found = zone(zoneId).scene.choices.find(predicate)
  if (!found) throw new Error(`Choix introuvable dans ${zoneId}`)
  return found
}

function snapshot(overrides: Record<string, unknown> = {}) {
  return {
    inventory: [] as string[],
    flags: [] as string[],
    discoveredZones: [] as string[],
    choiceHistory: [] as string[],
    currentZoneId: "village" as string | null,
    gameCompleted: false,
    ...overrides,
  }
}

function publicFile(relativeUrl: string): string {
  return fileURLToPath(new URL(`../public/${relativeUrl.replace(/^\.\//, "")}`, import.meta.url))
}

function completedState(overrides: Partial<GameState> = {}): GameState {
  return state({
    gameCompleted: true,
    completedEndingId: "tresor_trouve",
    endingHistory: ["tresor_trouve"],
    currentZoneId: SEUIL,
    ...overrides,
  })
}

describe("lot 4, Émile et la maison", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("décrit le seuil et la cuisine comme deux scènes de post-jeu", () => {
    for (const zoneId of [SEUIL, MAISON]) {
      const scene = zone(zoneId).scene
      expect(scene.metadata?.schemaVersion, zoneId).toBe(2)
      expect(scene.detailText?.trim(), zoneId).toBeTruthy()
      expect(scene.revisitDescriptions?.length, zoneId).toBeGreaterThan(0)
      expect(scene.text.trim().length, zoneId).toBeLessThanOrEqual(240)
      expect(scene.music, zoneId).toBe("ambiance_maison")
    }
    expect(zone(SEUIL).scene.text).toContain("fenêtre")
    expect(zone(MAISON).scene.text).toContain("Émile")
  })

  it("n'ouvre la maison qu'après une première fin", () => {
    const route = choiceFrom("village", (choice) => choice.target === SEUIL)
    expect(route.requires_completed_game).toBe(true)
    expect(route.hideUntilAvailable).toBe(true)
    expect(checkChoice(route, snapshot({ gameCompleted: false }), gameMap).allowed).toBe(false)
    expect(checkChoice(route, snapshot({ gameCompleted: true }), gameMap).allowed).toBe(true)

    const locked = gameReducer(state({
      currentZoneId: "village",
      unlockedZones: ["plage", "foret", "village"],
      gameCompleted: false,
    }), { type: "NAVIGATE_TO_ZONE", payload: SEUIL })
    expect(locked.currentZoneId).toBe("village")
    expect(locked.notificationText).toContain("inaccessible")
  })

  it("annonce la maison derrière la taverne avant la première fin", () => {
    const village = zone("village")
    expect(village.scene.detailText).toContain("maison")
    const hook = village.scene.hotspots?.find((hotspot) => hotspot.id === "maison_famille")
    expect(hook).toBeDefined()
    expect(hook?.name).toContain("Maison")
    const action = hook!.on_click!
    const before = gameReducer(state({ currentZoneId: "village" }), {
      type: "APPLY_HOTSPOT_ACTION",
      payload: { hotspotId: hook!.id, action },
    })
    expect(before.flags).toContain("piste_maison_emile")
    expect(before.journalEntries.some((entry) => entry.text.includes("maison de famille"))).toBe(true)

    const route = choiceFrom("village", (choice) => choice.target === SEUIL)
    expect(route.hideUntilAvailable).toBe(true)
    expect(checkChoice(route, snapshot({ gameCompleted: false }), gameMap).allowed).toBe(false)
    expect(checkChoice(route, snapshot({ gameCompleted: true }), gameMap).allowed).toBe(true)
  })

  it("ne laisse entrer chez Émile qu'avec l'acte de naissance", () => {
    const door = choiceFrom(SEUIL, (choice) => choice.target === MAISON)
    expect(door.requires_flags).toContain("acte_naissance_emile")
    expect(checkChoice(door, snapshot({ gameCompleted: true }), gameMap).allowed).toBe(false)
    expect(checkChoice(door, snapshot({
      gameCompleted: true,
      flags: ["acte_naissance_emile"],
    }), gameMap).allowed).toBe(true)

    const inbound = gameMap.zones.flatMap((candidate) => candidate.scene.choices
      .filter((choice) => choice.target === MAISON)
      .map((choice) => ({ zoneId: candidate.id, choice })))
    expect(inbound.length).toBeGreaterThan(0)
    for (const route of inbound) {
      expect(route.choice.requires_flags, route.zoneId).toContain("acte_naissance_emile")
    }
    const hotspotRoutes = gameMap.zones.flatMap((candidate) => (candidate.scene.hotspots ?? [])
      .flatMap((hotspot) => [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use])
      .filter((action) => action?.type === "scene" && action.target === MAISON))
    expect(hotspotRoutes).toEqual([])
  })

  it("écrit deux lettres croisées dont les dates se répondent sans se confirmer", () => {
    const marie = narrativeFlags.find((flag) => flag.id === "lettre_marie_emile")
    const emile = narrativeFlags.find((flag) => flag.id === "lettre_emile_marie")
    expect(marie).toBeDefined()
    expect(emile).toBeDefined()
    expect(marie?.observation).toContain("1963")
    expect(emile?.observation).toContain("1987")
    expect(marie?.observation).toContain("vingt-cinq ans")
    expect(emile?.observation).toContain("vingt-cinq ans")
    for (const letter of [marie!, emile!]) {
      const text = [letter.description, letter.observation, letter.interpretation, letter.conclusion].join(" ")
      expect(text).toContain("père")
      expect(text).toMatch(/ne nomme|Aucun nom|n'est pas inscrit/)
    }
    expect(marie?.image).toBe("./assets/images/clues/lettre_marie_emile.webp")
    expect(emile?.image).toBe("./assets/images/clues/lettre_emile_marie.webp")
  })

  it("permet les trois choix sans toucher à l'historique des fins", () => {
    const leave = choiceFrom(SEUIL, (choice) => choice.target === "village" && choice.sets_flags?.includes("emile_sans_voir") === true)
    const showRegisters = choiceFrom(MAISON, (choice) => choice.sets_flags?.includes("emile_registres") === true)
    const calmVersion = choiceFrom(MAISON, (choice) => choice.sets_flags?.includes("emile_version_apaisee") === true)

    const left = gameReducer(completedState(), { type: "APPLY_CHOICE", payload: leave })
    expect(left.flags).toContain("emile_sans_voir")
    expect(left.journalEntries.some((entry) => entry.text.startsWith("Ce que je choisis de raconter"))).toBe(true)

    const registers = gameReducer(completedState({ currentZoneId: MAISON }), { type: "APPLY_CHOICE", payload: showRegisters })
    expect(registers.flags).toContain("emile_registres")
    expect(registers.journalEntries.some((entry) => entry.text.startsWith("Ce que je choisis de raconter"))).toBe(true)

    const calm = gameReducer(completedState({ currentZoneId: MAISON }), { type: "APPLY_CHOICE", payload: calmVersion })
    expect(calm.flags).toContain("emile_version_apaisee")
    expect(calm.journalEntries.some((entry) => entry.text.startsWith("Ce que je choisis de raconter"))).toBe(true)

    for (const next of [left, registers, calm]) {
      expect(next.gameCompleted).toBe(true)
      expect(next.completedEndingId).toBe("tresor_trouve")
      expect(next.endingHistory).toEqual(["tresor_trouve"])
    }
  })

  it("ajoute la rencontre au journal d'Émile sans trancher la paternité", () => {
    const emile = journalCharacters.find((character) => character.id === "emile")!
    expect(emile.clueIds).toEqual(expect.arrayContaining(["emile_rencontre", "lettre_emile_marie", "lettre_marie_emile"]))
    const variant = emile.variants?.find((entry) => entry.requires_flags.includes("emile_rencontre"))
    expect(variant).toBeDefined()
    expect(variant?.known).toContain("maison")
    expect(variant?.unknowns).toContain("père")

    const paternityClaims = [
      "Étienne est le père",
      "père d'Émile est Étienne",
      "Étienne, son père",
      "son père, Étienne",
    ]
    const texts: string[] = []
    for (const zoneId of [SEUIL, MAISON]) {
      const scene = zone(zoneId).scene
      texts.push(scene.text, scene.detailText ?? "")
      for (const description of scene.revisitDescriptions ?? []) texts.push(description.text)
      for (const hotspot of scene.hotspots ?? []) {
        texts.push(hotspot.name)
        for (const action of [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use]) {
          if (action?.text) texts.push(action.text)
          if (action?.journalText) texts.push(action.journalText)
        }
      }
      for (const choice of scene.choices) {
        texts.push(choice.text, choice.journalText ?? "", choice.consequenceText ?? "")
      }
    }
    for (const clueId of ["emile_rencontre", "lettre_emile_marie", "lettre_marie_emile"]) {
      const clue = narrativeFlags.find((flag) => flag.id === clueId)!
      texts.push(clue.description, clue.observation, clue.interpretation, clue.conclusion, clue.nextStep)
    }
    for (const text of texts) {
      for (const claim of paternityClaims) expect(text).not.toContain(claim)
    }
    expect(texts.some((text) => text.includes("ne nomme pas son père"))).toBe(true)
  })

  it("fournit la boucle intimiste et les médias locaux", () => {
    const track = findAudioTrack("ambiance_maison")
    expect(track).toBeDefined()
    expect(track?.url).toBe("./audio/music/maison-emile.mp3")
    expect(track?.zone_id).toBe(MAISON)

    const assets = [
      "../public/audio/music/maison-emile.mp3",
      "../public/assets/images/scenes/maison_emile_seuil_scene.webp",
      "../public/assets/images/scenes/maison_emile_scene.webp",
      "../public/assets/images/characters/emile_age_portrait.webp",
      "../public/assets/images/clues/lettre_marie_emile.webp",
      "../public/assets/images/clues/lettre_emile_marie.webp",
    ]
    for (const asset of assets) {
      const path = publicFile(asset.replace("../public/", ""))
      expect(existsSync(path), asset).toBe(true)
      expect(statSync(path).size, asset).toBeGreaterThan(8_000)
    }
  })

  it("relit une sauvegarde avec la maison d'Émile", () => {
    const values = new Map<string, string>()
    vi.stubGlobal("window", { localStorage: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) } })
    const saved = JSON.stringify({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      currentView: "scene",
      currentZone: SEUIL,
      gameCompleted: true,
      completedEndingId: "tresor_trouve",
      endingHistory: ["tresor_trouve"],
      flags: ["acte_naissance_emile", "emile_registres", "lettre_emile_marie"],
      cluesFound: ["emile_rencontre"],
      discoveredZones: [SEUIL, MAISON],
      unlockedZones: [SEUIL, MAISON],
    })
    const result = loadGameStateWithStatus({ readPrimary: () => saved, readBackup: () => null, writePrimary: () => {}, writeBackup: () => {}, removePrimary: () => {}, removeBackup: () => {} })
    expect(result.state.currentZone).toBe(SEUIL)
    expect(result.state.flags).toEqual(expect.arrayContaining(["acte_naissance_emile", "emile_registres", "lettre_emile_marie"]))
    expect(result.state.cluesFound).toContain("emile_rencontre")
    expect(result.state.endingHistory).toEqual(["tresor_trouve"])
    expect(result.state.gameCompleted).toBe(true)
  })
})
