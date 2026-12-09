import { describe, expect, it } from "vitest"
import { gameMap, type Choice } from "./game-data"
import { gameReducer, initialState, type GameState } from "./game-context"
import { checkChoice } from "./narrative-engine"
import { postGameObjectives } from "./acts"
import { terminalNarrativeFlagIds } from "./flags"
import { DERNIERE_MAREE_FLAGS, getDerniereMareeEpilogue, getFinalDecision, getFinalDecisionLabel } from "./derniere-maree"
import { getPersonalizedEndingText } from "./ending-copy"
import { buildFinalPage, finalPageFilename } from "./final-page"

const newZoneIds = ["plage_aube", "chapelle_memoires_fin", "quai_derniere_maree"]
const newItemIds = ["page_derniere_maree", "plume_laiton", "sceau_veilleurs"]

function zone(id: string) {
  const found = gameMap.zones.find((candidate) => candidate.id === id)
  if (!found) throw new Error(`Zone absente: ${id}`)
  return found
}

function state(overrides: Partial<GameState> = {}): GameState {
  return { ...initialState, ...overrides, gameStartTime: 1 }
}

function authoredChoice(zoneId: string, text: RegExp): Choice {
  const choice = zone(zoneId).scene.choices.find((candidate) => text.test(candidate.text))
  if (!choice) throw new Error(`Choix ${text} introuvable dans ${zoneId}`)
  return choice
}

function snapshot(overrides: Record<string, unknown> = {}) {
  return {
    inventory: [],
    flags: [],
    discoveredZones: [],
    choiceHistory: [],
    currentZoneId: "plage" as string | null,
    gameCompleted: true,
    ...overrides,
  }
}

describe("la dernière marée, 2.16.0", () => {
  it("ajoute trois scènes sans nouveau marqueur de carte", () => {
    for (const id of newZoneIds) {
      expect(zone(id).coords.width, id).toBe(0)
      expect(zone(id).coords.height, id).toBe(0)
    }
    expect(gameMap.zones.filter((entry) => (entry.coords.width ?? 0) > 0)).toHaveLength(18)
  })

  it("ouvre la dernière marée depuis la plage après une première fin", () => {
    const choice = authoredChoice("plage", /Suivre la dernière marée/)
    expect(choice.requires_completed_game).toBe(true)
    expect(checkChoice(choice, snapshot({ gameCompleted: false }), gameMap).allowed).toBe(false)
    expect(checkChoice(choice, snapshot({ gameCompleted: true }), gameMap).allowed).toBe(true)
  })

  it("donne les trois objets de la page finale par leurs hotspots", () => {
    for (const id of newItemIds) expect(gameMap.items.find((item) => item.id === id), id).toBeTruthy()
    const given = newZoneIds.flatMap((zoneId) =>
      (zone(zoneId).scene.hotspots ?? []).flatMap((hotspot) =>
        [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use]
          .filter((action) => action?.type === "give_item")
          .map((action) => action?.item),
      ),
    )
    expect(given).toEqual(["page_derniere_maree", "plume_laiton", "sceau_veilleurs"])
  })

  it("propose trois gestes finaux exclusifs une fois la page scellée", () => {
    const gestures = zone("quai_derniere_maree").scene.choices.filter((choice) => choice.sets_flags?.includes("derniere_maree_choisie"))
    expect(gestures).toHaveLength(3)
    expect(new Set(gestures.map((choice) => choice.id))).toEqual(new Set(["derniere_maree"]))
    expect(gestures.map((choice) => choice.sets_flags).flat()).toEqual(expect.arrayContaining([
      "derniere_maree_rester",
      "derniere_maree_partir",
      "derniere_maree_revenir",
    ]))
    for (const choice of gestures) {
      expect(choice.once).toBe(true)
      expect(choice.requires_item).toBe("sceau_veilleurs")
      expect(checkChoice(choice, snapshot({ flags: [], choiceHistory: [] }), gameMap).allowed).toBe(false)
      expect(checkChoice(choice, snapshot({ flags: ["sceau_veilleurs_pris"], inventory: [] }), gameMap).allowed).toBe(false)
      expect(checkChoice(choice, snapshot({ flags: ["sceau_veilleurs_pris"], inventory: ["sceau_veilleurs"] }), gameMap).allowed).toBe(true)
      expect(checkChoice(choice, snapshot({ flags: ["sceau_veilleurs_pris"], inventory: ["sceau_veilleurs"], choiceHistory: ["derniere_maree"] }), gameMap).allowed).toBe(false)
    }
  })

  it("enregistre chaque geste final avec son propre drapeau", () => {
    const expected: Array<[RegExp, string]> = [
      [/Rester et tenir la veille/, "derniere_maree_rester"],
      [/Partir avec la page/, "derniere_maree_partir"],
      [/Laisser la page et revenir/, "derniere_maree_revenir"],
    ]
    for (const [text, flag] of expected) {
      const choice = authoredChoice("quai_derniere_maree", text)
      const next = gameReducer(state({
        view: "scene",
        currentZoneId: "quai_derniere_maree",
        gameCompleted: true,
        completedEndingId: "tresor_trouve",
        endingHistory: ["tresor_trouve"],
        inventory: ["sceau_veilleurs"],
        flags: ["sceau_veilleurs_pris"],
      }), { type: "APPLY_CHOICE", payload: choice })
      expect(next.flags, flag).toEqual(expect.arrayContaining(["derniere_maree_choisie", flag]))
      expect(next.choiceHistory).toContain("derniere_maree")
      expect(next.journalEntries.some((entry) => entry.id === "choice_derniere_maree")).toBe(true)
    }
    for (const flag of DERNIERE_MAREE_FLAGS) {
      expect(terminalNarrativeFlagIds, flag).toContain(flag)
    }
  })

  it("écrit une variante d'épilogue pour chacune des cinq fins", () => {
    const endingIds = gameMap.endings.map((ending) => ending.id)
    expect(endingIds).toHaveLength(5)
    const variants = endingIds.map((endingId) =>
      getDerniereMareeEpilogue(endingId, ["derniere_maree_choisie", "derniere_maree_partir"]),
    )
    expect(new Set(variants).size).toBe(5)
    for (const [index, variant] of variants.entries()) {
      expect(variant, endingIds[index]).toContain("Vous partez.")
    }
    expect(getDerniereMareeEpilogue("tresor_trouve", [])).toBe("")
    expect(getPersonalizedEndingText("Base.", {
      endingId: "tresor_trouve",
      motivation: null,
      flags: ["derniere_maree_choisie", "derniere_maree_rester"],
    })).toContain("Vous restez.")
  })

  it("nomme la décision retenue", () => {
    expect(getFinalDecision([])).toBeNull()
    expect(getFinalDecision(["derniere_maree_revenir"])).toBe("revenir")
    expect(getFinalDecisionLabel("rester")).toBe("Rester et tenir la veille")
    expect(getFinalDecisionLabel(null)).toBe("Décision non prise")
  })

  it("construit la page finale exportable en texte", () => {
    const exportedAt = new Date("2026-12-09T08:00:00")
    const page = buildFinalPage({
      playerName: "Hylst",
      completedEndingId: "le_dernier_veilleur",
      endingHistory: ["tresor_trouve", "la_passeuse", "le_dernier_veilleur"],
      flags: ["derniere_maree_choisie", "derniere_maree_rester"],
      inventory: ["medaillon", "page_derniere_maree"],
      discoveredZones: ["plage", "quai_derniere_maree"],
      cluesFound: [],
      journalEntries: [{ id: "choice_derniere_maree", text: "Ce que je choisis de raconter : je reste.", category: "evenement" }],
      playtimeSeconds: 7200,
      totalMoves: 120,
      exportedAt,
    })
    expect(page.meta).toContain("Dernière fin : Le Dernier Veilleur")
    expect(page.meta).toContain("Décision : Rester et tenir la veille")
    expect(page.stats).toContain("Fins : 3 / 5")
    expect(page.plainText).toContain("Journal de la dernière marée")
    expect(page.plainText).toContain("Ce que je choisis de raconter : je reste.")
    expect(page.plainText).toContain("Le sort d'Étienne reste ouvert")
    expect(page.plainText).not.toMatch(/[—–]/)
    expect(finalPageFilename(exportedAt)).toBe("ile-aux-secrets-page-finale-2026-12-09.txt")
  })

  it("ajoute l'objectif post-jeu de la dernière marée", () => {
    expect(postGameObjectives.find((entry) => entry.id === "derniere_maree")).toEqual({
      id: "derniere_maree",
      title: "La dernière marée",
      steps: [
        "Suivre la marée jusqu'à la chapelle",
        "Prendre la plume et sceller la page",
        "Décider ce que devient la page",
      ],
      signals: ["plage_aube", "sceau_veilleurs_pris", "derniere_maree_choisie"],
    })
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
