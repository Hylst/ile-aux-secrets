// =============================================
// La dernière marée : décisions finales et épilogues.
// Séparé du rendu pour être testé sans React.
// =============================================

export type FinalDecision = "rester" | "partir" | "revenir"

export const FINAL_DECISION_FLAGS: Record<FinalDecision, string> = {
  rester: "derniere_maree_rester",
  partir: "derniere_maree_partir",
  revenir: "derniere_maree_revenir",
}

export const DERNIERE_MAREE_FLAGS = [
  "derniere_maree_choisie",
  ...Object.values(FINAL_DECISION_FLAGS),
] as const

export function getFinalDecision(flags: readonly string[]): FinalDecision | null {
  const found = (Object.keys(FINAL_DECISION_FLAGS) as FinalDecision[]).find((decision) =>
    flags.includes(FINAL_DECISION_FLAGS[decision]),
  )
  return found ?? null
}

export function getFinalDecisionLabel(decision: FinalDecision | null): string {
  if (decision === "rester") return "Rester et tenir la veille"
  if (decision === "partir") return "Partir avec la page"
  if (decision === "revenir") return "Laisser la page et revenir"
  return "Décision non prise"
}

export function getFinalDecisionSentence(decision: FinalDecision | null): string {
  if (decision === "rester") return "Vous restez. La page reste sur l'île, au moins tant que quelqu'un tient le quai."
  if (decision === "partir") return "Vous partez. La page voyage avec vous, hors des archives."
  if (decision === "revenir") return "Vous repartez en laissant la page au quai. Ce n'est pas un abandon, c'est une adresse."
  return ""
}

/** Variante d'épilogue d'une fin, une fois la dernière marée vécue. */
const DERNIERE_MAREE_EPILOGUES: Record<string, string> = {
  tresor_trouve:
    "La dernière marée vous a ramené à la plage avec une page sans écriture. Le trésor que vous aviez ouvert n'était pas une fortune : c'était de quoi continuer à écrire.",
  explorateur_complet:
    "Vous aviez tout vu, ou presque. La dernière marée vous a montré ce que les inventaires ne classent pas : une page sans titre, laissée à celui qui saurait la lire.",
  depart_sans_tresor:
    "Vous étiez reparti les mains vides. La mer vous a rendu une page, comme si votre départ avait laissé une place à remplir.",
  la_passeuse:
    "Vous aviez choisi ce qui se transmet. La dernière marée ne vous demande pas de repasser : elle vous demande de signer ce que vous transmettez.",
  le_dernier_veilleur:
    "Vous teniez la salle ouverte. La dernière marée vous appelle dehors, au moment où la veille doit changer de main ou de lieu.",
}

export function getDerniereMareeEpilogue(endingId: string | null, flags: readonly string[]): string {
  if (!flags.includes("derniere_maree_choisie")) return ""
  const epilogue = endingId ? DERNIERE_MAREE_EPILOGUES[endingId] ?? "" : ""
  const decision = getFinalDecisionSentence(getFinalDecision(flags))
  return [epilogue, decision].filter(Boolean).join(" ")
}
