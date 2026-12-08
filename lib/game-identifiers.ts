/** Identifiants stables partagés par le moteur, le stockage et l'interface. */

export const NARRATIVE_EVENT_TYPES = {
  CHOICE_MADE: "CHOICE_MADE",
  FLAG_SET: "FLAG_SET",
  FLAG_CLEARED: "FLAG_CLEARED",
  PUZZLE_SOLVED: "PUZZLE_SOLVED",
  SCENE_ENTERED: "SCENE_ENTERED",
  HOTSPOT_ACTIVATED: "HOTSPOT_ACTIVATED",
} as const

export type NarrativeEventType = (typeof NARRATIVE_EVENT_TYPES)[keyof typeof NARRATIVE_EVENT_TYPES]

/** Identifiants de chapitres persistés dans les sauvegardes et le journal. */
export const CHAPTER_IDS = {
  ARRIVEE: "arrivee",
  TRACES: "traces",
  COEUR: "coeur",
  VERITE: "verite",
  CONSEQUENCES: "consequences",
} as const

export type ChapterId = (typeof CHAPTER_IDS)[keyof typeof CHAPTER_IDS]

/** Identifiants historiques d'objets acceptés à l'import et durant les migrations. */
export const LEGACY_ITEM_ID_ALIASES: Readonly<Record<string, string>> = {
  cle: "cle_rouillee",
  carte: "carte_montagne",
  compas: "boussole",
}

export const GAME_ACTION_TYPES = {
  LOAD_STATE: "LOAD_STATE",
  SET_ACTIVE_SLOT: "SET_ACTIVE_SLOT",
  NAVIGATE_TO_MAP: "NAVIGATE_TO_MAP",
  NAVIGATE_TO_ZONE: "NAVIGATE_TO_ZONE",
  NAVIGATE_TO_SCENE: "NAVIGATE_TO_SCENE",
  NAVIGATE_TO_TITLE: "NAVIGATE_TO_TITLE",
  NAVIGATE_TO_INTRO: "NAVIGATE_TO_INTRO",
  NAVIGATE_TO_ENDING: "NAVIGATE_TO_ENDING",
  ADD_ITEM: "ADD_ITEM",
  INTERACT_HOTSPOT: "INTERACT_HOTSPOT",
  UNLOCK_ZONE: "UNLOCK_ZONE",
  SHOW_DIALOG: "SHOW_DIALOG",
  HIDE_DIALOG: "HIDE_DIALOG",
  SHOW_NOTIFICATION: "SHOW_NOTIFICATION",
  HIDE_NOTIFICATION: "HIDE_NOTIFICATION",
  SET_VOLUME: "SET_VOLUME",
  TOGGLE_MUSIC: "TOGGLE_MUSIC",
  TOGGLE_SFX: "TOGGLE_SFX",
  RESET_GAME: "RESET_GAME",
  TOGGLE_JOURNAL: "TOGGLE_JOURNAL",
  CLOSE_JOURNAL: "CLOSE_JOURNAL",
  ADD_JOURNAL_ENTRY: "ADD_JOURNAL_ENTRY",
  SET_PLAYER_PROFILE: "SET_PLAYER_PROFILE",
  SET_FLAG: "SET_FLAG",
  CLEAR_FLAG: "CLEAR_FLAG",
  ADD_CLUE: "ADD_CLUE",
  RECORD_CHOICE: "RECORD_CHOICE",
  SET_HYPOTHESIS: "SET_HYPOTHESIS",
  CLEAR_HYPOTHESIS: "CLEAR_HYPOTHESIS",
  APPLY_CHOICE: "APPLY_CHOICE",
  APPLY_HOTSPOT_ACTION: "APPLY_HOTSPOT_ACTION",
  NARRATIVE_EVENT: "NARRATIVE_EVENT",
  SET_NARRATIVE_EVENT: "SET_NARRATIVE_EVENT",
  NEXT_INTRO_SLIDE: "NEXT_INTRO_SLIDE",
} as const

export type GameActionType = (typeof GAME_ACTION_TYPES)[keyof typeof GAME_ACTION_TYPES]

/** Retourne une valeur unique tout en conservant l'ordre d'apparition. */
export function uniqueStrings(values: readonly string[]): string[] {
  return [...new Set(values)]
}
