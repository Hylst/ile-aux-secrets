// =============================================
// Recherche et filtres du journal
// Aucune dépendance React : testable directement.
// =============================================

import { gameMap, narrativeFlags, type NarrativeFlag } from "./game-data"

export type ClueFilter = "tous" | "a_relire" | "relies"

export function normalizeJournalQuery(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
}

export function clueSearchText(clue: NarrativeFlag): string {
  const zoneNames = gameMap.zones
    .filter((zone) => zone.relatedClueIds?.includes(clue.id))
    .map((zone) => zone.name)
  return normalizeJournalQuery([
    clue.label,
    clue.description,
    clue.observation,
    clue.interpretation,
    clue.conclusion,
    clue.nextStep,
    ...zoneNames,
  ].join(" "))
}

export function filterJournalClues(
  clues: NarrativeFlag[],
  options: { query?: string; filter?: ClueFilter; linkedIds?: ReadonlySet<string> } = {},
): NarrativeFlag[] {
  const query = normalizeJournalQuery(options.query ?? "")
  const filter = options.filter ?? "tous"
  const linkedIds = options.linkedIds ?? new Set<string>()
  return clues.filter((clue) => {
    if (filter === "a_relire" && linkedIds.has(clue.id)) return false
    if (filter === "relies" && !linkedIds.has(clue.id)) return false
    if (!query) return true
    return clueSearchText(clue).includes(query)
  })
}

/** Indices découverts non encore reliés à une hypothèse. */
export function cluesToRevisit(clues: NarrativeFlag[], linkedIds: ReadonlySet<string>): NarrativeFlag[] {
  return clues.filter((clue) => !linkedIds.has(clue.id))
}

export function allClueSearchEntries(): NarrativeFlag[] {
  return narrativeFlags
}
