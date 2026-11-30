import type { Choice, HotspotAction, Scene } from "./game-data"

/** Déclare une condition de progression lisible et réutilisable. */
export const requiresFlags = (...flags: string[]): Pick<Choice, "requires_flags"> => ({
  requires_flags: flags,
})

/** Déclare les conséquences de progression d'un choix. */
export const setsFlags = (...flags: string[]): Pick<Choice, "sets_flags"> => ({
  sets_flags: flags,
})

/** Déclare une entrée de journal produite par une interaction. */
export const journals = (journalText: string): Pick<Choice, "journalText"> => ({ journalText })

/** Déclare l'effet d'une interaction sans coupler le contenu à l'interface. */
export const sceneEffect = (target: string): HotspotAction => ({ type: "scene", target })

/** Vérifie rapidement qu'une scène possède une sortie jouable. */
export const hasPlayableExit = (scene: Pick<Scene, "choices" | "hotspots">): boolean =>
  scene.choices.length > 0 || (scene.hotspots ?? []).some((hotspot) => Boolean(hotspot.on_click || hotspot.on_use))
