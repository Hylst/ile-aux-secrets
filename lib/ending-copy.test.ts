import { describe, expect, it } from "vitest"
import { formatEndingLabel, getEndingRationale, getPersonalizedEndingText } from "./ending-copy"

const base = {
  endingId: "tresor_trouve",
  motivation: "verite",
  flags: [] as string[],
}

describe("textes de fin", () => {
  it("nomme les quatre fins", () => {
    expect(formatEndingLabel("tresor_trouve")).toBe("Trésor découvert")
    expect(formatEndingLabel("depart_sans_tresor")).toBe("Départ sans trésor")
    expect(formatEndingLabel("explorateur_complet")).toBe("Explorateur accompli")
    expect(formatEndingLabel("la_passeuse")).toBe("La Passeuse")
    expect(formatEndingLabel("fin_inconnue")).toBe("fin inconnue")
  })

  it("explique la quatrième fin sans effacer les autres", () => {
    const rationale = getEndingRationale({ ...base, endingId: "la_passeuse", flags: ["page_marge_1782"] })
    expect(rationale).toContain("quatrième fin")
    expect(rationale).toContain("ne remplace pas les trois autres")
  })

  it("ajoute un épilogue quand le pacte est protégé", () => {
    const text = getPersonalizedEndingText("Fin.", { ...base, flags: ["choix_protection"] })
    expect(text).toContain("protéger le pacte")
  })

  it("ajoute un épilogue quand la vérité est préparée", () => {
    const text = getPersonalizedEndingText("Fin.", { ...base, flags: ["choix_revelation"] })
    expect(text).toContain("préparer la transmission")
  })

  it("relie la fin aux choix d'Anselmo et à la trace de Marie", () => {
    const text = getPersonalizedEndingText("Fin.", { ...base, flags: ["anselmo_prudent", "trace_marie"] })
    expect(text).toContain("prudence envers Anselmo")
    expect(text).toContain("trace bleue de Marie")
  })

  it("explique la fin trésor avec la transmission choisie", () => {
    const rationale = getEndingRationale({ ...base, flags: ["choix_protection"] })
    expect(rationale).toContain("preuves de la fresque")
    expect(rationale).toContain("protéger le pacte")
  })

  it("ne prétend pas que les preuves manquaient quand le joueur choisit de repartir", () => {
    const rationale = getEndingRationale({
      endingId: "depart_sans_tresor",
      motivation: "verite",
      flags: ["fresque_observee", "initiales_dechiffrees"],
    })
    expect(rationale).toContain("réuni les preuves")
    expect(rationale).not.toContain("avant que les preuves ne convergent")
  })

  it("reconnaît le foulard bleu comme trace de Marie", () => {
    const text = getPersonalizedEndingText("Fin.", { ...base, flags: ["foulard_marie"] })
    expect(text).toContain("trace bleue de Marie")
  })
})
