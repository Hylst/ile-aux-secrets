import type { Ending } from "../game-data"
import { gameMap } from "../game-data"
import type { GameState } from "../game-context"

export const selectCurrentZone = (state: GameState) =>
  gameMap.zones.find((zone) => zone.id === state.currentZoneId)

export const selectHasItem = (state: GameState, itemId: string) => state.inventory.includes(itemId)
export const selectIsZoneUnlocked = (state: GameState, zoneId: string) => state.unlockedZones.includes(zoneId)
export const selectIsZoneDiscovered = (state: GameState, zoneId: string) => state.discoveredZones.includes(zoneId)
export const selectIsHotspotInteracted = (state: GameState, hotspotId: string) => state.interactedHotspots.includes(hotspotId)
export const selectZoneVisitCount = (state: GameState, zoneId: string) => state.visitCount[zoneId] ?? 0

const progressZoneIds = new Set(gameMap.zones.filter((zone) => (zone.coords.width ?? 0) > 0).map((zone) => zone.id))
const progressTotal = progressZoneIds.size + gameMap.items.length

/** Progression agrégée utilisée par le HUD, la carte et les annonces accessibles. */
export function selectProgress(state: GameState) {
  const discovered = state.discoveredZones.filter((zoneId) => progressZoneIds.has(zoneId)).length
  const value = Math.min(progressTotal, discovered + state.inventory.length)
  return { value, total: progressTotal, percent: Math.round((value / progressTotal) * 100) }
}

/** État de reprise exposé sans dépendre de la présentation de l'écran titre. */
export function selectResumeState(state: GameState) {
  const zone = state.currentZoneId ? gameMap.zones.find((candidate) => candidate.id === state.currentZoneId) : undefined
  return {
    available: state.currentZoneId !== null || state.discoveredZones.length > 0 ||
      state.playerName.trim().length > 0 || state.motivation !== null || state.gameCompleted,
    label: state.currentZoneId ? `Reprendre à ${zone?.name ?? state.currentZoneId}` : "Reprendre l'aventure",
  }

}

/** Préférences audio prêtes à être consommées par les contrôles et annonces. */
export function selectAudioState(state: GameState) {
  const volumePercent = Math.round(state.volume * 100)
  return {
    musicEnabled: state.musicEnabled,
    sfxEnabled: state.sfxEnabled,
    volumePercent,
    label: `${state.musicEnabled ? "Musique activée" : "Musique désactivée"}, ${state.sfxEnabled ? "effets sonores activés" : "effets sonores désactivés"}, volume ${volumePercent} %`,
  }
}

/** Contrat vocal unique pour les annonces d'état, indépendant du rendu visuel. */
export function selectAccessibleGameStatus(state: GameState) {
  const progress = selectProgress(state)
  const audio = selectAudioState(state)
  const recovery = state.recoveryMessage ? ` ${state.recoveryMessage}` : ""
  const narrative = state.notificationText || state.dialogText || ""
  const event = state.lastNarrativeEvent ? ` Dernier événement : ${state.lastNarrativeEvent}.` : ""
  return {
    status: state.offlineStatus,
    announcement: `Chapitre ${state.chapterId}. État de la partie : ${state.offlineStatus}. Progression : ${progress.percent} pour cent. ${audio.label}.${event}${narrative ? ` ${narrative}` : ""}${recovery}`,
  }
}

export function selectAvailableEnding(state: GameState): Ending | null {
  return [...gameMap.endings]
    .sort((a, b) => b.condition.has_items.length - a.condition.has_items.length)
    .find((ending) =>
      ending.condition.has_items.every((item) => state.inventory.includes(item)) &&
      (!ending.condition.visited_zones || ending.condition.visited_zones.every((zone) => state.discoveredZones.includes(zone))) &&
      (!ending.condition.not_has_items || ending.condition.not_has_items.every((item) => !state.inventory.includes(item))) &&
      (!ending.condition.requires_flags || ending.condition.requires_flags.every((flag) => state.flags.includes(flag)))
    ) ?? null
}
