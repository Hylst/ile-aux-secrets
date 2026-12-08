// =============================================
// Préférences de confort, séparées de la sauvegarde
// Une préférence globale ne dépend pas de l'emplacement de partie.
// =============================================

export const PREFERENCES_STORAGE_KEY = "ile_aux_secrets_v2_prefs"

export interface GamePreferences {
  textOnlyMode: boolean
}

export const DEFAULT_PREFERENCES: GamePreferences = {
  textOnlyMode: false,
}

type PreferencesStorage = Pick<Storage, "getItem" | "setItem">

export function parsePreferences(raw: string | null): GamePreferences {
  if (!raw) return { ...DEFAULT_PREFERENCES }
  try {
    const parsed = JSON.parse(raw) as { textOnlyMode?: unknown }
    return {
      textOnlyMode: typeof parsed?.textOnlyMode === "boolean"
        ? parsed.textOnlyMode
        : DEFAULT_PREFERENCES.textOnlyMode,
    }
  } catch {
    return { ...DEFAULT_PREFERENCES }
  }
}

export function serializePreferences(preferences: GamePreferences): string {
  return JSON.stringify({ textOnlyMode: preferences.textOnlyMode })
}

export interface PreferencesStore {
  getSnapshot: () => GamePreferences
  getServerSnapshot: () => GamePreferences
  subscribe: (listener: () => void) => () => void
  setTextOnlyMode: (enabled: boolean) => void
}

export function createPreferencesStore(getStorage: () => PreferencesStorage): PreferencesStore {
  let cached: GamePreferences | null = null
  const listeners = new Set<() => void>()

  const getSnapshot = (): GamePreferences => {
    if (cached) return cached
    try {
      cached = parsePreferences(getStorage().getItem(PREFERENCES_STORAGE_KEY))
    } catch {
      cached = { ...DEFAULT_PREFERENCES }
    }
    return cached
  }

  return {
    getSnapshot,
    getServerSnapshot: () => ({ ...DEFAULT_PREFERENCES }),
    subscribe: (listener) => {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    setTextOnlyMode: (enabled) => {
      cached = { ...getSnapshot(), textOnlyMode: enabled }
      try {
        getStorage().setItem(PREFERENCES_STORAGE_KEY, serializePreferences(cached))
      } catch {
        // Le mode reste actif pour la session même si le stockage refuse.
      }
      for (const listener of listeners) listener()
    },
  }
}

const browserPreferencesStore = createPreferencesStore(() => window.localStorage)

export const preferencesStore = browserPreferencesStore
