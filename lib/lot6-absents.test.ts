import { describe, expect, it } from "vitest"
import { gameMap, journalCharacters } from "./game-data"
import { narrativeFlags } from "./flags"
import { postGameObjectives } from "./acts"
import { checkChoice, isChoiceVisible } from "./narrative-engine"

const newZoneIds = ["greffe_maritime", "salle_douanes", "quai_lettres", "maison_capitainerie"]
const newClueIds = [
  "registre_radiation",
  "note_service_1986",
  "cachet_capitainerie",
  "bordereau_douane",
  "liste_navires",
  "lettre_rappel",
  "photo_quai_1986",
  "registre_absences",
]

function zone(id: string) {
  const found = gameMap.zones.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`Zone absente: ${id}`)
  return found
}

function snapshot(overrides: Partial<Parameters<typeof checkChoice>[1]> = {}) {
  return {
    inventory: ["journal_pirate", "carte_montagne"],
    flags: ["registre_veilleurs", "registre_radiation_lu", "registre_absences_lu", "emile_rencontre"],
    discoveredZones: ["archives_maritimes"],
    choiceHistory: [],
    currentZoneId: "maison_capitainerie",
    gameCompleted: true,
    ...overrides,
  }
}

describe("registre des absents, 2.13.0", () => {
  it("ajoute quatre scènes intérieures sans nouveau marqueur de carte", () => {
    for (const id of newZoneIds) {
      expect(zone(id).coords.width, id).toBe(0)
      expect(zone(id).coords.height, id).toBe(0)
    }
    expect(gameMap.zones.filter((entry) => (entry.coords.width ?? 0) > 0)).toHaveLength(18)
  })

  it("relie le greffe aux archives seulement après une première fin et le registre des veilleurs", () => {
    const archives = zone("archives_maritimes")
    const choice = archives.scene.choices.find((entry) => entry.target === "greffe_maritime")
    expect(choice).toBeTruthy()
    expect(choice?.requires_completed_game).toBe(true)
    expect(choice?.requires_flags).toContain("registre_veilleurs")
    expect(checkChoice(choice!, snapshot({ gameCompleted: false }), gameMap).allowed).toBe(false)
    expect(checkChoice(choice!, snapshot({ flags: [] }), gameMap).allowed).toBe(false)
    expect(checkChoice(choice!, snapshot(), gameMap).allowed).toBe(true)
  })

  it("fournit les huit indices documentaires avec leurs fiches et deux illustrations", () => {
    for (const id of newClueIds) {
      const clue = narrativeFlags.find((entry) => entry.id === id)
      expect(clue, id).toBeTruthy()
      expect(clue?.observation.length, id).toBeGreaterThan(40)
      expect(clue?.interpretation.length, id).toBeGreaterThan(40)
      expect(clue?.conclusion.length, id).toBeGreaterThan(30)
      expect(clue?.nextStep.length, id).toBeGreaterThan(10)
    }
    const illustrated = newClueIds.filter((id) => narrativeFlags.find((entry) => entry.id === id)?.image)
    expect(illustrated).toEqual(["registre_radiation", "photo_quai_1986"])
  })

  it("distingue la radiation administrative de la disparition personnelle", () => {
    const radiation = narrativeFlags.find((entry) => entry.id === "registre_radiation")!
    const absences = narrativeFlags.find((entry) => entry.id === "registre_absences")!
    expect(`${radiation.interpretation} ${radiation.conclusion}`).toMatch(/ne dit ni|pas ce qu'Étienne est devenu/)
    expect(absences.conclusion).toMatch(/ne vaut pas disparition définitive/)
    expect(absences.observation).toMatch(/revenu en 1988/)
  })

  it("garde les trois gestes de radiation et le geste vers Émile conditionné", () => {
    const capitainerie = zone("maison_capitainerie")
    const choices = capitainerie.scene.choices.filter((entry) => entry.sets_flags?.includes("radiation_choisie"))
    expect(choices.map((entry) => entry.sets_flags).flat()).toEqual(expect.arrayContaining([
      "radiation_publique",
      "radiation_archivee",
      "radiation_emile",
    ]))
    const toEmile = choices.find((entry) => entry.sets_flags?.includes("radiation_emile"))!
    expect(toEmile.requires_flags).toContain("emile_rencontre")
    expect(checkChoice(toEmile, snapshot({ flags: ["registre_radiation_lu", "registre_absences_lu"] }), gameMap).allowed).toBe(false)
    expect(checkChoice(toEmile, snapshot(), gameMap).allowed).toBe(true)
  })

  it("n'ouvre pas la capitainerie avant les deux registres", () => {
    const greffe = zone("greffe_maritime")
    const choice = greffe.scene.choices.find((entry) => entry.target === "maison_capitainerie")!
    expect(checkChoice(choice, snapshot({ flags: ["registre_veilleurs"] }), gameMap).allowed).toBe(false)
    expect(checkChoice(choice, snapshot(), gameMap).allowed).toBe(true)
  })

  it("ajoute un objectif post-jeu sans toucher aux quatre fins existantes", () => {
    const objective = postGameObjectives.find((entry) => entry.id === "registre_absents")
    expect(objective).toEqual({
      id: "registre_absents",
      title: "Le registre des absents",
      steps: ["Ouvrir le greffe maritime", "Lire la radiation de 1986", "Décider ce que devient la radiation"],
      signals: ["greffe_maritime", "registre_radiation_lu", "radiation_choisie"],
    })
    expect(gameMap.endings.map((ending) => ending.id)).toEqual(expect.arrayContaining([
      "depart_sans_tresor",
      "explorateur_complet",
      "la_passeuse",
      "tresor_trouve",
    ]))
  })

  it("ajoute Jeanne Vasseur au journal sans portrait inventé", () => {
    const jeanne = journalCharacters.find((character) => character.id === "jeanne_vasseur")
    expect(jeanne).toBeTruthy()
    expect(jeanne?.clueIds).toEqual(["registre_radiation", "note_service_1986", "cachet_capitainerie"])
    expect(jeanne?.portrait).toBeUndefined()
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

  it("laisse les routes de la capitainerie visibles seulement avec les deux registres lus", () => {
    const capitainerie = zone("maison_capitainerie")
    const choice = capitainerie.scene.choices.find((entry) => entry.id === "radiation_publier")!
    expect(isChoiceVisible(choice, snapshot({ flags: [] }), gameMap)).toBe(true)
  })
})
