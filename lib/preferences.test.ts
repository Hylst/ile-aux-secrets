import { describe, expect, it } from "vitest"
import {
  DEFAULT_PREFERENCES,
  PREFERENCES_STORAGE_KEY,
  createPreferencesStore,
  parsePreferences,
  serializePreferences,
} from "./preferences"

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value) },
    values,
  }
}

describe("préférences de confort", () => {
  it("lit une préférence absente comme le mode par défaut", () => {
    expect(parsePreferences(null)).toEqual(DEFAULT_PREFERENCES)
    expect(DEFAULT_PREFERENCES.textOnlyMode).toBe(false)
  })

  it("ignore un contenu illisible sans casser le jeu", () => {
    expect(parsePreferences("{pas-du-json")).toEqual(DEFAULT_PREFERENCES)
    expect(parsePreferences('{"textOnlyMode":"oui"}')).toEqual(DEFAULT_PREFERENCES)
  })

  it("relit le mode texte seul écrit dans le stockage", () => {
    const storage = memoryStorage({ [PREFERENCES_STORAGE_KEY]: serializePreferences({ textOnlyMode: true }) })
    const store = createPreferencesStore(() => storage)

    expect(store.getSnapshot().textOnlyMode).toBe(true)
  })

  it("persiste le mode texte seul et prévient les abonnés", () => {
    const storage = memoryStorage()
    const store = createPreferencesStore(() => storage)
    let notifications = 0
    const unsubscribe = store.subscribe(() => { notifications += 1 })

    store.setTextOnlyMode(true)

    expect(store.getSnapshot().textOnlyMode).toBe(true)
    expect(JSON.parse(storage.values.get(PREFERENCES_STORAGE_KEY) ?? "{}")).toEqual({ textOnlyMode: true })
    expect(notifications).toBe(1)

    unsubscribe()
    store.setTextOnlyMode(false)
    expect(notifications).toBe(1)
  })

  it("reste utilisable quand le stockage refuse l'écriture", () => {
    const store = createPreferencesStore(() => ({
      getItem: () => null,
      setItem: () => { throw new Error("quota") },
    }))

    expect(() => store.setTextOnlyMode(true)).not.toThrow()
    expect(store.getSnapshot().textOnlyMode).toBe(true)
  })
})
