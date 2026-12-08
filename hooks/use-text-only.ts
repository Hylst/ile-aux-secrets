"use client"

// =============================================
// Mode texte seul : préférence globale, sans sauvegarde de partie
// =============================================

import { useEffect, useSyncExternalStore } from "react"
import { preferencesStore } from "@/lib/preferences"

export function useTextOnlyMode(): boolean {
  const preferences = useSyncExternalStore(
    preferencesStore.subscribe,
    preferencesStore.getSnapshot,
    preferencesStore.getServerSnapshot,
  )
  return preferences.textOnlyMode
}

/** Applique la préférence sur la racine du document, une seule fois. */
export function useTextOnlyAttribute(): boolean {
  const textOnlyMode = useTextOnlyMode()

  useEffect(() => {
    document.documentElement.dataset.textOnly = textOnlyMode ? "true" : "false"
  }, [textOnlyMode])

  return textOnlyMode
}

export function setTextOnlyMode(enabled: boolean): void {
  preferencesStore.setTextOnlyMode(enabled)
}
