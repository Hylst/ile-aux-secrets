import type { Coords } from "./game-data"

// Les hotspots ont ete places dans une scene de 1440 x 504 (56svh sur 900)
// avant que la mise en page ne devienne adaptative. On conserve ces ancrages
// historiques et on les reprojette dans l'espace de l'image source, pour que
// le medaillon reste sur le meme detail en 320 comme en 1920.

const SCENE_ASSET_ASPECTS: Record<string, number> = {
  "clairiere_scene.webp": 1,
  "ending_departure.webp": 1,
  "epave_interieur.webp": 1,
  "foret_scene.webp": 1,
  "greffe_maritime_scene.webp": 1312 / 736,
  "quai_lettres_scene.webp": 1312 / 736,
  "atelier_emile_scene.webp": 1312 / 736,
  "jardin_marees_scene.webp": 1312 / 736,
  "grotte_scene.webp": 1,
  "montagne_scene.webp": 1,
  "plage_scene.webp": 1,
  "tresor_bonus.webp": 1,
  "tresor_final.webp": 1,
  "village_scene.webp": 1,
  "ancres_scene.webp": 1376 / 768,
  "archive_maritime_scene.webp": 1376 / 768,
  "cabane_cartographe_scene.webp": 1376 / 768,
  "chapelle_memoires_scene.webp": 1376 / 768,
  "chapelle_basse_scene.webp": 1,
  "maison_emile_seuil_scene.webp": 1,
  "maison_emile_scene.webp": 1,
  "cove_lanternes_scene.webp": 1376 / 768,
  "jardin_lucioles_scene.webp": 1376 / 768,
  "lagune_echo_scene.webp": 1376 / 768,
  "observatoire_nuit_scene.webp": 1376 / 768,
  "observatoire_scene.webp": 1376 / 768,
  "phare_scene.webp": 1376 / 768,
  "sanctuaire_scene.webp": 1376 / 768,
  "station_radio_scene.webp": 1376 / 768,
  "tresor_detail.webp": 1376 / 768,
}

export const LEGACY_SCENE_STAGE_ASPECT = 1440 / 504
export const DEFAULT_SCENE_ASPECT = 16 / 9
export const WIDE_SCENE_DESKTOP_ASPECT = 1.2

export function sceneAssetName(background: string): string {
  return background.split("/").pop() ?? background
}

export function getSceneAspectRatio(background: string): number {
  return SCENE_ASSET_ASPECTS[sceneAssetName(background)] ?? DEFAULT_SCENE_ASPECT
}

const clampPercent = (value: number) => Math.min(100, Math.max(0, value))

/**
 * Reprojette le centre d'un hotspot historique dans l'espace de l'image.
 * L'image source remplit toute la largeur ; seul l'axe vertical etait rogne
 * par l'ancienne scene cinema.
 */
export function getHotspotAnchor(coords: Coords, background: string): { x: number; y: number } {
  const sourceAspect = getSceneAspectRatio(background)
  const visibleFraction = Math.min(1, sourceAspect / LEGACY_SCENE_STAGE_ASPECT)
  const cropTop = (1 - visibleFraction) / 2
  const centerX = coords.x + (coords.width ?? 0) / 2
  const centerY = coords.y + (coords.height ?? 0) / 2
  const sourceY = cropTop + (centerY / 100) * visibleFraction

  return {
    x: Number(clampPercent(centerX).toFixed(2)),
    y: Number(clampPercent(sourceY * 100).toFixed(2)),
  }
}

/** Distance minimale, en pixels, entre deux medaillons pour un stage donne. */
export function hotspotDistance(
  first: { x: number; y: number },
  second: { x: number; y: number },
  stageWidth: number,
  stageHeight: number,
): number {
  const dx = ((first.x - second.x) / 100) * stageWidth
  const dy = ((first.y - second.y) / 100) * stageHeight
  return Math.hypot(dx, dy)
}
