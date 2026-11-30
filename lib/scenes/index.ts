import type { GameMap, Scene, Zone } from "../game-data"

export type SceneId = string
export type SceneDefinition = Scene

export function getScenes(map: GameMap): Zone[] {
  return map.zones
}

export function getScene(map: GameMap, sceneId: SceneId): Scene | undefined {
  return map.zones.find((zone) => zone.id === sceneId)?.scene
}

export function getSceneIds(map: GameMap): SceneId[] {
  return map.zones.map((zone) => zone.id)
}
