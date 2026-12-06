import { chapterObjectives, gameMap } from "../game-data"
import { narrativeFlagIds } from "../flags"
import { getHypothesisOption, getHypothesisQuestion } from "../hypotheses"
import type { GameState } from "../game-context"

const zoneIds = new Set(gameMap.zones.map((zone) => zone.id))
const itemIds = new Set(gameMap.items.map((item) => item.id))
const endingIds = new Set(gameMap.endings.map((ending) => ending.id))
const chapterIds = new Set(Object.keys(chapterObjectives))
const flagIds = new Set(narrativeFlagIds)

function assertUniqueKnownIds(values: string[], knownIds: Set<string>, label: string): void {
  if (new Set(values).size !== values.length) throw new Error(`État invalide : ${label} contient des doublons`)
  if (values.some((value) => !knownIds.has(value))) throw new Error(`État invalide : ${label} contient une référence inconnue`)
}

export function assertStateInvariant(state: GameState): void {
  if (state.currentZoneId !== null && !zoneIds.has(state.currentZoneId)) {
    throw new Error(`État invalide : scène inconnue « ${state.currentZoneId} »`)
  }
  assertUniqueKnownIds(state.inventory, itemIds, "inventaire")
  assertUniqueKnownIds(state.unlockedZones, zoneIds, "zones déverrouillées")
  assertUniqueKnownIds(state.discoveredZones, zoneIds, "zones découvertes")
  assertUniqueKnownIds(state.flags, flagIds, "flags")
  if (!chapterIds.has(state.chapterId)) throw new Error("État invalide : chapitre inconnu")
  if (state.endingId !== null && !endingIds.has(state.endingId)) throw new Error("État invalide : fin inconnue")
  if (state.completedEndingId !== null && !endingIds.has(state.completedEndingId)) throw new Error("État invalide : historique de fin inconnu")
  if (state.gameCompleted !== (state.completedEndingId !== null)) throw new Error("État invalide : partie terminée incohérente")
  if (state.completedEndingId !== null && !state.endingHistory.includes(state.completedEndingId)) {
    throw new Error("État invalide : fin terminée absente de l'historique")
  }
  if (!Number.isFinite(state.volume) || state.volume < 0 || state.volume > 1) {
    throw new Error("État invalide : volume hors limites")
  }
  if (Object.values(state.visitCount).some((count) => !Number.isInteger(count) || count < 0)) {
    throw new Error("État invalide : compteur de visite négatif ou non entier")
  }
  for (const [questionId, link] of Object.entries(state.hypotheses)) {
    const question = getHypothesisQuestion(questionId)
    const option = getHypothesisOption(questionId, link.optionId)
    if (!question || !option) throw new Error(`État invalide : hypothèse inconnue « ${questionId} »`)
    if (link.clueIds.length < option.minimumClues || link.clueIds.length > 3) {
      throw new Error(`État invalide : nombre d'indices incohérent pour « ${questionId} »`)
    }
    assertUniqueKnownIds(link.clueIds, new Set(option.evidence.map((evidence) => evidence.clueId)), `hypothèse ${questionId}`)
  }
}

export function canEnterZone(state: GameState, zoneId: string): boolean {
  const zone = gameMap.zones.find((candidate) => candidate.id === zoneId)
  if (!zone || !state.unlockedZones.includes(zoneId)) return false
  return !zone.requires_item || state.inventory.includes(zone.requires_item)
}

export function canUseChoice(state: GameState, choice: { requires_item?: string; requires_flags?: string[]; once?: boolean; id?: string; text: string }): boolean {
  if (choice.requires_item && !state.inventory.includes(choice.requires_item)) return false
  if (choice.requires_flags?.some((flag) => !state.flags.includes(flag))) return false
  const choiceId = choice.id ?? choice.text
  return !choice.once || !state.choiceHistory.includes(choiceId)
}
