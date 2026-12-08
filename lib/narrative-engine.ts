import type { Choice, GameMap, HotspotAction, Zone } from "./game-data"
import type { NarrativeConditions, NarrativeEffects, NarrativeEvent } from "./game-types"
import { NARRATIVE_EVENT_TYPES } from "./game-identifiers"
import { chapterObjectives, postGameObjectives } from "./acts"
import { terminalNarrativeFlagIds } from "./flags"

export interface NarrativeSnapshot {
  inventory: string[]
  flags: string[]
  discoveredZones: string[]
  choiceHistory: string[]
  currentZoneId: string | null
  /** Une route de post-jeu ne s'ouvre qu'après une première fin. */
  gameCompleted?: boolean
}

export interface TransitionCheck {
  allowed: boolean
  reason?: string
}

export interface TransitionIssue {
  path: string
  message: string
}

/**
 * Un choix masqué n'apparaît que lorsque sa route est ouverte.
 * Les routes de post-jeu restent visibles après la première fin pour montrer
 * leurs préconditions, sauf si `hideUntilFlags` demande de les cacher encore.
 */
export function isChoiceVisible(choice: Choice, snapshot: NarrativeSnapshot, map: GameMap): boolean {
  if (!choice.hideUntilAvailable) return true
  if (choice.requires_completed_game && snapshot.gameCompleted !== true) return false
  if ((choice.hideUntilFlags ?? []).some((flag) => !snapshot.flags.includes(flag))) return false
  if (choice.requires_completed_game) return true
  return checkChoice(choice, snapshot, map).allowed
}

export function checkChoice(choice: Choice, snapshot: NarrativeSnapshot, map: GameMap): TransitionCheck {
  const choiceId = choice.id ?? choice.text
  if (choice.once && snapshot.choiceHistory.includes(choiceId)) {
    return { allowed: false, reason: "Cette décision a déjà été prise." }
  }
  if (choice.requires_completed_game && snapshot.gameCompleted !== true) {
    return { allowed: false, reason: choice.hint ?? "Cette route ne s'ouvre qu'après une première fin." }
  }
  if (choice.requires_item && !snapshot.inventory.includes(choice.requires_item)) {
    const item = map.items.find((entry) => entry.id === choice.requires_item)
    return { allowed: false, reason: `Il vous faut : ${item?.name ?? choice.requires_item}` }
  }
  if (choice.action === "goto_zone" && choice.target) {
    const targetZone = map.zones.find((zone) => zone.id === choice.target)
    if (targetZone?.requires_item && !snapshot.inventory.includes(targetZone.requires_item)) {
      const item = map.items.find((entry) => entry.id === targetZone.requires_item)
      return { allowed: false, reason: `Il vous faut : ${item?.name ?? targetZone.requires_item}` }
    }
  }
  const missingFlag = (choice.requires_flags ?? []).find((flag) => !snapshot.flags.includes(flag))
  if (missingFlag) return { allowed: false, reason: choice.hint ?? "Vous ne possédez pas encore les indices nécessaires." }
  if ((choice.action === "goto_zone" || choice.action === "goto_scene") && !choice.target) {
    return { allowed: false, reason: "Cette transition narrative est indisponible." }
  }
  if (choice.action === "goto_zone" && choice.target && !map.zones.some((zone) => zone.id === choice.target)) {
    return { allowed: false, reason: "La destination de cette transition n'existe pas." }
  }
  if (choice.action === "ending" && choice.target && !map.endings.some((ending) => ending.id === choice.target)) {
    return { allowed: false, reason: "Cette conclusion narrative est indisponible." }
  }
  return { allowed: true }
}

export function validateNarrativeTransitions(map: GameMap): TransitionIssue[] {
  const issues: TransitionIssue[] = []
  const zoneIds = new Set(map.zones.map((zone) => zone.id))
  const endingIds = new Set(map.endings.map((ending) => ending.id))
  const itemIds = new Set(map.items.map((item) => item.id))
  const flagIds = new Set<string>()

  for (const zone of map.zones) {
    validateChoices(zone, zone.scene.choices, zoneIds, endingIds, itemIds, flagIds, issues)
    for (const hotspot of zone.scene.hotspots ?? []) {
      for (const [name, action] of Object.entries({ on_click: hotspot.on_click, on_first_click: hotspot.on_first_click, on_repeat_click: hotspot.on_repeat_click, on_use: hotspot.on_use })) {
        if (action) validateHotspotAction(zone.id, hotspot.id, name, action, zoneIds, itemIds, flagIds, issues)
      }
    }
  }
  return issues
}

function validateChoices(zone: Zone, choices: Choice[], zoneIds: Set<string>, endingIds: Set<string>, itemIds: Set<string>, flagIds: Set<string>, issues: TransitionIssue[]) {
  choices.forEach((choice, index) => {
    const path = `zones.${zone.id}.choices.${index}`
    if (!choice.text.trim()) issues.push({ path, message: "Texte de choix vide" })
    if ((choice.action === "goto_zone" || choice.action === "goto_scene") && (!choice.target || !zoneIds.has(choice.target))) issues.push({ path, message: "Destination de scène introuvable" })
    if (choice.action === "ending" && (!choice.target || !endingIds.has(choice.target))) issues.push({ path, message: "Conclusion introuvable" })
    if (choice.requires_item && !itemIds.has(choice.requires_item)) issues.push({ path, message: `Objet requis introuvable : ${choice.requires_item}` })
    for (const flag of [...(choice.requires_flags ?? []), ...(choice.sets_flags ?? []), ...(choice.clears_flags ?? [])]) flagIds.add(flag)
  })
}

function validateHotspotAction(zoneId: string, hotspotId: string, actionName: string, action: HotspotAction, zoneIds: Set<string>, itemIds: Set<string>, flagIds: Set<string>, issues: TransitionIssue[]) {
  const path = `zones.${zoneId}.hotspots.${hotspotId}.${actionName}`
  if ((action.type === "scene" || action.type === "unlock_zone") && (!action.target || !zoneIds.has(action.target))) issues.push({ path, message: "Destination de hotspot introuvable" })
  if (action.type === "give_item" && (!action.item || !itemIds.has(action.item))) issues.push({ path, message: "Objet donné introuvable" })
  for (const flag of [...(action.sets_flags ?? []), ...(action.clears_flags ?? [])]) flagIds.add(flag)
}

export function journalEventId(kind: "choice" | "puzzle" | "hotspot" | "scene", id: string): string {
  return `${kind}:${id}`
}

export function conditionsForChoice(choice: Choice): NarrativeConditions {
  return {
    requiresItems: choice.requires_item ? [choice.requires_item] : [],
    requiresFlags: choice.requires_flags ?? [],
    once: choice.once,
  }
}

export function effectsForChoice(choice: Choice): NarrativeEffects {
  return {
    setFlags: choice.sets_flags ?? [],
    clearFlags: choice.clears_flags ?? [],
    addClue: choice.clueId,
    journalText: choice.journalText,
    notificationText: choice.consequenceText,
  }
}

export function journalEntryForEvent(event: NarrativeEvent, timestamp = Date.now()): { id: string; text: string; timestamp: number } | null {
  if (event.type === NARRATIVE_EVENT_TYPES.CHOICE_MADE && event.choice.journalText) {
    return { id: journalEventId("choice", event.choice.id ?? event.choice.text), text: event.choice.journalText, timestamp }
  }
  if (event.type === NARRATIVE_EVENT_TYPES.PUZZLE_SOLVED && event.journalText) {
    return { id: journalEventId("puzzle", event.puzzleId), text: event.journalText, timestamp }
  }
  if (event.type === NARRATIVE_EVENT_TYPES.SCENE_ENTERED) return { id: journalEventId("scene", event.sceneId), text: `Vous entrez dans ${event.sceneId}.`, timestamp }
  if (event.type === NARRATIVE_EVENT_TYPES.HOTSPOT_ACTIVATED && event.action.journalText) {
    return { id: journalEventId("hotspot", event.hotspotId), text: event.action.journalText, timestamp }
  }
  return null
}

export function validateNarrativeGraph(map: GameMap): TransitionIssue[] {
  const issues = validateNarrativeTransitions(map)
  const outgoing = new Map<string, Set<string>>()
  const referencedFlags = new Set<string>()
  const producedFlags = new Set<string>()
  const itemsAvailable = new Set<string>()
  const zoneIds = new Set(map.zones.map((zone) => zone.id))

  for (const zone of map.zones) {
    const edges = new Set<string>()
    for (const choice of zone.scene.choices) {
      if (choice.target && (choice.action === "goto_zone" || choice.action === "goto_scene")) edges.add(choice.target)
      for (const flag of choice.requires_flags ?? []) referencedFlags.add(flag)
      for (const flag of [...(choice.sets_flags ?? []), ...(choice.clears_flags ?? [])]) producedFlags.add(flag)
    }
    for (const hotspot of zone.scene.hotspots ?? []) {
      for (const flag of hotspot.sets_flags ?? []) producedFlags.add(flag)
      for (const action of [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use]) {
        if (!action) continue
        if ((action.type === "scene" || action.type === "unlock_zone") && action.target) edges.add(action.target)
        if (action.type === "give_item" && action.item) itemsAvailable.add(action.item)
        for (const flag of action.sets_flags ?? []) producedFlags.add(flag)
        for (const flag of action.clears_flags ?? []) referencedFlags.add(flag)
      }
    }
    outgoing.set(zone.id, edges)
  }

  // The map is a real navigation surface: all authored starting zones are reachable
  // immediately, while item-gated zones become reachable when a reachable scene can grant that item.
  const reachable = new Set<string>(map.zones.filter((zone) => zone.unlocked).map((zone) => zone.id))
  reachable.add(map.initial_zone)
  let changed = true
  while (changed) {
    changed = false
    for (const current of [...reachable]) {
      for (const target of outgoing.get(current) ?? []) {
        if (zoneIds.has(target) && !reachable.has(target)) { reachable.add(target); changed = true }
      }
      for (const zone of map.zones) {
        if (zone.requires_item && itemsAvailable.has(zone.requires_item) && !reachable.has(zone.id)) {
          reachable.add(zone.id)
          changed = true
        }
      }
      const sourceZone = map.zones.find((zone) => zone.id === current)
      for (const item of sourceZone?.scene.items_found ?? []) {
        if (!itemsAvailable.has(item)) { itemsAvailable.add(item); changed = true }
      }
      for (const hotspot of sourceZone?.scene.hotspots ?? []) {
        for (const action of [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use]) {
          if (action?.type === "give_item" && action.item && !itemsAvailable.has(action.item)) { itemsAvailable.add(action.item); changed = true }
        }
      }
    }
  }

  for (const zone of map.zones) {
    if (!reachable.has(zone.id)) issues.push({ path: `zones.${zone.id}`, message: "Scène orpheline : inaccessible via sorties narratives, déverrouillages ou carte" })
  }
  for (const objective of [...Object.values(chapterObjectives), ...postGameObjectives]) {
    for (const signal of objective.signals) referencedFlags.add(signal)
  }
  for (const flag of producedFlags) {
    if (!referencedFlags.has(flag) && !terminalNarrativeFlagIds.includes(flag as (typeof terminalNarrativeFlagIds)[number])) {
      issues.push({ path: `flags.${flag}`, message: "Flag produit mais jamais consommé par une condition ni déclaré terminal" })
    }
  }
  for (const [source, targets] of outgoing) {
    const scene = map.zones.find((zone) => zone.id === source)?.scene
    const hasAlternativeExit = targets.size > 1 || scene?.choices.some((choice) => choice.action === "goto_map")
    if (targets.has(source) && !hasAlternativeExit) issues.push({ path: `zones.${source}`, message: "Boucle de transition directe sans autre sortie" })
  }
  return issues
}
