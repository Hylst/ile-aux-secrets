// Énigmes documentaires du procès des cartes.
// La logique de progression est séparée du rendu pour être testable sans navigateur.

export interface DocumentPuzzleItem {
  id: string
  label: string
  detail: string
}

export interface DocumentPuzzleDefinition {
  id: string
  zoneId: string
  outcomeFlag: string
  title: string
  intro: string
  question: string
  items: DocumentPuzzleItem[]
  displayOrder: string[]
  solution: string[]
  successText: string
  errorText: string
  journalText: string
}

export type DocumentPuzzleMode = "dates" | "cachets"
export type DocumentSequenceResult = "partial" | "solved" | "wrong"

export const documentPuzzles: Record<DocumentPuzzleMode, DocumentPuzzleDefinition> = {
  dates: {
    id: "dates_b14",
    zoneId: "archives_publiques",
    outcomeFlag: "enigme_dates_resolue",
    title: "Les trois dates du carton B-14",
    intro: "Trois pièces datées ont été posées hors de leur chemise. Replacez-les dans l'ordre du temps.",
    question: "Classez les trois pièces de la plus ancienne à la plus récente.",
    items: [
      { id: "inventaire", label: "Inventaire du fonds", detail: "Le cachet porte 1897. Une main ancienne a coté les cartes B-14." },
      { id: "copie", label: "Copie manuscrite", detail: "La copie est datée de 1961. La marge demande de ne pas communiquer sans la famille." },
      { id: "communications", label: "Registre des communications", detail: "Communication au musée en 1986, retour en 1988." },
    ],
    displayOrder: ["copie", "communications", "inventaire"],
    solution: ["inventaire", "copie", "communications"],
    successText: "1897, 1961, 1986 : l'inventaire précède la copie, qui précède la communication au musée.",
    errorText: "Les dates ne s'enchaînent pas ainsi. Reprenez par la pièce au cachet le plus ancien.",
    journalText: "J'ai rangé les trois pièces du carton B-14 dans l'ordre du temps : inventaire de 1897, copie de 1961, communication au musée de 1986. La famille est absente du premier document et demandeuse du dernier.",
  },
  cachets: {
    id: "cachets_b14",
    zoneId: "salle_audience",
    outcomeFlag: "enigme_cachets_resolue",
    title: "L'ordre des trois cachets",
    intro: "Le bordereau porte trois cachets superposés. Ils datent le trajet du carton B-14, pas celui des personnes.",
    question: "Reconstituez l'ordre des cachets, du premier appliqué au dernier.",
    items: [
      { id: "port", label: "Cachet du port", detail: "« PORT DE L'ÎLE, 12 NOV 1986 »." },
      { id: "musee", label: "Cachet du musée", detail: "« MUSÉE DES MARINES, JAN 1987 »." },
      { id: "archives", label: "Cachet des archives", detail: "« SERVICE DES ARCHIVES, MARS 1987 »." },
    ],
    displayOrder: ["archives", "port", "musee"],
    solution: ["port", "musee", "archives"],
    successText: "Le port a expédié, le musée a reçu, les archives ont classé. Le carton a suivi cet ordre.",
    errorText: "Un carton ne peut pas être classé avant d'être reçu. Reprenez par l'expédition.",
    journalText: "Les trois cachets du carton B-14 se suivent : le port en novembre 1986, le musée en janvier 1987, les archives en mars 1987. Le carton a voyagé, pas forcément la famille.",
  },
}

/** Résultat d'une séquence partielle, sans effet de bord ni rendu. */
export function documentSequenceResult(definition: DocumentPuzzleDefinition, sequence: string[]): DocumentSequenceResult {
  if (sequence.length === 0) return "partial"
  const lastIndex = sequence.length - 1
  if (sequence[lastIndex] !== definition.solution[lastIndex]) return "wrong"
  return sequence.length === definition.solution.length ? "solved" : "partial"
}

/** Vérifie qu'une définition reste jouable : solution complète, sans doublon, affichable. */
export function isDocumentPuzzleWellFormed(definition: DocumentPuzzleDefinition): boolean {
  const ids = definition.items.map((item) => item.id)
  const sameSet = (values: string[]) => values.length === ids.length && new Set(values).size === ids.length && values.every((value) => ids.includes(value))
  return sameSet(definition.solution) && sameSet(definition.displayOrder) && definition.solution.join() !== definition.displayOrder.join()
}
