import { describe, expect, it } from "vitest"
import { personalizeText } from "./personalization"
import { getPersonalizedEndingText } from "./ending-copy"
import { gameReducer, initialState } from "./game-context"

describe("nom du narrateur", () => {
  it("remplace la clause de prénom quand un nom est choisi", () => {
    expect(personalizeText("Il entre.{prenom_clause}", "Ariane"))
      .toBe("Il entre. Il vous appelle « Ariane » et vous fait signe d'entrer.")
  })

  it("retire la clause sans laisser de trou quand aucun nom n'est choisi", () => {
    expect(personalizeText("Il entre.{prenom_clause}", "")).toBe("Il entre.")
    expect(personalizeText("Un.{prenom_clause} Deux.", "  ")).toBe("Un. Deux.")
  })

  it("nomme le narrateur dans une fin quand le registre a été lu", () => {
    const text = getPersonalizedEndingText("Fin.", {
      endingId: "tresor_trouve",
      motivation: "verite",
      flags: ["registre_veilleurs"],
      playerName: "Ariane",
    })
    expect(text).toContain("Ariane")
    expect(text).toContain("registre")
  })

  it("ajoute le choix fait chez Émile à l'épilogue", () => {
    const registers = getPersonalizedEndingText("Fin.", {
      endingId: "tresor_trouve",
      motivation: "verite",
      flags: ["emile_registres"],
    })
    expect(registers).toContain("montré les registres à Émile")

    const calm = getPersonalizedEndingText("Fin.", {
      endingId: "tresor_trouve",
      motivation: "verite",
      flags: ["emile_version_apaisee"],
    })
    expect(calm).toContain("version apaisée")

    const left = getPersonalizedEndingText("Fin.", {
      endingId: "depart_sans_tresor",
      motivation: "verite",
      flags: ["emile_sans_voir"],
    })
    expect(left).toContain("sans voir Émile")
  })

  it("nomme le joueur dans la première réponse d'Anselmo", () => {
    const opening = "Ah, tu es donc venu, enfant de Moreau..."
    const next = gameReducer({ ...initialState, playerName: "Ariane", motivation: "verite" }, {
      type: "SHOW_DIALOG",
      payload: opening,
    })
    expect(next.dialogText).toContain("Ariane")
    expect(next.dialogText).toContain("la vérité que tu veux")

    const unnamed = gameReducer({ ...initialState, playerName: "", motivation: "verite" }, {
      type: "SHOW_DIALOG",
      payload: opening,
    })
    expect(unnamed.dialogText).not.toContain("Ariane")
    expect(unnamed.dialogText).toContain("Si c'est la vérité")
  })
})
