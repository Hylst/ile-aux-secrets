import { describe, expect, it } from "vitest"
import { gameMap } from "./game-data"
import {
  DEFAULT_SCENE_ASPECT,
  LEGACY_SCENE_STAGE_ASPECT,
  WIDE_SCENE_DESKTOP_ASPECT,
  getHotspotAnchor,
  getSceneAspectRatio,
  hotspotDistance,
  sceneAssetName,
} from "./scene-geometry"

describe("geometrie des scenes", () => {
  it("conserve le ratio natif des illustrations carrees et larges", () => {
    expect(getSceneAspectRatio("./assets/images/scenes/village_scene.webp")).toBe(1)
    expect(getSceneAspectRatio("./assets/images/scenes/phare_scene.webp")).toBeCloseTo(1376 / 768, 4)
    expect(getSceneAspectRatio("./assets/images/scenes/inconnue.webp")).toBe(DEFAULT_SCENE_ASPECT)
    expect(sceneAssetName("./assets/images/scenes/village_scene.webp")).toBe("village_scene.webp")
  })

  it("reprojette les ancrages historiques dans l'espace de l'image", () => {
    const village = gameMap.zones.find((zone) => zone.id === "village")!
    const taverne = village.scene.hotspots!.find((hotspot) => hotspot.id === "taverne")!
    const anchor = getHotspotAnchor(taverne.coords, village.scene.background)
    expect(anchor.x).toBeCloseTo(45, 1)
    expect(anchor.y).toBeCloseTo(47.38, 1)

    const phare = gameMap.zones.find((zone) => zone.id === "phare")!
    const lentille = phare.scene.hotspots!.find((hotspot) => hotspot.id === "lentille_phare")!
    const lentilleAnchor = getHotspotAnchor(lentille.coords, phare.scene.background)
    expect(lentilleAnchor.x).toBeCloseTo(70, 1)
    expect(lentilleAnchor.y).toBeCloseTo(42.16, 1)
  })

  it("garde chaque medaillon dans l'image et espace les points proches en 320", () => {
    const stageWidth = 296
    for (const zone of gameMap.zones) {
      const hotspots = zone.scene.hotspots ?? []
      if (hotspots.length === 0) continue
      const stageHeight = stageWidth / getSceneAspectRatio(zone.scene.background)
      const anchors = hotspots.map((hotspot) => ({
        id: hotspot.id,
        ...getHotspotAnchor(hotspot.coords, zone.scene.background),
      }))

      for (const anchor of anchors) {
        const x = (anchor.x / 100) * stageWidth
        const y = (anchor.y / 100) * stageHeight
        expect(x, `${zone.id}/${anchor.id} bord gauche`).toBeGreaterThanOrEqual(24)
        expect(x, `${zone.id}/${anchor.id} bord droit`).toBeLessThanOrEqual(stageWidth - 24)
        expect(y, `${zone.id}/${anchor.id} bord haut`).toBeGreaterThanOrEqual(24)
        expect(y, `${zone.id}/${anchor.id} bord bas`).toBeLessThanOrEqual(stageHeight - 24)
      }

      for (let index = 0; index < anchors.length; index++) {
        for (let next = index + 1; next < anchors.length; next++) {
          const distance = hotspotDistance(anchors[index], anchors[next], stageWidth, stageHeight)
          expect(distance, `${zone.id}/${anchors[index].id}/${anchors[next].id}`).toBeGreaterThanOrEqual(48)
        }
      }
    }
  })

  it("documente l'ancien cadre qui servait de reference aux coordonnees", () => {
    expect(LEGACY_SCENE_STAGE_ASPECT).toBeCloseTo(2.857, 3)
    expect(WIDE_SCENE_DESKTOP_ASPECT).toBeGreaterThan(1.1)
    expect(WIDE_SCENE_DESKTOP_ASPECT).toBeLessThan(1.3)
  })

  it("garde les medaillons dans la fenetre 6/5 des scenes larges sur desktop", () => {
    const stageWidth = 519
    const stageHeight = stageWidth / WIDE_SCENE_DESKTOP_ASPECT
    for (const zone of gameMap.zones) {
      const sourceAspect = getSceneAspectRatio(zone.scene.background)
      if (sourceAspect <= 1.1) continue
      const sourceWidth = stageWidth * (sourceAspect / WIDE_SCENE_DESKTOP_ASPECT)
      const sourceLeft = (stageWidth - sourceWidth) / 2
      for (const hotspot of zone.scene.hotspots ?? []) {
        const anchor = getHotspotAnchor(hotspot.coords, zone.scene.background)
        const x = sourceLeft + (anchor.x / 100) * sourceWidth
        const y = (anchor.y / 100) * stageHeight
        expect(x, `${zone.id}/${hotspot.id} bord gauche`).toBeGreaterThanOrEqual(24)
        expect(x, `${zone.id}/${hotspot.id} bord droit`).toBeLessThanOrEqual(stageWidth - 24)
        expect(y, `${zone.id}/${hotspot.id} bord haut`).toBeGreaterThanOrEqual(24)
        expect(y, `${zone.id}/${hotspot.id} bord bas`).toBeLessThanOrEqual(stageHeight - 24)
      }
    }
  })

  it("garde les medaillons dans la fenetre 4/3 des scenes carrees sur mobile", () => {
    const stageWidth = 296
    const stageHeight = stageWidth / (4 / 3)
    const sourceHeight = stageWidth
    const sourceTop = (stageHeight - sourceHeight) / 2
    for (const zone of gameMap.zones) {
      const sourceAspect = getSceneAspectRatio(zone.scene.background)
      if (sourceAspect !== 1) continue
      for (const hotspot of zone.scene.hotspots ?? []) {
        const anchor = getHotspotAnchor(hotspot.coords, zone.scene.background)
        const x = (anchor.x / 100) * stageWidth
        const y = sourceTop + (anchor.y / 100) * sourceHeight
        expect(x, `${zone.id}/${hotspot.id} bord gauche`).toBeGreaterThanOrEqual(24)
        expect(x, `${zone.id}/${hotspot.id} bord droit`).toBeLessThanOrEqual(stageWidth - 24)
        expect(y, `${zone.id}/${hotspot.id} bord haut`).toBeGreaterThanOrEqual(24)
        expect(y, `${zone.id}/${hotspot.id} bord bas`).toBeLessThanOrEqual(stageHeight - 24)
      }
    }
  })
})
