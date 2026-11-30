import type { Choice, HotspotAction } from "../game-data"
import { NARRATIVE_EVENT_TYPES } from "../game-identifiers"
import type { NarrativeEvent } from "../game-types"

export type GameEvent =
  | { type: typeof NARRATIVE_EVENT_TYPES.SCENE_ENTERED; sceneId: string }
  | { type: typeof NARRATIVE_EVENT_TYPES.CHOICE_MADE; choice: Choice }
  | { type: typeof NARRATIVE_EVENT_TYPES.FLAG_SET; flag: string }
  | { type: typeof NARRATIVE_EVENT_TYPES.FLAG_CLEARED; flag: string }
  | { type: typeof NARRATIVE_EVENT_TYPES.PUZZLE_SOLVED; puzzleId: string; flags?: string[]; clueId?: string; journalText?: string }
  | { type: typeof NARRATIVE_EVENT_TYPES.HOTSPOT_ACTIVATED; hotspotId: string; action: HotspotAction }

export function toNarrativeEvent(event: GameEvent): NarrativeEvent {
  return event as NarrativeEvent
}

export function sceneEntered(sceneId: string): GameEvent {
  return { type: NARRATIVE_EVENT_TYPES.SCENE_ENTERED, sceneId }
}

export function choiceMade(choice: Choice): GameEvent {
  return { type: NARRATIVE_EVENT_TYPES.CHOICE_MADE, choice }
}

export function flagSet(flag: string): GameEvent {
  return { type: NARRATIVE_EVENT_TYPES.FLAG_SET, flag }
}

export function flagCleared(flag: string): GameEvent {
  return { type: NARRATIVE_EVENT_TYPES.FLAG_CLEARED, flag }
}

export function puzzleSolved(puzzleId: string, details: Omit<Extract<GameEvent, { type: typeof NARRATIVE_EVENT_TYPES.PUZZLE_SOLVED }>, "type" | "puzzleId"> = {}): GameEvent {
  return { type: NARRATIVE_EVENT_TYPES.PUZZLE_SOLVED, puzzleId, ...details }
}

export function hotspotActivated(hotspotId: string, action: HotspotAction): GameEvent {
  return { type: NARRATIVE_EVENT_TYPES.HOTSPOT_ACTIVATED, hotspotId, action }
}
