// =============================================
// Progression des objectifs de chapitre
// Un signal peut être une scène, un drapeau, un indice ou un objet.
// =============================================

export interface ObjectiveState {
  flags: string[]
  cluesFound: string[]
  discoveredZones: string[]
  inventory: string[]
  gameCompleted: boolean
}

/**
 * Évalue un signal du contrat `chapterObjectives`.
 * Les fins servent de signal pour l'épilogue : elles sont acquises dès que
 * la partie est terminée, quel que soit le chemin choisi.
 */
export function isObjectiveSignalMet(signal: string, state: ObjectiveState): boolean {
  if (state.gameCompleted) return true
  return state.flags.includes(signal) ||
    state.cluesFound.includes(signal) ||
    state.discoveredZones.includes(signal) ||
    state.inventory.includes(signal)
}
