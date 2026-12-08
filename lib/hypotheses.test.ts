import { describe, expect, it, vi } from "vitest"
import {
  MAX_LINKED_CLUES,
  canCommitHypothesis,
  countLinkedClues,
  evaluateHypothesis,
  getHypothesisEpilogue,
  getHypothesisOption,
  getVisibleHypothesisQuestions,
  hypothesisQuestions,
  linkedClueIds,
  sanitizeHypothesisLinks,
} from "./hypotheses"
import { narrativeFlags } from "./flags"
import { filterJournalClues } from "./journal-search"
import { getPersonalizedEndingText } from "./ending-copy"
import { CURRENT_SCHEMA_VERSION, loadGameStateWithStatus } from "./storage-service"
import { gameReducer, initialState } from "./game-context"

const knownClueIds = new Set(narrativeFlags.map((clue) => clue.id))

describe("hypothèses d'enquête", () => {
  it("propose cinq questions à deux lectures, avec des preuves éditoriales connues", () => {
    expect(hypothesisQuestions).toHaveLength(5)
    for (const question of hypothesisQuestions) {
      expect(question.options).toHaveLength(2)
      expect(question.intro.trim().length).toBeGreaterThan(20)
      for (const option of question.options) {
        expect(option.minimumClues).toBeGreaterThanOrEqual(2)
        expect(option.epilogue.trim().length).toBeGreaterThan(20)
        expect(option.evidence.some((evidence) => evidence.stance === "soutient")).toBe(true)
        for (const evidence of option.evidence) {
          expect(knownClueIds.has(evidence.clueId)).toBe(true)
          expect(evidence.note.trim().length).toBeGreaterThan(20)
        }
      }
    }
  })

  it("relie les lettres de la maison aux questions de paternité et de transmission", () => {
    const paternity = hypothesisQuestions.find((question) => question.id === "paternite_emile")!
    const paternityClues = new Set(paternity.options.flatMap((option) => option.evidence.map((evidence) => evidence.clueId)))
    expect([...paternityClues]).toEqual(expect.arrayContaining(["lettre_marie_emile", "lettre_emile_marie", "emile_rencontre"]))

    const marie = hypothesisQuestions.find((question) => question.id === "autre_nom_marie")!
    const marieClues = new Set(marie.options.flatMap((option) => option.evidence.map((evidence) => evidence.clueId)))
    expect([...marieClues]).toEqual(expect.arrayContaining(["lettre_marie_emile", "lettre_emile_marie", "emile_rencontre"]))

    const transmission = hypothesisQuestions.find((question) => question.id === "raconter_emile")!
    expect(transmission.question).toContain("Émile")
    expect(transmission.options.map((option) => option.id)).toEqual(["raconter_registres", "raconter_apaisee"])
  })

  it("ne montre la question sur Émile qu'après la lettre du seuil", () => {
    const before = getVisibleHypothesisQuestions(new Set(["emile_rencontre"]))
    expect(before.some((question) => question.id === "raconter_emile")).toBe(false)

    const after = getVisibleHypothesisQuestions(new Set(["lettre_marie_emile"]))
    expect(after.some((question) => question.id === "raconter_emile")).toBe(true)
  })

  it("refuse une hypothèse sans indice, avec moins de deux indices ou sans appui", () => {
    const option = getHypothesisOption("paternite_emile", "paternite_plausible")!
    const discovered = new Set(["initiales_dechiffrees", "lettre_marie", "acte_naissance_emile"])
    expect(canCommitHypothesis(option, [], discovered)).toBe(false)
    expect(canCommitHypothesis(option, ["initiales_dechiffrees"], discovered)).toBe(false)
    expect(canCommitHypothesis(option, ["acte_naissance_emile"], discovered)).toBe(false)
    expect(canCommitHypothesis(option, ["initiales_dechiffrees", "lettre_marie"], discovered)).toBe(true)
  })

  it("ignore les indices non découverts et borne le nombre de preuves reliées", () => {
    const option = getHypothesisOption("paternite_emile", "paternite_plausible")!
    const discovered = new Set(["initiales_dechiffrees", "lettre_marie"])
    const normalized = sanitizeHypothesisLinks({
      paternite_emile: { optionId: "paternite_plausible", clueIds: ["initiales_dechiffrees", "lettre_marie", "foulard_marie"] },
    }, discovered)
    expect(normalized.paternite_emile.clueIds).toEqual(["initiales_dechiffrees", "lettre_marie"])
    expect(normalized.paternite_emile.clueIds.length).toBeLessThanOrEqual(MAX_LINKED_CLUES)
    expect(canCommitHypothesis(option, ["foulard_marie", "lettre_marie"], discovered)).toBe(false)
  })

  it("affiche un verdict prudent selon les preuves reliées", () => {
    const option = getHypothesisOption("gardien_choix", "gardien_contraint")!
    const discovered = new Set(option.evidence.map((evidence) => evidence.clueId))
    expect(evaluateHypothesis(option, ["pacte_etienne"], discovered).status).toBe("insuffisant")
    expect(evaluateHypothesis(option, ["pacte_etienne", "appel_chapelle"], discovered).status).toBe("compatible")
    expect(evaluateHypothesis(option, ["pacte_etienne", "message_radio"], discovered).status).toBe("contradictoire")
    expect(evaluateHypothesis(undefined, [], discovered).status).toBe("vide")
  })

  it("nettoie les hypothèses inconnues d'une sauvegarde", () => {
    const discovered = new Set(["initiales_dechiffrees", "lettre_marie"])
    expect(sanitizeHypothesisLinks({ question_inconnue: { optionId: "x", clueIds: ["initiales_dechiffrees", "lettre_marie"] } }, discovered)).toEqual({})
    expect(sanitizeHypothesisLinks({ paternite_emile: { optionId: "option_inconnue", clueIds: ["initiales_dechiffrees", "lettre_marie"] } }, discovered)).toEqual({})
    expect(sanitizeHypothesisLinks("n'importe quoi", discovered)).toEqual({})
  })

  it("compte les preuves reliées et ne répète pas les épilogues", () => {
    const hypotheses = {
      paternite_emile: { optionId: "paternite_plausible", clueIds: ["initiales_dechiffrees", "lettre_marie"] },
      tresor_usage: { optionId: "tresor_proteger", clueIds: ["serment_chapelle", "pacte_etienne"] },
    }
    expect(countLinkedClues(hypotheses)).toBe(4)
    expect(linkedClueIds(hypotheses)).toEqual(["initiales_dechiffrees", "lettre_marie", "serment_chapelle", "pacte_etienne"])
    const epilogue = getHypothesisEpilogue(hypotheses)
    expect(epilogue).toContain("paternité possible")
    expect(epilogue).toContain("protection")
    expect(getHypothesisEpilogue({})).toBe("")
  })
})

describe("recherche et filtres du journal", () => {
  it("cherche sans tenir compte des accents et du lieu", () => {
    expect(filterJournalClues(narrativeFlags, { query: "emile" }).some((clue) => clue.id === "acte_naissance_emile")).toBe(true)
    expect(filterJournalClues(narrativeFlags, { query: "observatoire" }).some((clue) => clue.id === "foulard_marie")).toBe(true)
    expect(filterJournalClues(narrativeFlags, { query: "introuvable-xyz" })).toEqual([])
  })

  it("filtre les indices reliés et à relire", () => {
    const linked = new Set(["lettre_marie"])
    const relies = filterJournalClues(narrativeFlags, { filter: "relies", linkedIds: linked })
    const aRelire = filterJournalClues(narrativeFlags, { filter: "a_relire", linkedIds: linked })
    expect(relies.map((clue) => clue.id)).toEqual(["lettre_marie"])
    expect(aRelire.some((clue) => clue.id === "lettre_marie")).toBe(false)
    expect(aRelire.length).toBe(narrativeFlags.length - 1)
  })
})

describe("effets des hypothèses sur la fin", () => {
  it("ajoute la phrase de l'hypothèse retenue sans bloquer la fin", () => {
    const base = getPersonalizedEndingText("Texte de fin.", { endingId: "tresor_trouve", motivation: "verite", flags: [] })
    const withHypothesis = getPersonalizedEndingText("Texte de fin.", {
      endingId: "tresor_trouve",
      motivation: "verite",
      flags: [],
      hypotheses: { paternite_emile: { optionId: "paternite_plausible", clueIds: ["initiales_dechiffrees", "lettre_marie"] } },
    })
    expect(withHypothesis).toContain("paternité possible")
    expect(withHypothesis.length).toBeGreaterThan(base.length)
  })
})

describe("sauvegarde des hypothèses", () => {
  it("migre un schéma 5 vers le schéma 6 avec un carnet vide", () => {
    const repository = {
      readPrimary: () => JSON.stringify({ schemaVersion: 5, currentView: "map" }),
      readBackup: () => null,
      writePrimary: vi.fn(),
      writeBackup: vi.fn(),
      removePrimary: vi.fn(),
    }
    const result = loadGameStateWithStatus(repository)
    expect(result.state.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
    expect(result.state.hypotheses).toEqual({})
  })

  it("conserve un lien valide et écarte un lien sans preuve", () => {
    const repository = {
      readPrimary: () => JSON.stringify({
        schemaVersion: CURRENT_SCHEMA_VERSION,
        currentView: "map",
        flags: ["initiales_dechiffrees", "lettre_marie"],
        cluesFound: [],
        hypotheses: {
          paternite_emile: { optionId: "paternite_plausible", clueIds: ["initiales_dechiffrees", "lettre_marie"] },
          gardien_choix: { optionId: "gardien_volontaire", clueIds: ["initiales_dechiffrees"] },
        },
      }),
      readBackup: () => null,
      writePrimary: vi.fn(),
      writeBackup: vi.fn(),
      removePrimary: vi.fn(),
    }
    const result = loadGameStateWithStatus(repository)
    expect(result.state.hypotheses.paternite_emile).toEqual({ optionId: "paternite_plausible", clueIds: ["initiales_dechiffrees", "lettre_marie"] })
    expect(result.state.hypotheses.gardien_choix).toBeUndefined()
  })
})

describe("réducteur des hypothèses", () => {
  const baseState = {
    ...initialState,
    isLoaded: true,
    flags: ["initiales_dechiffrees", "lettre_marie"],
  }

  it("retient une hypothèse valide et écrit une note dans le journal", () => {
    const next = gameReducer(baseState, {
      type: "SET_HYPOTHESIS",
      payload: { questionId: "paternite_emile", optionId: "paternite_plausible", clueIds: ["initiales_dechiffrees", "lettre_marie"] },
    })
    expect(next.hypotheses.paternite_emile.optionId).toBe("paternite_plausible")
    expect(next.journalEntries.some((entry) => entry.id === "hypothese_paternite_emile")).toBe(true)
  })

  it("refuse une hypothèse sans indice et signale le manque", () => {
    const next = gameReducer(baseState, {
      type: "SET_HYPOTHESIS",
      payload: { questionId: "paternite_emile", optionId: "paternite_plausible", clueIds: [] },
    })
    expect(next.hypotheses).toEqual({})
    expect(next.notificationText).toContain("Reliez au moins")
  })

  it("délie une hypothèse et retire sa note", () => {
    const retained = gameReducer(baseState, {
      type: "SET_HYPOTHESIS",
      payload: { questionId: "paternite_emile", optionId: "paternite_plausible", clueIds: ["initiales_dechiffrees", "lettre_marie"] },
    })
    const cleared = gameReducer(retained, { type: "CLEAR_HYPOTHESIS", payload: "paternite_emile" })
    expect(cleared.hypotheses).toEqual({})
    expect(cleared.journalEntries.some((entry) => entry.id === "hypothese_paternite_emile")).toBe(false)
  })
})
