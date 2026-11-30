"use client"

// =============================================
// Composant principal du jeu
// Routage des vues + raccourcis clavier globaux + audio
// =============================================

import { useEffect, useRef, useState } from "react"
import { useGame } from "@/lib/game-context"
import { TitleScreen } from "./title-screen"
import { IntroScreen } from "./intro-screen"
import { TreasureMap } from "./treasure-map"
import { SceneView } from "./scene-view"
import { EndingScreen } from "./ending-screen"
import { InventoryBar } from "./inventory-bar"
import { useAudioSync } from "./audio-controls"
import { ViewTransition } from "./view-transition"
import { PauseMenu } from "./pause-menu"
import { JournalModal } from "./journal-modal"
import { audioService } from "@/lib/audio-service"
import { selectAccessibleGameStatus } from "@/lib/game-state/selectors"

export function GameApp() {
  const { state, dispatch } = useGame()
  const [pauseOpen, setPauseOpen] = useState(false)
  const prevViewKey = useRef<string | null>(null)

  // Garde le service audio aligné sur les préférences du joueur
  useAudioSync()

  // Dernier filet de sécurité : l'interface ne reste jamais bloquée sur loading.
  useEffect(() => {
    if (state.offlineStatus !== "loading") return
    const timer = window.setTimeout(() => dispatch({ type: "RESET_GAME" }), 1800)
    return () => window.clearTimeout(timer)
  }, [dispatch, state.offlineStatus])

  useEffect(() => {
    if (!state.notificationText) return
    const timer = window.setTimeout(() => dispatch({ type: "HIDE_NOTIFICATION" }), 6500)
    return () => window.clearTimeout(timer)
  }, [dispatch, state.notificationText, state.lastNarrativeEvent])

  // Raccourcis clavier globaux
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return
      }

      // M — musique
      if (e.key === "m" || e.key === "M") {
        dispatch({ type: "TOGGLE_MUSIC" })
        return
      }

      // J — journal (hors écran titre et intro)
      if (
        (e.key === "j" || e.key === "J") &&
        state.view !== "title" &&
        state.view !== "intro"
      ) {
        audioService.playClick()
        dispatch({ type: "TOGGLE_JOURNAL" })
        return
      }

      // Échap — menu pause
      if (
        e.key === "Escape" &&
        state.view !== "title" &&
        state.view !== "intro" &&
        !pauseOpen &&
        !state.showJournal
      ) {
        e.preventDefault()
        setPauseOpen(true)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [dispatch, state.view, state.showJournal, pauseOpen])

  const viewKey = `${state.view}-${state.currentZoneId || "none"}`

  // Son de transition entre les vues
  useEffect(() => {
    if (!state.isLoaded) return
    if (prevViewKey.current !== null && prevViewKey.current !== viewKey) {
      if (state.view === "ending") {
        audioService.playVictory()
      } else if (state.view === "scene" || state.view === "map") {
        audioService.playSceneTransition()
      }
    }
    prevViewKey.current = viewKey
  }, [viewKey, state.view, state.isLoaded])

  if (!state.isLoaded) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-accent" role="status" aria-live="polite">
        <div className="flex flex-col items-center gap-4">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="animate-spin text-primary" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
          </svg>
          <p className="font-serif text-sm tracking-wider text-primary/60">Chargement de la carte...</p>
        </div>
      </div>
    )
  }

  const recoveryNotice = state.offlineStatus === "recovering" || state.offlineStatus === "error"
    ? (
      <aside className="fixed inset-x-4 top-4 z-[60] mx-auto flex max-w-lg items-center gap-4 rounded-lg border border-primary/35 bg-accent/95 p-4 text-sm text-accent-foreground shadow-xl backdrop-blur" role="alert">
        <p className="flex-1 leading-relaxed">{state.recoveryMessage ?? "La partie démarre en mode récupération."}</p>
        <button
          type="button"
          onClick={() => dispatch({ type: "RESET_GAME" })}
          className="shrink-0 rounded-md border border-primary/50 px-3 py-2 font-serif text-xs tracking-wide text-primary hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Nouvelle partie
        </button>
      </aside>
    )
    : null

  const showHud = state.view === "map" || state.view === "scene"
  const accessibleStatus = selectAccessibleGameStatus(state)

  return (
    <main className="relative min-h-screen">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {accessibleStatus.announcement}
      </div>
      {recoveryNotice}
      <ViewTransition viewKey={viewKey}>
        {state.view === "title" && <TitleScreen />}
        {state.view === "intro" && <IntroScreen />}
        {state.view === "map" && <TreasureMap />}
        {state.view === "scene" && <SceneView />}
        {state.view === "ending" && <EndingScreen />}
      </ViewTransition>

      {state.notificationText && (
        <div className="fixed bottom-20 left-1/2 z-40 flex max-w-[min(90vw,32rem)] -translate-x-1/2 items-start gap-3 rounded-lg border border-primary/35 bg-accent/95 px-4 py-3 shadow-xl backdrop-blur-md" role="status" aria-live="polite">
          <p className="text-xs leading-relaxed text-accent-foreground/80">{state.notificationText}</p>
          <button onClick={() => dispatch({ type: "HIDE_NOTIFICATION" })} className="shrink-0 rounded px-1 text-primary/55 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label="Fermer la notification">×</button>
        </div>
      )}

      {/* Barre d'inventaire */}
      {showHud && <InventoryBar />}

      {/* Journal de bord */}
      <JournalModal />

      {/* Menu pause */}
      <PauseMenu open={pauseOpen} onClose={() => setPauseOpen(false)} />
    </main>
  )
}
