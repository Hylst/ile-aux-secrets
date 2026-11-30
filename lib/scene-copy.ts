import type { Scene } from "./game-data"

export interface SceneVisitSnapshot {
  visitCount: number
  flags: readonly string[]
  inventory: readonly string[]
}

export function selectSceneNarrativeText(scene: Scene, snapshot: SceneVisitSnapshot): string {
  if (snapshot.visitCount < 2) return scene.text

  const revisit = scene.revisitDescriptions
    ?.filter((entry) =>
      (entry.requires_flags ?? []).every((flag) => snapshot.flags.includes(flag)) &&
      (entry.requires_items ?? []).every((item) => snapshot.inventory.includes(item)),
    )
    .sort((a, b) =>
      (b.requires_flags?.length ?? 0) + (b.requires_items?.length ?? 0) -
      ((a.requires_flags?.length ?? 0) + (a.requires_items?.length ?? 0)),
    )[0]

  return revisit?.text ?? scene.text
}
