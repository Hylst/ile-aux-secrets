// =============================================
// Service de sauvegarde localStorage
// Gère la persistance complète de l'état du jeu
// =============================================

import { gameMap } from "./game-data"
import { narrativeFlagIds } from "./flags"
import { LEGACY_ITEM_ID_ALIASES } from "./game-identifiers"
import { sanitizeHypothesisLinks, type HypothesisLinks } from "./hypotheses"
import {
  getBrowserSaveRepository,
  type SaveRepository,
  type SaveSlot,
  type SaveSlotMetadata,
} from "./save-repository"
export const CURRENT_SCHEMA_VERSION = 6
export type { SaveSlot, SaveSlotMetadata }

// Migrations explicites : chaque version transforme uniquement le contrat précédent.
function migrateV1ToV2(state: Record<string, unknown>): Record<string, unknown> {
  return { ...state, flags: state.flags ?? [], cluesFound: state.cluesFound ?? [], choiceHistory: state.choiceHistory ?? [] }
}

function migrateV2ToV3(state: Record<string, unknown>): Record<string, unknown> {
  return { ...state, lastNarrativeEvent: state.lastNarrativeEvent ?? null, endingHistory: state.endingHistory ?? [] }
}

function migrateV3ToV4(state: Record<string, unknown>): Record<string, unknown> {
  return { ...state, chapterId: typeof state.chapterId === "string" ? state.chapterId : "arrivee" }
}

function migrateV4ToV5(state: Record<string, unknown>): Record<string, unknown> {
  return { ...state, journalEntries: asJournalEntries(state.journalEntries) }
}

function migrateV5ToV6(state: Record<string, unknown>): Record<string, unknown> {
  return { ...state, hypotheses: state.hypotheses ?? {} }
}

function migrateSchema(state: Record<string, unknown>): Record<string, unknown> {
  let version = typeof state.schemaVersion === "number" ? state.schemaVersion : 1
  if (!Number.isInteger(version) || version < 1 || version > CURRENT_SCHEMA_VERSION) {
    throw new Error(`Version de sauvegarde non supportée: ${String(state.schemaVersion)}`)
  }
  let migrated = state
  if (version < 2) { migrated = migrateV1ToV2(migrated); version = 2 }
  if (version < 3) { migrated = migrateV2ToV3(migrated); version = 3 }
  if (version < 4) { migrated = migrateV3ToV4(migrated); version = 4 }
  if (version < 5) { migrated = migrateV4ToV5(migrated); version = 5 }
  if (version < 6) { migrated = migrateV5ToV6(migrated); version = 6 }
  return { ...migrated, schemaVersion: CURRENT_SCHEMA_VERSION }
}
const VALID_VIEWS = new Set<GameSaveState["currentView"]>(["title", "intro", "map", "scene", "ending"])
const VALID_MOTIVATIONS = new Set<NonNullable<GameSaveState["motivation"]>>(["verite", "heritage", "aventure"])

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((entry): entry is string => typeof entry === "string" && entry.length > 0))]
}

function asKnownIds(value: unknown, knownIds: Set<string>): string[] {
  return asStringArray(value).filter((id) => knownIds.has(id))
}

const KNOWN_ZONE_IDS = new Set(gameMap.zones.map((zone) => zone.id))
const KNOWN_ITEM_IDS = new Set(gameMap.items.map((item) => item.id))
const KNOWN_ENDING_IDS = new Set(gameMap.endings.map((ending) => ending.id))
const KNOWN_HOTSPOT_IDS = new Set(gameMap.zones.flatMap((zone) => zone.scene.hotspots?.map((hotspot) => hotspot.id) ?? []))
const KNOWN_CLUE_IDS = new Set(gameMap.zones.flatMap((zone) => [
  ...zone.scene.choices.flatMap((choice) => choice.clueId ? [choice.clueId] : []),
  ...(zone.scene.hotspots?.flatMap((hotspot) => [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use]
    .flatMap((action) => action?.clueId ? [action.clueId] : [])) ?? []),
]))
const KNOWN_FLAG_IDS = new Set(narrativeFlagIds)
function asKnownItemIds(value: unknown): string[] {
  return [...new Set(asStringArray(value)
    .map((id) => LEGACY_ITEM_ID_ALIASES[id] ?? id)
    .filter((id) => KNOWN_ITEM_IDS.has(id)))]
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback
}

function asNonNegativeInteger(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : fallback
}

function asJournalEntries(value: unknown): JournalEntry[] {
  if (!Array.isArray(value)) return []
  return value.filter((entry): entry is JournalEntry => {
    return Boolean(entry && typeof entry === "object" && typeof entry.id === "string" && typeof entry.text === "string" && typeof entry.timestamp === "number")
  }).map((entry) => ({
    ...entry,
    category: entry.category ?? (entry.itemId ? "objet" : entry.zoneId ? "lieu" : "indice"),
    status: entry.status ?? "revele",
  }))
}

function migrateSave(raw: unknown): GameSaveState {
  const migrated = raw && typeof raw === "object" ? migrateSchema(raw as Record<string, unknown>) : {}
  const source = migrated as Partial<GameSaveState>
  const motivation = typeof source.motivation === "string" && VALID_MOTIVATIONS.has(source.motivation as NonNullable<GameSaveState["motivation"]>)
    ? source.motivation as GameSaveState["motivation"]
    : null
  const currentZone = typeof source.currentZone === "string" && KNOWN_ZONE_IDS.has(source.currentZone) ? source.currentZone : null
  const unlockedZones = asKnownIds(source.unlockedZones, KNOWN_ZONE_IDS)
  const safeUnlockedZones = unlockedZones.length ? unlockedZones : defaultState.unlockedZones
  const savedView = VALID_VIEWS.has(source.currentView as GameSaveState["currentView"])
    ? source.currentView as GameSaveState["currentView"]
    : "title"
  const currentView = savedView === "intro" || savedView === "ending" ||
    (savedView === "scene" && (!currentZone || !safeUnlockedZones.includes(currentZone)))
    ? "map"
    : savedView
  const savedEndingHistory = asKnownIds(source.endingHistory, KNOWN_ENDING_IDS)
  const savedCompletedEndingId = typeof source.completedEndingId === "string" && KNOWN_ENDING_IDS.has(source.completedEndingId)
    ? source.completedEndingId
    : null
  const completedEndingId = savedCompletedEndingId ?? (
    source.gameCompleted === true ? savedEndingHistory[savedEndingHistory.length - 1] ?? null : null
  )
  const endingHistory = completedEndingId && !savedEndingHistory.includes(completedEndingId)
    ? [...savedEndingHistory, completedEndingId]
    : savedEndingHistory
  const flags = asKnownIds(source.flags, KNOWN_FLAG_IDS)
  const cluesFound = asKnownIds(source.cluesFound, KNOWN_CLUE_IDS)
  const discoveredClues = new Set([...flags, ...cluesFound])
  return {
    ...defaultState,
    ...source,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    currentView,
    currentZone: currentView === "scene" ? currentZone : null,
    discoveredZones: asKnownIds(source.discoveredZones, KNOWN_ZONE_IDS),
    inventory: asKnownItemIds(source.inventory),
    unlockedZones: safeUnlockedZones,
    interactedHotspots: asKnownIds(source.interactedHotspots, KNOWN_HOTSPOT_IDS),
    journalEntries: asJournalEntries(source.journalEntries),
    visitCount: source.visitCount && typeof source.visitCount === "object"
      ? Object.fromEntries(Object.entries(source.visitCount).flatMap(([key, value]) => {
          const count = asNonNegativeInteger(value)
          return KNOWN_ZONE_IDS.has(key) && count > 0 ? [[key, count]] : []
        }))
      : {},
    flags,
    cluesFound,
    hypotheses: sanitizeHypothesisLinks(source.hypotheses, discoveredClues),
    choiceHistory: asStringArray(source.choiceHistory),
    endingHistory,
    completedEndingId,
    motivation,
    volume: typeof source.volume === "number" && Number.isFinite(source.volume) ? Math.min(1, Math.max(0, source.volume)) : defaultState.volume,
    sfxEnabled: asBoolean(source.sfxEnabled, defaultState.sfxEnabled),
    musicEnabled: asBoolean(source.musicEnabled, defaultState.musicEnabled),
    totalMoves: asNonNegativeInteger(source.totalMoves),
    gameStartTime: typeof source.gameStartTime === "number" && Number.isFinite(source.gameStartTime) && source.gameStartTime > 0 ? source.gameStartTime : Date.now(),
    gameCompleted: completedEndingId !== null,
  }
}

export type JournalCategory = "lieu" | "objet" | "indice" | "evenement" | "fin"
export type JournalStatus = "verrouille" | "revele" | "resolu"

export interface JournalEntry {
  id: string
  zoneId?: string
  itemId?: string
  /** Indice éditorial à l'origine de la note, pour éviter les doublons. */
  clueId?: string
  text: string
  timestamp: number
  category?: JournalCategory
  status?: JournalStatus
  source?: string
}

export interface GameSaveState {
  schemaVersion: number
  currentZone: string | null
  currentView: "title" | "intro" | "map" | "scene" | "ending"
  discoveredZones: string[]
  inventory: string[]
  unlockedZones: string[]
  interactedHotspots: string[]
  volume: number
  sfxEnabled: boolean
  musicEnabled: boolean
  journalEntries: JournalEntry[]
  visitCount: Record<string, number>
  totalMoves: number
  gameStartTime: number
  gameCompleted: boolean
  completedEndingId: string | null
  chapterId: string
  flags: string[]
  cluesFound: string[]
  choiceHistory: string[]
  lastNarrativeEvent: string | null
  playerName: string
  motivation: "verite" | "heritage" | "aventure" | null
  endingHistory: string[]
  hypotheses: HypothesisLinks
}

const defaultState: GameSaveState = {
  schemaVersion: CURRENT_SCHEMA_VERSION,
  currentZone: null,
  currentView: "title",
  discoveredZones: [],
  inventory: [],
  unlockedZones: ["plage", "foret"],
  interactedHotspots: [],
  volume: 0.7,
  sfxEnabled: true,
  musicEnabled: true,
  journalEntries: [],
  visitCount: {},
  totalMoves: 0,
  gameStartTime: Date.now(),
  gameCompleted: false,
  completedEndingId: null,
  chapterId: "arrivee",
  flags: [],
  cluesFound: [],
  choiceHistory: [],
  lastNarrativeEvent: null,
  playerName: "",
  motivation: null,
  endingHistory: [],
  hypotheses: {},
}

export type SaveLoadStatus = "ready" | "recovering" | "error"

export interface SaveLoadResult {
  state: GameSaveState
  status: SaveLoadStatus
  message?: string
  activeSlot: SaveSlot
}

export interface SaveSlotSummary {
  slot: SaveSlot
  active: boolean
  metadata: SaveSlotMetadata | null
}

export function createFreshGameState(): GameSaveState {
  return { ...defaultState, gameStartTime: Date.now(), schemaVersion: CURRENT_SCHEMA_VERSION }
}

function readSlotRaw(slot: SaveSlot, repository: SaveRepository): string | null {
  return slot === 1 ? repository.readPrimary() : repository.readSlot?.(slot) ?? null
}

function readSlotBackup(slot: SaveSlot, repository: SaveRepository): string | null {
  return slot === 1 ? repository.readBackup() : repository.readSlotBackup?.(slot) ?? null
}

function writeSlotRaw(slot: SaveSlot, repository: SaveRepository, serialized: string): void {
  if (slot === 1) repository.writePrimary(serialized)
  else repository.writeSlot?.(slot, serialized)
}

function writeSlotBackup(slot: SaveSlot, repository: SaveRepository, serialized: string): void {
  if (slot === 1) repository.writeBackup(serialized)
  else repository.writeSlotBackup?.(slot, serialized)
}

function removeSlotRaw(slot: SaveSlot, repository: SaveRepository): void {
  if (slot === 1) {
    repository.removePrimary()
    repository.removeBackup?.()
  } else {
    repository.removeSlot?.(slot)
  }
}

export function getActiveSaveSlot(repository = getBrowserSaveRepository()): SaveSlot {
  if (!repository) return 1
  try {
    return repository.readActiveSlot?.() === "2" ? 2 : 1
  } catch {
    return 1
  }
}

export function setActiveSaveSlot(slot: SaveSlot, repository = getBrowserSaveRepository()): void {
  if (!repository) return
  try {
    repository.writeActiveSlot?.(slot)
  } catch {
    // Le choix reste actif pour la session même si le stockage refuse.
  }
}

function metadataFromState(state: GameSaveState): SaveSlotMetadata {
  return {
    name: state.playerName.trim() || "Partie sans nom",
    savedAt: Date.now(),
    playtimeSeconds: Math.max(0, Math.floor((Date.now() - state.gameStartTime) / 1000)),
    gameCompleted: state.gameCompleted,
  }
}

function parseMetadata(raw: string | null | undefined): SaveSlotMetadata | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<SaveSlotMetadata>
    if (typeof parsed?.name !== "string" || typeof parsed?.savedAt !== "number") return null
    return {
      name: parsed.name,
      savedAt: parsed.savedAt,
      playtimeSeconds: typeof parsed.playtimeSeconds === "number" ? Math.max(0, Math.floor(parsed.playtimeSeconds)) : 0,
      gameCompleted: parsed.gameCompleted === true,
    }
  } catch {
    return null
  }
}

function readSlotMetadata(slot: SaveSlot, repository: SaveRepository): SaveSlotMetadata | null {
  const saved = readSlotRaw(slot, repository)
  if (!saved) return null
  const stored = parseMetadata(repository.readSlotMetadata?.(slot))
  try {
    const derived = metadataFromState(migrateSave(JSON.parse(saved)))
    // Le nom et la fin viennent toujours de la sauvegarde réelle : une méta
    // laissée par un ancien passage ne doit pas masquer la partie chargée.
    return stored
      ? { ...stored, name: derived.name, playtimeSeconds: derived.playtimeSeconds, gameCompleted: derived.gameCompleted }
      : derived
  } catch {
    return stored
  }
}

export function listSaveSlots(repository = getBrowserSaveRepository()): SaveSlotSummary[] {
  const active = getActiveSaveSlot(repository)
  return ([1, 2] as SaveSlot[]).map((slot) => ({
    slot,
    active: slot === active,
    metadata: repository ? readSlotMetadata(slot, repository) : null,
  }))
}

export function loadGameStateWithStatus(
  repository = getBrowserSaveRepository(),
  slot = getActiveSaveSlot(repository),
): SaveLoadResult {
  const cleanState = { ...defaultState, schemaVersion: CURRENT_SCHEMA_VERSION }
  if (!repository) return { state: cleanState, status: "ready", activeSlot: slot }
  setActiveSaveSlot(slot, repository)

  try {
    const saved = readSlotRaw(slot, repository)
    if (!saved) return { state: cleanState, status: "ready", activeSlot: slot }
    return { state: migrateSave(JSON.parse(saved)), status: "ready", activeSlot: slot }
  } catch (error) {
    console.warn("Sauvegarde principale illisible, tentative de récupération:", error)
    try {
      const backup = readSlotBackup(slot, repository)
      if (backup) {
        const recovered = migrateSave(JSON.parse(backup))
        writeSlotRaw(slot, repository, JSON.stringify(recovered))
        return {
          state: recovered,
          status: "recovering",
          message: "La sauvegarde principale était illisible. La dernière sauvegarde de secours a été restaurée.",
          activeSlot: slot,
        }
      }
    } catch (backupError) {
      console.warn("Sauvegarde de secours également illisible:", backupError)
    }
    try { removeSlotRaw(slot, repository) } catch { /* stockage indisponible */ }
    return {
      state: cleanState,
      status: "recovering",
      message: "Les sauvegardes étaient illisibles. Une nouvelle partie prête à démarrer a été créée.",
      activeSlot: slot,
    }
  }
}

export function loadGameState(repository?: SaveRepository, slot?: SaveSlot): GameSaveState {
  return loadGameStateWithStatus(repository, slot).state
}

export function saveGameStateToSlot(
  state: GameSaveState,
  slot: SaveSlot,
  repository = getBrowserSaveRepository(),
): void {
  if (!repository) return
  try {
    const normalized = migrateSave(state)
    const serialized = JSON.stringify(normalized)
    const previous = readSlotRaw(slot, repository)
    if (previous) writeSlotBackup(slot, repository, previous)
    writeSlotRaw(slot, repository, serialized)
    repository.writeSlotMetadata?.(slot, JSON.stringify(metadataFromState(normalized)))
    repository.writeActiveSlot?.(slot)
  } catch (e) {
    console.warn("Erreur de sauvegarde:", e)
  }
}

export function saveGameState(state: GameSaveState, repository = getBrowserSaveRepository()): void {
  saveGameStateToSlot(state, getActiveSaveSlot(repository), repository)
}

export function resetGameState(
  repository = getBrowserSaveRepository(),
  slot = getActiveSaveSlot(repository),
): void {
  if (!repository) return
  try {
    removeSlotRaw(slot, repository)
    repository.removeSlotMetadata?.(slot)
  } catch (e) {
    console.warn("Erreur de réinitialisation:", e)
  }
}

export function hasSavedGame(repository = getBrowserSaveRepository()): boolean {
  if (!repository) return false
  try {
    return readSlotRaw(getActiveSaveSlot(repository), repository) !== null
  } catch {
    return false
  }
}

export function hasCompletedGame(repository = getBrowserSaveRepository()): boolean {
  if (!repository) return false
  try {
    const saved = readSlotRaw(getActiveSaveSlot(repository), repository)
    if (saved) {
      const parsed = JSON.parse(saved)
      return parsed.gameCompleted === true
    }
  } catch {}
  return false
}
