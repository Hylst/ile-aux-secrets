// =============================================
// Progression des objectifs de chapitre
// Un signal peut être une scène, un drapeau, un indice ou un objet.
// =============================================

/** Signaux qui décrivent un état de partie, pas un contenu de scène. */
export const OBJECTIVE_SENTINEL_SIGNALS = ["partie_terminee", "fin_inscrite"] as const

export type ObjectiveSentinelSignal = (typeof OBJECTIVE_SENTINEL_SIGNALS)[number]

export interface ObjectiveState {
  flags: string[]
  cluesFound: string[]
  discoveredZones: string[]
  inventory: string[]
  gameCompleted: boolean
  completedEndingId?: string | null
  endingHistory?: string[]
}

/**
 * Évalue un signal du contrat `chapterObjectives`.
 * Une fin n'est acquise que si elle figure dans l'historique : terminer une
 * partie ne coche plus automatiquement les objectifs post-jeu.
 */
export function isObjectiveSignalMet(signal: string, state: ObjectiveState): boolean {
  if (signal === "partie_terminee") return state.gameCompleted
  if (signal === "fin_inscrite") return (state.endingHistory?.length ?? 0) > 0
  if (state.endingHistory?.includes(signal)) return true
  return state.flags.includes(signal) ||
    state.cluesFound.includes(signal) ||
    state.discoveredZones.includes(signal) ||
    state.inventory.includes(signal)
}
