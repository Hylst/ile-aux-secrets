import { describe, expect, it } from "vitest"
import { gameMap, narrativeFlags } from "./game-data"
import { getUnlockedMapLayers, mapLayers } from "./map-layers"
import { checkChoice, isChoiceVisible } from "./narrative-engine"
import { postGameObjectives } from "./acts"

const FRAGMENTS = [
  {
    clueId: "fragment_trace_origine",
    zoneId: "archives_maritimes",
    source: /archives/i,
  },
  {
    clueId: "fragment_corrections_etienne",
    zoneId: "observatoire_nuit",
    source: /observatoire/i,
  },
  {
    clueId: "fragment_corrections_marie",
    zoneId: "phare",
    source: /phare/i,
  },
] as const

function zone(zoneId: string) {
  const found = gameMap.zones.find((candidate) => candidate.id === zoneId)
  if (!found) throw new Error(`Zone absente : ${zoneId}`)
  return found
}

function hotspot(zoneId: string, clueId: string) {
  const found = zone(zoneId).scene.hotspots?.find((candidate) =>
    [candidate.on_click, candidate.on_first_click, candidate.on_repeat_click, candidate.on_use].some(
      (action) => action?.clueId === clueId,
    ),
  )
  if (!found) throw new Error(`Hotspot du fragment absent dans ${zoneId}`)
  return found
}

function actionFor(zoneId: string, clueId: string) {
  const found = hotspot(zoneId, clueId)
  const action = [found.on_click, found.on_first_click, found.on_repeat_click, found.on_use].find(
    (candidate) => candidate?.clueId === clueId,
  )
  if (!action) throw new Error(`Action du fragment absente pour ${clueId}`)
  return action
}

describe("lot 5 : les cartes corrigées", () => {
  it("donne à chaque fragment une fiche, une illustration et une source", () => {
    for (const fragment of FRAGMENTS) {
      const clue = narrativeFlags.find((flag) => flag.id === fragment.clueId)
      expect(clue, `fiche absente : ${fragment.clueId}`).toBeDefined()
      expect(clue?.label.trim()).not.toBe("")
      expect(clue?.description.trim()).not.toBe("")
      expect(clue?.observation).toMatch(fragment.source)
      expect(clue?.interpretation.trim()).not.toBe("")
      expect(clue?.conclusion.trim()).not.toBe("")
      expect(clue?.nextStep.trim()).not.toBe("")
      expect(clue?.image, `illustration absente : ${fragment.clueId}`).toMatch(/fragment_.*\.webp$/)
      expect(clue?.imageAlt?.trim()).not.toBe("")
    }
  })

  it("cache les trois fragments dans trois lieux secondaires distincts", () => {
    const zones = new Set<string>()
    for (const fragment of FRAGMENTS) {
      const found = hotspot(fragment.zoneId, fragment.clueId)
      expect(found.name.trim()).not.toBe("")
      const action = actionFor(fragment.zoneId, fragment.clueId)
      expect(action.sets_flags).toEqual(expect.arrayContaining([fragment.clueId]))
      expect(zone(fragment.zoneId).scene.choices.length).toBeGreaterThan(0)
      zones.add(fragment.zoneId)
    }
    expect(zones.size).toBe(3)
  })

  it("n'ouvre un calque qu'après la découverte de son fragment", () => {
    expect(mapLayers).toHaveLength(3)
    expect(new Set(mapLayers.map((layer) => layer.id)).size).toBe(3)
    expect(getUnlockedMapLayers([])).toEqual([])
    expect(getUnlockedMapLayers(["fragment_trace_origine"]).map((layer) => layer.id)).toEqual(["origine"])
    expect(getUnlockedMapLayers(FRAGMENTS.map((fragment) => fragment.clueId)).map((layer) => layer.id)).toEqual([
      "origine",
      "etienne",
      "marie",
    ])
    for (const layer of mapLayers) {
      expect(layer.label.trim()).not.toBe("")
      expect(layer.description.trim()).not.toBe("")
      expect(layer.clueId).toMatch(/^fragment_/)
      expect(layer.path).toMatch(/^M /)
      expect(layer.color).toMatch(/^#[0-9a-f]{6}$/i)
    }
  })

  it("ajoute la route alternative sans retirer la route existante", () => {
    const chapel = zone("chapelle_memoires")
    const alternative = chapel.scene.choices.find(
      (choice) => choice.action === "goto_zone" && choice.target === "chapelle_basse" && choice.id === "route_calque_marie",
    )
    expect(alternative, "choix de la faille de Marie absent").toBeDefined()
    expect(alternative?.requires_flags).toEqual(expect.arrayContaining(["fragment_corrections_marie"]))
    expect(alternative?.requires_completed_game).toBe(true)
    expect(alternative?.hideUntilAvailable).toBe(true)
    expect(alternative?.hideUntilFlags).toEqual(expect.arrayContaining(["fragment_corrections_marie"]))
    expect(alternative?.sets_flags).toEqual(expect.arrayContaining(["route_chapelle_basse"]))
    expect(alternative?.journalText).toBeTruthy()

    const existing = zone("chambre_cartes").scene.choices.find(
      (choice) => choice.action === "goto_zone" && choice.target === "chapelle_basse",
    )
    expect(existing, "route historique de la chambre des cartes absente").toBeDefined()
    expect(existing?.requires_flags).toEqual(expect.arrayContaining(["page_marge_1782", "compas_marees_resolu"]))
  })

  it("ne montre la faille qu'après une première traversée et le troisième fragment", () => {
    const alternative = zone("chapelle_memoires").scene.choices.find(
      (choice) => choice.id === "route_calque_marie",
    )
    const base = {
      inventory: [],
      flags: [],
      discoveredZones: ["chapelle_memoires"],
      choiceHistory: [],
      currentZoneId: "chapelle_memoires",
    }
    expect(isChoiceVisible(alternative!, base, gameMap)).toBe(false)
    expect(isChoiceVisible(alternative!, { ...base, flags: ["fragment_corrections_marie"] }, gameMap)).toBe(false)
    expect(isChoiceVisible(alternative!, { ...base, gameCompleted: true }, gameMap)).toBe(false)
    expect(isChoiceVisible(alternative!, {
      ...base,
      flags: ["fragment_corrections_marie"],
      gameCompleted: true,
    }, gameMap)).toBe(true)
    expect(checkChoice(alternative!, { ...base, gameCompleted: true }, gameMap).allowed).toBe(false)
    expect(checkChoice(alternative!, {
      ...base,
      flags: ["fragment_corrections_marie"],
      gameCompleted: true,
    }, gameMap).allowed).toBe(true)
  })

  it("laisse la porte de la maison visible après la fin, même sans acte de naissance", () => {
    const door = zone("maison_emile_seuil").scene.choices.find(
      (choice) => choice.text === "Frapper et entrer",
    )
    expect(door).toBeDefined()
    const base = {
      inventory: [],
      flags: [],
      discoveredZones: ["maison_emile_seuil"],
      choiceHistory: [],
      currentZoneId: "maison_emile_seuil",
      gameCompleted: true,
    }
    expect(isChoiceVisible(door!, base, gameMap)).toBe(true)
    expect(checkChoice(door!, base, gameMap).allowed).toBe(false)
  })

  it("suit les trois fragments dans les objectifs post-jeu", () => {
    const objective = postGameObjectives.find((candidate) => candidate.id === "cartes_corrigees")
    expect(objective).toBeDefined()
    expect(objective?.steps).toHaveLength(3)
    expect(objective?.signals).toEqual([
      "fragment_trace_origine",
      "fragment_corrections_etienne",
      "fragment_corrections_marie",
    ])
  })

  it("n'introduit ni tiret cadratin ni demi-cadratin dans les nouveaux textes", () => {
    const texts = [
      ...narrativeFlags
        .filter((flag) => flag.id.startsWith("fragment_"))
        .flatMap((flag) => [flag.label, flag.description, flag.observation, flag.interpretation, flag.conclusion, flag.nextStep]),
      ...mapLayers.flatMap((layer) => [layer.label, layer.description]),
    ]
    for (const text of texts) {
      expect(text).not.toMatch(/[\u2014\u2013]/)
    }
  })
})
