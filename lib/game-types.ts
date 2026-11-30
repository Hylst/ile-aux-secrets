import type { Choice, HotspotAction } from "./game-data"
import { NARRATIVE_EVENT_TYPES } from "./game-identifiers"

/** Conditions déclaratives évaluées avant l'exécution d'un choix narratif. */
export interface NarrativeConditions {
  requiresItems?: string[]
  requiresFlags?: string[]
  excludesFlags?: string[]
  once?: boolean
}

/** Effets déclaratifs appliqués par le reducer après un événement narratif. */
export interface NarrativeEffects {
  setFlags?: string[]
  clearFlags?: string[]
  addClue?: string
  journalText?: string
  notificationText?: string
}

export type NarrativeEvent =
  | { type: typeof NARRATIVE_EVENT_TYPES.CHOICE_MADE; choice: Choice }
  | { type: typeof NARRATIVE_EVENT_TYPES.FLAG_SET; flag: string }
  | { type: typeof NARRATIVE_EVENT_TYPES.FLAG_CLEARED; flag: string }
  | { type: typeof NARRATIVE_EVENT_TYPES.PUZZLE_SOLVED; puzzleId: string; flags?: string[]; clueId?: string; journalText?: string }
  | { type: typeof NARRATIVE_EVENT_TYPES.SCENE_ENTERED; sceneId: string }
  | { type: typeof NARRATIVE_EVENT_TYPES.HOTSPOT_ACTIVATED; hotspotId: string; action: HotspotAction }

export interface ContentValidationIssue {
  path: string
  message: string
}

export interface ContentRegistry {
  chapters: string[]
  scenes: string[]
  puzzles: string[]
  flags: string[]
}

export function uniqueIds(ids: string[]): string[] {
  return [...new Set(ids.filter(Boolean))]
}
