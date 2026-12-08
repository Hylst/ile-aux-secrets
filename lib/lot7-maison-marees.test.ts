import { describe, expect, it } from "vitest"
import { gameMap } from "./game-data"
import { narrativeFlags } from "./flags"
import { postGameObjectives } from "./acts"
import { checkChoice } from "./narrative-engine"

const newZoneIds = ["atelier_emile", "jardin_marees"]
const newClueIds = ["carnet_marees_emile", "refus_musee_emile", "cartes_preparees", "regle_cartographe"]

function zone(id: string) {
  const found = gameMap.zones.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`Zone absente: ${id}`)
  return found
}

function snapshot(overrides: Partial<Parameters<typeof checkChoice>[1]> = {}) {
  return {
    inventory: ["journal_pirate", "carte_montagne"],
    flags: ["lettre_emile_marie", "carnet_marees_emile", "refus_musee_emile"],
    discoveredZones: ["maison_emile"],
    choiceHistory: [],
    currentZoneId: "atelier_emile",
    gameCompleted: true,
    ...overrides,
  }
}

describe("la maison des marées, 2.14.0", () => {
  it("ajoute l'atelier et le jardin comme scènes intérieures", () => {
    for (const id of newZoneIds) {
      expect(zone(id).coords.width, id).toBe(0)
      expect(zone(id).coords.height, id).toBe(0)
    }
    expect(gameMap.zones.filter((entry) => (entry.coords.width ?? 0) > 0)).toHaveLength(18)
  })

  it("ouvre l'atelier depuis la cuisine seulement après la lettre de 1987", () => {
    const choice = zone("maison_emile").scene.choices.find((entry) => entry.target === "atelier_emile")!
    expect(choice).toBeTruthy()
    expect(checkChoice(choice, snapshot({ flags: [] }), gameMap).allowed).toBe(false)
    expect(checkChoice(choice, snapshot({ flags: ["lettre_emile_marie"] }), gameMap).allowed).toBe(true)
  })

  it("documente quatre indices avec le carnet illustré", () => {
    for (const id of newClueIds) {
      expect(narrativeFlags.find((entry) => entry.id === id), id).toBeTruthy()
    }
    const carnet = narrativeFlags.find((entry) => entry.id === "carnet_marees_emile")!
    expect(carnet.image).toBe("./assets/images/clues/carnet_marees.webp")
    expect(carnet.interpretation).toMatch(/pas un journal intime/)
  })

  it("donne la règle de cartographe par un point d'intérêt et la déclare dans l'inventaire", () => {
    const regle = gameMap.items.find((item) => item.id === "regle_cartographe")
    expect(regle).toBeTruthy()
    expect(regle?.icon).toBe("./assets/images/items/regle_cartographe.webp")
    const hotspot = zone("atelier_emile").scene.hotspots!.find((entry) => entry.id === "atelier_regle")!
    expect(hotspot.on_click).toMatchObject({ type: "give_item", item: "regle_cartographe", clueId: "regle_cartographe" })
  })

  it("garde deux lettres dont la réponse d'Émile n'est pas envoyée", () => {
    const musee = zone("atelier_emile").scene.hotspots!.find((entry) => entry.id === "atelier_lettre_musee")!
    const reponse = zone("atelier_emile").scene.hotspots!.find((entry) => entry.id === "atelier_reponse_emile")!
    expect(musee.on_click?.text).toMatch(/musée local/)
    expect(reponse.on_click?.text).toMatch(/sans l'envoyer/)
    expect(reponse.on_click?.text).toMatch(/avant la signature/)
  })

  it("propose les trois transmissions après le carnet et la réponse, sans toucher aux fins", () => {
    const choices = zone("atelier_emile").scene.choices.filter((entry) => entry.sets_flags?.includes("transmission_choisie"))
    expect(choices).toHaveLength(3)
    expect(choices.map((entry) => entry.sets_flags).flat()).toEqual(expect.arrayContaining([
      "transmission_publiee", "transmission_musee", "transmission_famille",
    ]))
    for (const choice of choices) {
      expect(choice.requires_flags).toEqual(expect.arrayContaining(["carnet_marees_emile", "refus_musee_emile"]))
      expect(choice.action).toBe("goto_map")
      expect(checkChoice(choice, snapshot({ flags: ["lettre_emile_marie"] }), gameMap).allowed).toBe(false)
      expect(checkChoice(choice, snapshot(), gameMap).allowed).toBe(true)
    }
  })

  it("ajoute l'objectif post-jeu de la maison des marées", () => {
    expect(postGameObjectives.find((entry) => entry.id === "maison_marees")).toEqual({
      id: "maison_marees",
      title: "La maison des marées",
      steps: ["Monter à l'atelier de cartographie", "Lire le carnet de marées", "Décider ce que deviennent les cartes"],
      signals: ["atelier_emile", "carnet_marees_emile", "transmission_choisie"],
    })
  })

  it("conserve les quatre fins existantes", () => {
    expect(gameMap.endings.map((ending) => ending.id)).toEqual(expect.arrayContaining([
      "depart_sans_tresor", "explorateur_complet", "la_passeuse", "tresor_trouve",
    ]))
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
