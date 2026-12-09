"use client"

// =============================================
// Contexte global du jeu : "L'Île aux Secrets"
// État complet : vue, inventaire, zones, journal, stats
// =============================================

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useReducer,
  useRef,
  type ReactNode,
} from "react"
import { gameMap, gameConfig, calculateChapter, type Zone, type GameItem, type Ending, type ChapterId,   type Choice } from "./game-data"
import { CURRENT_SCHEMA_VERSION } from "./storage-service"
import type { NarrativeEvent } from "./game-types"
import { GAME_ACTION_TYPES, NARRATIVE_EVENT_TYPES } from "./game-identifiers"
import { assertStateInvariant, canEnterZone } from "./game-state/invariants"
import { checkChoice, journalEntryForEvent } from "./narrative-engine"
import { personalizeText } from "./personalization"
import { narrativeFlagIds } from "./flags"
import {
  canCommitHypothesis,
  getHypothesisOption,
  normalizeHypothesisClues,
  type HypothesisLinks,
} from "./hypotheses"
import {
  selectAvailableEnding,
  selectCurrentZone,
  selectHasItem,
  selectIsHotspotInteracted,
  selectIsZoneDiscovered,
  selectIsZoneUnlocked,
  selectZoneVisitCount,
} from "./game-state/selectors"

import {
  loadGameState,
  loadGameStateWithStatus,
  createFreshGameState,
  saveGameStateToSlot,
  resetGameState,
  setActiveSaveSlot,
  getActiveSaveSlot,
  type GameSaveState,
  type JournalEntry,
  type SaveSlot,
} from "./storage-service"

// ─── Types ────────────────────────────────────────────────────────

/** Vue racine actuellement affichée par l'application. */
export type GameView = "title" | "intro" | "map" | "scene" | "ending"
/** État de disponibilité de la persistance locale. */
export type OfflineStatus = "loading" | "ready" | "recovering" | "error"

/** État public consommé par les écrans du jeu et sérialisé par la persistance. */

export interface GameState {
  view: GameView
  currentZoneId: string | null
  inventory: string[]
  discoveredZones: string[]
  unlockedZones: string[]
  interactedHotspots: string[]
  dialogText: string | null
  notificationText: string | null
  volume: number
  sfxEnabled: boolean
  musicEnabled: boolean
  endingId: string | null
  isLoaded: boolean
  offlineStatus: OfflineStatus
  recoveryMessage: string | null
  // Journal & stats
  journalEntries: JournalEntry[]
  visitCount: Record<string, number>
  totalMoves: number
  gameStartTime: number
  gameCompleted: boolean
  completedEndingId: string | null
  chapterId: ChapterId
  flags: string[]
  cluesFound: string[]
  choiceHistory: string[]
  lastNarrativeEvent: string | null
  playerName: string
  motivation: "verite" | "heritage" | "aventure" | null
  endingHistory: string[]
  hypotheses: HypothesisLinks
  activeSlot: SaveSlot
  // UI state
  showJournal: boolean
  introSlideIndex: number
}

/** Commandes autorisées pour faire évoluer l'état du jeu. */
export type GameAction =
  | { type: typeof GAME_ACTION_TYPES.LOAD_STATE; payload: { state: GameSaveState; status: OfflineStatus; message?: string; activeSlot?: SaveSlot } }
  | { type: typeof GAME_ACTION_TYPES.SET_ACTIVE_SLOT; payload: SaveSlot }
  | { type: typeof GAME_ACTION_TYPES.NAVIGATE_TO_MAP }
  | { type: typeof GAME_ACTION_TYPES.NAVIGATE_TO_ZONE; payload: string }
  | { type: typeof GAME_ACTION_TYPES.NAVIGATE_TO_SCENE; payload: string }
  | { type: typeof GAME_ACTION_TYPES.NAVIGATE_TO_TITLE }
  | { type: typeof GAME_ACTION_TYPES.NAVIGATE_TO_INTRO }
  | { type: typeof GAME_ACTION_TYPES.NAVIGATE_TO_ENDING; payload: string }
  | { type: typeof GAME_ACTION_TYPES.ADD_ITEM; payload: string }
  | { type: typeof GAME_ACTION_TYPES.INTERACT_HOTSPOT; payload: string }
  | { type: typeof GAME_ACTION_TYPES.UNLOCK_ZONE; payload: string }
  | { type: typeof GAME_ACTION_TYPES.SHOW_DIALOG; payload: string }
  | { type: typeof GAME_ACTION_TYPES.HIDE_DIALOG }
  | { type: typeof GAME_ACTION_TYPES.SHOW_NOTIFICATION; payload: string }
  | { type: typeof GAME_ACTION_TYPES.HIDE_NOTIFICATION }
  | { type: typeof GAME_ACTION_TYPES.SET_VOLUME; payload: number }
  | { type: typeof GAME_ACTION_TYPES.TOGGLE_MUSIC }
  | { type: typeof GAME_ACTION_TYPES.TOGGLE_SFX }
  | { type: typeof GAME_ACTION_TYPES.RESET_GAME; payload?: SaveSlot }
  | { type: typeof GAME_ACTION_TYPES.TOGGLE_JOURNAL }
  | { type: typeof GAME_ACTION_TYPES.CLOSE_JOURNAL }
  | { type: typeof GAME_ACTION_TYPES.ADD_JOURNAL_ENTRY; payload: JournalEntry }
  | { type: typeof GAME_ACTION_TYPES.SET_PLAYER_PROFILE; payload: { name: string; motivation: "verite" | "heritage" | "aventure" } }
  | { type: typeof GAME_ACTION_TYPES.SET_FLAG; payload: string }
  | { type: typeof GAME_ACTION_TYPES.CLEAR_FLAG; payload: string }
  | { type: typeof GAME_ACTION_TYPES.ADD_CLUE; payload: string }
  | { type: typeof GAME_ACTION_TYPES.RECORD_CHOICE; payload: string }
  | { type: typeof GAME_ACTION_TYPES.SET_HYPOTHESIS; payload: { questionId: string; optionId: string; clueIds: string[] } }
  | { type: typeof GAME_ACTION_TYPES.CLEAR_HYPOTHESIS; payload: string }
  | { type: typeof GAME_ACTION_TYPES.APPLY_CHOICE; payload: Choice }
  | { type: typeof GAME_ACTION_TYPES.APPLY_HOTSPOT_ACTION; payload: { hotspotId: string; action: import("./game-data").HotspotAction; hotspotFlags?: string[]; hotspotClueId?: string } }
  | { type: typeof GAME_ACTION_TYPES.NARRATIVE_EVENT; payload: NarrativeEvent }
  | { type: typeof GAME_ACTION_TYPES.SET_NARRATIVE_EVENT; payload: string }
  | { type: typeof GAME_ACTION_TYPES.NEXT_INTRO_SLIDE }

export const initialState: GameState = {
  view: "title",
  currentZoneId: null,
  inventory: [],
  discoveredZones: [],
  unlockedZones: ["plage", "foret"],
  interactedHotspots: [],
  dialogText: null,
  notificationText: null,
  volume: 0.7,
  sfxEnabled: true,
  musicEnabled: true,
  endingId: null,
  // Évite toute action avant la fin de la restauration locale.
  isLoaded: false,
  offlineStatus: "loading",
  recoveryMessage: null,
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
  activeSlot: 1,
  showJournal: false,
  introSlideIndex: 0,
}

// ─── Reducer ──────────────────────────────────────────────────────

export function gameReducer(state: GameState, action: GameAction, now: () => number = Date.now): GameState {
  switch (action.type) {

    case "LOAD_STATE": {
      const saved = action.payload.state
      return {
        ...state,
        view: saved.currentView,
        currentZoneId: saved.currentZone,
        inventory: saved.inventory,
        discoveredZones: saved.discoveredZones,
        unlockedZones: saved.unlockedZones,
        interactedHotspots: saved.interactedHotspots,
        volume: saved.volume,
        sfxEnabled: saved.sfxEnabled,
        musicEnabled: saved.musicEnabled,
        journalEntries: saved.journalEntries,
        visitCount: saved.visitCount,
        totalMoves: saved.totalMoves,
        gameStartTime: saved.gameStartTime,
        gameCompleted: saved.gameCompleted,
        completedEndingId: saved.completedEndingId,
        chapterId: calculateChapter({
          discoveredZones: saved.discoveredZones,
          inventory: saved.inventory,
          flags: saved.flags || [],
          gameCompleted: saved.gameCompleted,
        }),
        flags: saved.flags || [],
        cluesFound: saved.cluesFound || [],
        choiceHistory: saved.choiceHistory || [],
        lastNarrativeEvent: saved.lastNarrativeEvent || null,
        playerName: saved.playerName || "",
        motivation: saved.motivation || null,
        endingHistory: saved.endingHistory || [],
        hypotheses: saved.hypotheses || {},
        activeSlot: action.payload.activeSlot ?? state.activeSlot,
        isLoaded: true,
        offlineStatus: action.payload.status,
        recoveryMessage: action.payload.message ?? null,
      }
    }

    case "NAVIGATE_TO_INTRO":
      return {
        ...state,
        view: "intro",
        introSlideIndex: 0,
        currentZoneId: null,
        dialogText: null,
        endingId: null,
      }

    case "NEXT_INTRO_SLIDE": {
      const slides = gameConfig.intro_slides
      const next = state.introSlideIndex + 1
      if (next >= slides.length) {
        return { ...state, view: "map", introSlideIndex: 0 }
      }
      return { ...state, introSlideIndex: next }
    }

    case "NAVIGATE_TO_MAP":
      return {
        ...state,
        view: "map",
        currentZoneId: null,
        dialogText: null,
        endingId: null,
      }

    case "NAVIGATE_TO_ZONE": {
      const zoneId = action.payload
      const zone = gameMap.zones.find((candidate) => candidate.id === zoneId)
      if (!zone) return { ...state, notificationText: "Cette destination n'existe pas dans cette traversée." }
      const activeZone = state.currentZoneId ? gameMap.zones.find((candidate) => candidate.id === state.currentZoneId) : undefined
      const hasAuthoredChoiceRoute = activeZone?.scene.choices.some((choice) =>
        (choice.action === "goto_zone" || choice.action === "goto_scene") &&
        choice.target === zoneId &&
        (!choice.requires_completed_game || state.gameCompleted) &&
        (!choice.requires_item || state.inventory.includes(choice.requires_item)) &&
        (choice.requires_flags ?? []).every((flag) => state.flags.includes(flag)),
      )
      const hasAuthoredHotspotRoute = activeZone?.scene.hotspots?.some((hotspot) =>
        (!hotspot.required_item || state.inventory.includes(hotspot.required_item)) &&
        [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use].some((hotspotAction) =>
          hotspotAction?.type === "scene" && hotspotAction.target === zoneId,
        ),
      )
      const hasRequiredZoneItem = !zone.requires_item || state.inventory.includes(zone.requires_item)
      const canFollowAuthoredRoute = Boolean((hasAuthoredChoiceRoute || hasAuthoredHotspotRoute) && hasRequiredZoneItem)
      if (!canEnterZone(state, zoneId) && !canFollowAuthoredRoute) return { ...state, notificationText: "Cette route reste inaccessible : il manque encore une preuve ou un objet." }
      const unlockedZones = state.unlockedZones.includes(zoneId) ? state.unlockedZones : [...state.unlockedZones, zoneId]
      const isFirstVisit = !state.discoveredZones.includes(zoneId)
      const newDiscovered = isFirstVisit
        ? [...state.discoveredZones, zoneId]
        : state.discoveredZones

      // Compteur de visites
      const newVisitCount = { ...state.visitCount, [zoneId]: (state.visitCount[zoneId] ?? 0) + 1 }

      // Auto-collect items_found on first visit, avec leur contexte de journal.
      const newJournal = [...state.journalEntries]
      let newInventory = [...state.inventory]
      if (zone?.scene.items_found && isFirstVisit) {
        zone.scene.items_found.forEach((itemId) => {
          if (newInventory.includes(itemId)) return
          newInventory.push(itemId)
          const item = gameMap.items.find((candidate) => candidate.id === itemId)
          if (item?.lore) {
            const collectedAt = now()
            newJournal.push({
              id: `item_${itemId}_${collectedAt}`,
              itemId,
              text: item.lore,
              timestamp: collectedAt,
              category: "objet",
              status: "revele",
              source: "objet",
            })
          }
        })
      }

      // Auto-unlock zones that depend on items we now have
      const newUnlocked = [...unlockedZones]
      gameMap.zones.forEach((z) => {
        if (
          z.requires_item &&
          newInventory.includes(z.requires_item) &&
          !newUnlocked.includes(z.id)
        ) {
          newUnlocked.push(z.id)
        }
      })

      // Journal entry on first visit
      if (isFirstVisit && zone?.journal_entry) {
        newJournal.push({
          id: `scene:${zoneId}`,
          zoneId,
          text: zone.journal_entry,
          timestamp: now(),
          category: "lieu",
          status: "revele",
          source: "zone",
        })
      }

      return {
        ...state,
        view: "scene",
        currentZoneId: zoneId,
        discoveredZones: newDiscovered,
        inventory: newInventory,
        unlockedZones: newUnlocked,
        journalEntries: newJournal,
        lastNarrativeEvent: isFirstVisit ? `scene:${zoneId}` : state.lastNarrativeEvent,
        visitCount: newVisitCount,
        chapterId: calculateChapter({ discoveredZones: newDiscovered, inventory: newInventory, flags: state.flags, gameCompleted: state.gameCompleted }),
        totalMoves: state.totalMoves + 1,
        dialogText: null,
      }
    }

    case "NAVIGATE_TO_SCENE":
      return gameReducer(state, { type: "NAVIGATE_TO_ZONE", payload: action.payload }, now)

    case "NAVIGATE_TO_TITLE":
      return {
        ...state,
        view: "title",
        dialogText: null,
        endingId: null,
      }

    case "NAVIGATE_TO_ENDING": {
      const requestedEnding = gameMap.endings.find((ending) => ending.id === action.payload)
      if (!requestedEnding) return { ...state, notificationText: "Cette conclusion n'existe pas dans cette aventure." }
      const activeZone = state.currentZoneId ? gameMap.zones.find((candidate) => candidate.id === state.currentZoneId) : undefined
      if (!activeZone) return { ...state, notificationText: "Aucune conclusion n'est accessible hors d'une scène." }
      const routeExists = activeZone.scene.choices.some((choice) => choice.action === "ending" && choice.target === action.payload) ||
        activeZone.scene.hotspots?.some((hotspot) => [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use].some((hotspotAction) => hotspotAction?.type === "ending" && hotspotAction.target === action.payload))
      if (!routeExists) return { ...state, notificationText: "Cette conclusion n'est pas encore accessible depuis cette scène." }
      const conditionsMet = (ending: Ending) =>
        ending.condition.has_items.every((item) => state.inventory.includes(item)) &&
        (ending.condition.visited_zones ?? []).every((zoneId) => state.discoveredZones.includes(zoneId) || state.currentZoneId === zoneId) &&
        (ending.condition.not_has_items ?? []).every((item) => !state.inventory.includes(item)) &&
        (ending.condition.requires_flags ?? []).every((flag) => state.flags.includes(flag))
      let chosenEnding = action.payload
      const requestedEndingConditionsMet = conditionsMet(requestedEnding)
      const hasConvergedEvidence = state.flags.includes("fresque_observee") && state.flags.includes("initiales_dechiffrees")

      // Un accès insuffisamment étayé ne devient jamais une fin trésor.
      if (chosenEnding === "tresor_trouve" && (!requestedEndingConditionsMet || !hasConvergedEvidence)) {
        const safeEnding = gameMap.endings.find((ending) => ending.id === "depart_sans_tresor")
        if (!safeEnding || !conditionsMet(safeEnding)) {
          return { ...state, notificationText: "Le passage reste fermé : il manque encore une preuve ou une étape du parcours." }
        }
        chosenEnding = safeEnding.id
      } else if (!requestedEndingConditionsMet) {
        return { ...state, notificationText: "Cette conclusion n'est pas encore étayée par votre parcours." }
      }

      // Si le joueur atteint le trésor, vérifier s'il mérite la fin bonus
      if (chosenEnding === "tresor_trouve") {
        const bonus = gameMap.endings.find((e) => e.id === "explorateur_complet")
        if (bonus) {
          const hasAllItems = bonus.condition.has_items.every((i) => state.inventory.includes(i))
          const hasAllZones = bonus.condition.visited_zones
            ? bonus.condition.visited_zones.every(
                (z) => state.discoveredZones.includes(z) || z === "montagne"
              )
            : true
          const hasAllFlags = (bonus.condition.requires_flags ?? []).every((flag) => state.flags.includes(flag))
          if (hasAllItems && hasAllZones && hasAllFlags) chosenEnding = "explorateur_complet"
        }
      }

      const endingAlreadyRecorded = state.endingHistory.includes(chosenEnding)
      const endingTimestamp = now()
      const endingJournalEntry: JournalEntry = {
        id: `ending_${chosenEnding}_${endingTimestamp}`,
        text: `Fin découverte : ${gameMap.endings.find((ending) => ending.id === chosenEnding)?.scene.title ?? "Une vérité de l'île"}. ${gameMap.endings.find((ending) => ending.id === chosenEnding)?.scene.subtitle ?? "Le dernier chapitre"}.`,
        timestamp: endingTimestamp,
        category: "fin",
        status: "resolu",
        source: "climax",
      }

      return {
        ...state,
        view: "ending",
        endingId: chosenEnding,
        gameCompleted: true,
        completedEndingId: chosenEnding,
        endingHistory: endingAlreadyRecorded ? state.endingHistory : [...state.endingHistory, chosenEnding],
        journalEntries: endingAlreadyRecorded
          ? state.journalEntries
          : [...state.journalEntries, endingJournalEntry],
        lastNarrativeEvent: `ending:${chosenEnding}`,
        chapterId: "consequences",
        dialogText: null,
      }
    }

    case "ADD_ITEM": {
      const itemExists = gameMap.items.some((item) => item.id === action.payload)
      if (!itemExists) return { ...state, notificationText: "Cet objet n'existe pas dans cette aventure." }
      const activeZone = state.currentZoneId ? gameMap.zones.find((zone) => zone.id === state.currentZoneId) : undefined
      if (!activeZone) return { ...state, notificationText: "Aucun objet ne peut être récupéré hors d'une scène." }
      const itemAvailableHere =
        activeZone.scene.items_found?.includes(action.payload) ||
        activeZone.scene.hotspots?.some((hotspot) => [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use].some((hotspotAction) => hotspotAction?.type === "give_item" && hotspotAction.item === action.payload))
      if (!itemAvailableHere) return { ...state, notificationText: "Cet objet ne peut pas être récupéré dans cette scène." }
      if (state.inventory.includes(action.payload)) return state
      const updatedInventory = [...state.inventory, action.payload]

      // Auto-unlock zones
      const updatedUnlocked = [...state.unlockedZones]
      gameMap.zones.forEach((z) => {
        if (
          z.requires_item &&
          updatedInventory.includes(z.requires_item) &&
          !updatedUnlocked.includes(z.id)
        ) {
          updatedUnlocked.push(z.id)
        }
      })

      // Journal entry pour les items importants
      const item = gameMap.items.find((i) => i.id === action.payload)
      const newJournal = [...state.journalEntries]
      if (item?.lore) {
        newJournal.push({
          id: `item_${action.payload}_${now()}`,
          itemId: action.payload,
          text: item.lore,
          timestamp: now(),
          category: "objet",
          status: "revele",
          source: "objet",
        })
      }

      return {
        ...state,
        inventory: updatedInventory,
        unlockedZones: updatedUnlocked,
        chapterId: calculateChapter({ discoveredZones: state.discoveredZones, inventory: updatedInventory, flags: state.flags, gameCompleted: state.gameCompleted }),
        journalEntries: newJournal,
      }
    }

    case "INTERACT_HOTSPOT": {
      const hotspotExists = state.currentZoneId && gameMap.zones.find((zone) => zone.id === state.currentZoneId)?.scene.hotspots?.some((hotspot) => hotspot.id === action.payload)
      if (!hotspotExists) return { ...state, notificationText: "Cette interaction n'existe pas dans la scène active." }
      if (state.interactedHotspots.includes(action.payload)) return state
      return { ...state, interactedHotspots: [...state.interactedHotspots, action.payload] }
    }

    case "UNLOCK_ZONE": {
      const target = gameMap.zones.find((zone) => zone.id === action.payload)
      if (!target) return { ...state, notificationText: "Cette destination n'existe pas dans cette traversée." }
      const zone = state.currentZoneId ? gameMap.zones.find((candidate) => candidate.id === state.currentZoneId) : undefined
      const authorized = zone?.scene.hotspots?.some((hotspot) => [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use].some((hotspotAction) => hotspotAction?.type === "unlock_zone" && hotspotAction.target === action.payload))
      if (!authorized) return { ...state, notificationText: "Cette zone ne peut pas être déverrouillée depuis cette scène." }
      if (target.requires_item && !state.inventory.includes(target.requires_item)) return { ...state, notificationText: "Il manque l'objet nécessaire pour déverrouiller cette zone." }
      if (state.unlockedZones.includes(action.payload)) return state
      return { ...state, unlockedZones: [...state.unlockedZones, action.payload] }
    }

    case "SHOW_DIALOG": {
      const playerName = state.playerName.trim()
      const address = playerName ? `${playerName}, tu` : "Tu"
      const motivationLine = action.payload.includes("Ah, tu es donc venu")
        ? state.motivation === "heritage"
          ? ` Anselmo ajoute : « ${address} ne cherches pas seulement la vérité, tu veux comprendre ce que ta famille t'a transmis. Alors demande-toi ce qui mérite de l'être à ton tour. »`
          : state.motivation === "aventure"
            ? ` Anselmo ajoute : « ${address} as déjà le goût du large dans les yeux. Mais une carte ne raconte pas tout ce que les lieux portent. »`
            : ` Anselmo ajoute : « ${playerName ? `${playerName}, si` : "Si"} c'est la vérité que tu veux, prépare-toi à découvrir qu'elle a un prix. »`
        : ""
      const falseLeadLine = action.payload.includes("Personne n'ose suivre")
        ? state.flags.includes("anselmo_confronte")
          ? " En relisant l'inscription après la confrontation, vous remarquez le piège : le village raconte une disparition, mais pas la destination réelle d'Étienne. La montagne est une piste, pas une preuve."
          : state.flags.includes("anselmo_prudent")
            ? " Le silence d'Anselmo vous revient : cette inscription attire les curieux vers la montagne, mais elle ne dit rien du pacte. Vérifiez les traces avant de suivre cette piste."
            : ""
        : ""
      return { ...state, dialogText: `${action.payload}${motivationLine}${falseLeadLine}` }
    }

    case "HIDE_DIALOG":
      return { ...state, dialogText: null }

    case "SHOW_NOTIFICATION":
      return { ...state, notificationText: action.payload }

    case "HIDE_NOTIFICATION":
      return { ...state, notificationText: null }

    case GAME_ACTION_TYPES.SET_VOLUME:
      return {
        ...state,
        volume: Number.isFinite(action.payload)
          ? Math.min(1, Math.max(0, action.payload))
          : state.volume,
      }

    case "TOGGLE_MUSIC":
      return { ...state, musicEnabled: !state.musicEnabled }

    case "TOGGLE_SFX":
      return { ...state, sfxEnabled: !state.sfxEnabled }

    case "TOGGLE_JOURNAL":
      return { ...state, showJournal: !state.showJournal }

    case "CLOSE_JOURNAL":
      return { ...state, showJournal: false }

    case "ADD_JOURNAL_ENTRY":
      return state.journalEntries.some((entry) => entry.id === action.payload.id)
        ? state
        : { ...state, journalEntries: [...state.journalEntries, action.payload] }

    case "SET_PLAYER_PROFILE": {
      const motivationText = action.payload.motivation === "heritage"
        ? "préserver l'héritage de votre grand-père"
        : action.payload.motivation === "aventure"
          ? "vivre l'aventure jusqu'au bout"
          : "obtenir enfin la vérité"
      return {
        ...state,
        playerName: action.payload.name.trim().slice(0, 32),
        motivation: action.payload.motivation,
        notificationText: `Votre cap est fixé : ${motivationText}.`,
      }
    }

    case "SET_FLAG": {
      if (!narrativeFlagIds.includes(action.payload)) return { ...state, notificationText: "Un événement inconnu a été ignoré pour protéger cette sauvegarde." }
      if (state.flags.includes(action.payload)) return state
      const flags = [...state.flags, action.payload]
      return {
        ...state,
        flags,
        chapterId: calculateChapter({ discoveredZones: state.discoveredZones, inventory: state.inventory, flags, gameCompleted: state.gameCompleted }),
      }
    }

    case "CLEAR_FLAG": {
      if (!state.flags.includes(action.payload)) return state
      const flags = state.flags.filter((flag) => flag !== action.payload)
      return {
        ...state,
        flags,
        chapterId: calculateChapter({ discoveredZones: state.discoveredZones, inventory: state.inventory, flags, gameCompleted: state.gameCompleted }),
      }
    }

    case "ADD_CLUE":
      return state.cluesFound.includes(action.payload) ? state : { ...state, cluesFound: [...state.cluesFound, action.payload] }

    case "RECORD_CHOICE":
      return state.choiceHistory.includes(action.payload)
        ? state
        : { ...state, choiceHistory: [...state.choiceHistory, action.payload] }

    case "SET_HYPOTHESIS": {
      const { questionId, optionId, clueIds } = action.payload
      const option = getHypothesisOption(questionId, optionId)
      const discovered = new Set([...state.flags, ...state.cluesFound])
      const normalizedClues = option ? normalizeHypothesisClues(option, clueIds, discovered) : []
      if (!option || !canCommitHypothesis(option, normalizedClues, discovered)) {
        return {
          ...state,
          notificationText: `Reliez au moins ${option?.minimumClues ?? 2} indices découverts, dont un qui soutient l'hypothèse.`,
        }
      }
      const entryId = `hypothese_${questionId}`
      return {
        ...state,
        hypotheses: { ...state.hypotheses, [questionId]: { optionId, clueIds: normalizedClues } },
        journalEntries: [
          ...state.journalEntries.filter((entry) => entry.id !== entryId),
          {
            id: entryId,
            text: `Hypothèse retenue : ${option.label}. ${option.summary} ${normalizedClues.length} indices reliés; le carnet ne la valide pas.`,
            timestamp: now(),
            category: "indice",
            status: "revele",
            source: "hypothèse",
          },
        ],
      }
    }

    case "CLEAR_HYPOTHESIS": {
      if (!state.hypotheses[action.payload]) return state
      const hypotheses = { ...state.hypotheses }
      delete hypotheses[action.payload]
      return {
        ...state,
        hypotheses,
        journalEntries: state.journalEntries.filter((entry) => entry.id !== `hypothese_${action.payload}`),
      }
    }

    case "APPLY_CHOICE": {
      const requestedChoice = action.payload
      const activeZone = state.currentZoneId ? gameMap.zones.find((zone) => zone.id === state.currentZoneId) : undefined
      if (!activeZone) return { ...state, notificationText: "Aucun choix narratif n'est disponible hors d'une scène." }
      let choice = requestedChoice
      if (activeZone) {
        // Plusieurs choix peuvent partager un identifiant (verdicts, gestes finaux) :
        // l'objet exact cliqué prime, sinon un choix forgé est résolu par identifiant.
        const authoredChoice = activeZone.scene.choices.find((candidate) => candidate === requestedChoice)
          ?? activeZone.scene.choices.find((candidate) => (candidate.id ?? candidate.text) === (requestedChoice.id ?? requestedChoice.text))
        if (!authoredChoice) return { ...state, notificationText: "Ce choix n'est pas disponible dans cette scène." }
        const check = checkChoice(authoredChoice, {
          inventory: state.inventory,
          flags: state.flags,
          discoveredZones: state.discoveredZones,
          choiceHistory: state.choiceHistory,
          currentZoneId: state.currentZoneId,
          gameCompleted: state.gameCompleted,
        }, gameMap)
        if (!check.allowed) return { ...state, notificationText: check.reason ?? "Ce choix n'est pas encore accessible." }
        choice = authoredChoice
      }
      const choiceId = choice.id ?? choice.text
      const flags = Array.from(new Set([
        ...state.flags.filter((flag) => !(choice.clears_flags ?? []).includes(flag)),
        ...(choice.sets_flags ?? []),
      ]))
      const removedItems = new Set(choice.removes_items ?? [])
      const inventory = removedItems.size
        ? state.inventory.filter((itemId) => !removedItems.has(itemId))
        : state.inventory
      const choiceHistory = choice.once && state.choiceHistory.includes(choiceId)
        ? state.choiceHistory
        : state.choiceHistory.includes(choiceId)
          ? state.choiceHistory
          : [...state.choiceHistory, choiceId]
      const choiceJournalText = choice.journalText ? personalizeText(choice.journalText, state.playerName) : undefined
      const journalEntries = choiceJournalText && !state.journalEntries.some((entry) => entry.id === `choice_${choiceId}`)
? [...state.journalEntries, { id: `choice_${choiceId}`, clueId: choice.clueId, text: choiceJournalText, timestamp: now(), category: "evenement" as const, status: "revele" as const, source: "choix" }]
      : state.journalEntries
      return {
        ...state,
        flags,
        inventory,
        choiceHistory,
        journalEntries,
        cluesFound: choice.clueId && !state.cluesFound.includes(choice.clueId)
          ? [...state.cluesFound, choice.clueId]
          : state.cluesFound,
        notificationText: choice.consequenceText ?? state.notificationText,
        lastNarrativeEvent: `choice:${choiceId}`,
        chapterId: calculateChapter({ discoveredZones: state.discoveredZones, inventory, flags, gameCompleted: state.gameCompleted }),
      }
    }

    case "APPLY_HOTSPOT_ACTION": {
      const { hotspotId } = action.payload
      const zone = state.currentZoneId ? gameMap.zones.find((candidate) => candidate.id === state.currentZoneId) : undefined
      if (!zone) return { ...state, notificationText: "Aucune interaction narrative n'est disponible hors d'une scène." }
      const hotspot = zone.scene.hotspots?.find((candidate) => candidate.id === hotspotId)
      const authoredActions = hotspot ? [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use].filter(Boolean) : []
      if (hotspot?.required_item && !state.inventory.includes(hotspot.required_item)) {
        return { ...state, notificationText: `Il vous faut : ${gameMap.items.find((item) => item.id === hotspot.required_item)?.name ?? "un objet spécial"}.` }
      }
      if (state.currentZoneId && !authoredActions.includes(action.payload.action)) {
        return { ...state, notificationText: "Cette interaction n'est pas disponible dans la scène actuelle." }
      }
      const hotspotAction = authoredActions.find((candidate) => candidate === action.payload.action) ?? action.payload.action
      const hotspotFlags = hotspot?.sets_flags ?? []
      const flags = Array.from(new Set([
        ...state.flags.filter((flag) => !(hotspotAction.clears_flags ?? []).includes(flag)),
        ...hotspotFlags,
        ...(hotspotAction.sets_flags ?? []),
      ]))
      const clueId = hotspotAction.clueId
      const cluesFound = clueId && !state.cluesFound.includes(clueId)
        ? [...state.cluesFound, clueId]
        : state.cluesFound
      const journalId = `hotspot_${hotspotId}_${hotspotAction.clueId ?? hotspotAction.type}`
      const hotspotJournalText = hotspotAction.journalText ? personalizeText(hotspotAction.journalText, state.playerName) : undefined
      const journalEntries = hotspotJournalText && !state.journalEntries.some((entry) => entry.id === journalId)
? [...state.journalEntries, { id: journalId, clueId: hotspotAction.clueId, text: hotspotJournalText, timestamp: now(), category: hotspotAction.clueId ? "indice" as const : "evenement" as const, status: "revele" as const, source: hotspotAction.clueId ? "indice" : "interaction" }]
      : state.journalEntries
      return {
        ...state,
        flags,
        cluesFound,
        journalEntries,
        lastNarrativeEvent: `hotspot:${hotspotId}`,
        notificationText: hotspotAction.text ?? state.notificationText,
        chapterId: calculateChapter({ discoveredZones: state.discoveredZones, inventory: state.inventory, flags, gameCompleted: state.gameCompleted }),
      }
    }

    case "NARRATIVE_EVENT": {
      const event = action.payload
      if (event.type === NARRATIVE_EVENT_TYPES.CHOICE_MADE) return gameReducer(state, { type: "APPLY_CHOICE", payload: event.choice })
      if (event.type === NARRATIVE_EVENT_TYPES.FLAG_SET) return gameReducer(state, { type: "SET_FLAG", payload: event.flag })
      if (event.type === NARRATIVE_EVENT_TYPES.FLAG_CLEARED) return gameReducer(state, { type: "CLEAR_FLAG", payload: event.flag })
      if (event.type === NARRATIVE_EVENT_TYPES.SCENE_ENTERED) {
        return { ...state, lastNarrativeEvent: `scene:${event.sceneId}` }
      }
      if (event.type === NARRATIVE_EVENT_TYPES.HOTSPOT_ACTIVATED) {
        return gameReducer(state, { type: "APPLY_HOTSPOT_ACTION", payload: { hotspotId: event.hotspotId, action: event.action } })
      }
      const safeEventFlags = (event.flags ?? []).filter((flag) => narrativeFlagIds.includes(flag))
      const flags = [...new Set([...state.flags, ...safeEventFlags])]
      const cluesFound = event.clueId && !state.cluesFound.includes(event.clueId)
        ? [...state.cluesFound, event.clueId]
        : state.cluesFound
      const journalEntry = journalEntryForEvent(event, now())
      const journalEntries = journalEntry && !state.journalEntries.some((entry) => entry.id === journalEntry.id)
        ? [...state.journalEntries, journalEntry]
        : state.journalEntries
      return {
        ...state,
        flags,
        cluesFound,
        journalEntries,
        lastNarrativeEvent: `puzzle:${event.puzzleId}`,
        chapterId: calculateChapter({ discoveredZones: state.discoveredZones, inventory: state.inventory, flags, gameCompleted: state.gameCompleted }),
      }
    }

    case "SET_NARRATIVE_EVENT":
      return { ...state, lastNarrativeEvent: action.payload }

    case "SET_ACTIVE_SLOT":
      return { ...state, activeSlot: action.payload }

    case "RESET_GAME": {
      const endingHistory = state.endingHistory
      return {
        ...initialState,
        endingHistory,
        activeSlot: action.payload ?? state.activeSlot,
        isLoaded: true,
        offlineStatus: "ready",
        recoveryMessage: null,
        gameStartTime: now(),
      }
    }

    default:
      return state
  }
}

// ─── Context ──────────────────────────────────────────────────────

interface GameContextType {
  state: GameState
  dispatch: React.Dispatch<GameAction>
  getCurrentZone: () => Zone | undefined
  getItem: (id: string) => GameItem | undefined
  hasItem: (id: string) => boolean
  isZoneUnlocked: (id: string) => boolean
  isZoneDiscovered: (id: string) => boolean
  isHotspotInteracted: (id: string) => boolean
  getEnding: (id: string) => Ending | undefined
  checkEndingCondition: () => Ending | null
  getZoneVisitCount: (id: string) => number
  getPlaytimeSeconds: () => number
}

const GameContext = createContext<GameContextType | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, reducerDispatch] = useReducer((currentState: GameState, action: GameAction) => {
    const nextState = gameReducer(currentState, action)
    assertStateInvariant(nextState)
    return nextState
  }, initialState)
  const dispatch = useCallback((action: GameAction) => {
    if (action.type === GAME_ACTION_TYPES.SET_ACTIVE_SLOT) setActiveSaveSlot(action.payload)
    if (action.type === GAME_ACTION_TYPES.RESET_GAME) {
      const slot = action.payload ?? state.activeSlot
      setActiveSaveSlot(slot)
      resetGameState(undefined, slot)
    }
    reducerDispatch(action)
  }, [state.activeSlot])

  // Charger l'état sauvegardé au montage. Le délai de secours garantit que
  // le jeu reste lançable même si le stockage du navigateur est indisponible.
  const hydrationFinished = useRef(false)
  useEffect(() => {
    const finishHydration = (result: ReturnType<typeof loadGameStateWithStatus>) => {
      if (hydrationFinished.current) return
      hydrationFinished.current = true
      dispatch({ type: "LOAD_STATE", payload: result })
    }

    const fallbackTimer = window.setTimeout(() => {
      finishHydration({ state: createFreshGameState(), status: "error", message: "La restauration a expiré. Vous pouvez démarrer une nouvelle partie.", activeSlot: getActiveSaveSlot() })
    }, 1500)

    try {
      finishHydration(loadGameStateWithStatus())
    } catch (error) {
      console.warn("Hydratation impossible, démarrage avec une nouvelle partie:", error)
      finishHydration({ state: loadGameState(), status: "error", message: "La sauvegarde est indisponible. Vous pouvez démarrer une nouvelle partie.", activeSlot: getActiveSaveSlot() })
    } finally {
      window.clearTimeout(fallbackTimer)
    }

    return () => window.clearTimeout(fallbackTimer)
  }, [])

  // Sauvegarder automatiquement à chaque changement d'état significatif
  useEffect(() => {
    // Ne jamais écraser une sauvegarde avant la fin de l'hydratation.
    if (!state.isLoaded || !hydrationFinished.current) return
    saveGameStateToSlot({
      currentZone: state.currentZoneId,
      // Ne jamais persister "ending" ou "intro" : le joueur reprend depuis la carte
      currentView: (state.view === "ending" || state.view === "intro") ? "map" : state.view,
      discoveredZones: state.discoveredZones,
      inventory: state.inventory,
      unlockedZones: state.unlockedZones,
      interactedHotspots: state.interactedHotspots,
      volume: state.volume,
      sfxEnabled: state.sfxEnabled,
      musicEnabled: state.musicEnabled,
      journalEntries: state.journalEntries,
      visitCount: state.visitCount,
      totalMoves: state.totalMoves,
      gameStartTime: state.gameStartTime,
      gameCompleted: state.gameCompleted,
      completedEndingId: state.completedEndingId,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      chapterId: state.chapterId,
      flags: state.flags,
      cluesFound: state.cluesFound,
      choiceHistory: state.choiceHistory,
      lastNarrativeEvent: state.lastNarrativeEvent,
      playerName: state.playerName,
      motivation: state.motivation,
      endingHistory: state.endingHistory,
      hypotheses: state.hypotheses,
    }, state.activeSlot)
  }, [
    state.isLoaded,
    state.activeSlot,
    state.currentZoneId,
    state.view,
    state.discoveredZones,
    state.inventory,
    state.unlockedZones,
    state.interactedHotspots,
    state.volume,
    state.sfxEnabled,
    state.musicEnabled,
    state.journalEntries,
    state.visitCount,
    state.totalMoves,
    state.gameCompleted,
    state.chapterId,
    state.flags,
    state.cluesFound,
    state.choiceHistory,
    state.lastNarrativeEvent,
    state.playerName,
    state.motivation,
    state.endingHistory,
    state.hypotheses,
  ])

  const getCurrentZone = useCallback(() => selectCurrentZone(state), [state])

  const getItem = useCallback((id: string) => gameMap.items.find((i) => i.id === id), [])

  const hasItem = useCallback((id: string) => selectHasItem(state, id), [state])

  const isZoneUnlocked = useCallback((id: string) => selectIsZoneUnlocked(state, id), [state])

  const isZoneDiscovered = useCallback((id: string) => selectIsZoneDiscovered(state, id), [state])

  const isHotspotInteracted = useCallback((id: string) => selectIsHotspotInteracted(state, id), [state])

  const getEnding = useCallback(
    (id: string) => gameMap.endings.find((e) => e.id === id),
    []
  )

  const checkEndingCondition = useCallback(() => selectAvailableEnding(state), [state])

  const getZoneVisitCount = useCallback(
    (id: string) => selectZoneVisitCount(state, id),
    [state]
  )

  const getPlaytimeSeconds = useCallback(() => {
    return Math.floor((Date.now() - state.gameStartTime) / 1000)
  }, [state.gameStartTime])

  return (
    <GameContext.Provider
      value={{
        state,
        dispatch,
        getCurrentZone,
        getItem,
        hasItem,
        isZoneUnlocked,
        isZoneDiscovered,
        isHotspotInteracted,
        getEnding,
        checkEndingCondition,
        getZoneVisitCount,
        getPlaytimeSeconds,
      }}
    >
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const context = useContext(GameContext)
  if (!context) throw new Error("useGame doit être utilisé dans un GameProvider")
  return context
}
