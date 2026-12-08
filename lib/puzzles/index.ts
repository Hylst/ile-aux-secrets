import type { GameMap, Hotspot } from "../game-data"

export type PuzzleId = string
export type PuzzleDefinition = Hotspot

/** Drapeaux posés par les puzzles interactifs, hors actions de scène. */
export const puzzleOutcomeFlags = ["sequence_pierres", "enigme_dates_resolue", "enigme_cachets_resolue"] as const

export function getPuzzles(map: GameMap): Hotspot[] {
  return map.zones.flatMap((zone) => zone.scene.hotspots ?? [])
}

export function getPuzzleIds(map: GameMap): PuzzleId[] {
  return getPuzzles(map).map((puzzle) => puzzle.id)
}
