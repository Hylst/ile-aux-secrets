import type { GameMap, Hotspot } from "../game-data"

export type PuzzleId = string
export type PuzzleDefinition = Hotspot

export function getPuzzles(map: GameMap): Hotspot[] {
  return map.zones.flatMap((zone) => zone.scene.hotspots ?? [])
}

export function getPuzzleIds(map: GameMap): PuzzleId[] {
  return getPuzzles(map).map((puzzle) => puzzle.id)
}
