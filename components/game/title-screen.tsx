"use client"

// =============================================
// Écran titre : "L'Île aux Secrets"
// Particules flottantes, stagger d'entrée, accroche
// =============================================

import { useEffect, useState, useRef } from "react"
import { useGame } from "@/lib/game-context"
import { gameConfig, gameMap } from "@/lib/game-data"
import { audioService } from "@/lib/audio-service"
import { setTextOnlyMode, useTextOnlyMode } from "@/hooks/use-text-only"
import { listSaveSlots, loadGameStateWithStatus, type SaveSlot, type SaveSlotSummary } from "@/lib/storage-service"
import { selectResumeState } from "@/lib/game-state/selectors"

// Particule dorée flottante
interface Particle { id: number; x: number; size: number; dur: number; delay: number; drift: number }

function useParticles(count = 18) {
  const [particles, setParticles] = useState<Particle[]>([])
  useEffect(() => {
    setParticles(
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        size: 2 + Math.random() * 3,
        dur: 5 + Math.random() * 6,
        delay: Math.random() * 8,
        drift: (Math.random() - 0.5) * 40,
      }))
    )
  }, [count])
  return particles
}

export function TitleScreen() {
  const { state, dispatch } = useGame()
  const resumeState = selectResumeState(state)
  const [phase, setPhase] = useState(0) // 0=hidden 1=badge 2=title 3=accroche 4=buttons
  const [showConfirm, setShowConfirm] = useState(false)
  const confirmRef = useRef<HTMLDivElement>(null)
  const confirmOpenerRef = useRef<HTMLElement | null>(null)
  const particles = useParticles(22)
  const textOnlyMode = useTextOnlyMode()
  const [saveSlots, setSaveSlots] = useState<SaveSlotSummary[]>([])

  useEffect(() => {
    setSaveSlots(listSaveSlots())
  }, [state.view, state.isLoaded, state.activeSlot])

  useEffect(() => {
    if (!showConfirm) {
      confirmOpenerRef.current?.focus()
      confirmOpenerRef.current = null
      return
    }
    confirmOpenerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const timer = window.setTimeout(() => {
      confirmRef.current?.querySelector<HTMLButtonElement>("button")?.focus()
    }, 0)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        event.stopPropagation()
        setShowConfirm(false)
        return
      }
      if (event.key !== "Tab" || !confirmRef.current) return
      const focusable = Array.from(confirmRef.current.querySelectorAll<HTMLElement>("button:not([disabled])"))
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener("keydown", handleKeyDown, true)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("keydown", handleKeyDown, true)
    }
  }, [showConfirm])

  useEffect(() => {
    if (textOnlyMode) {
      setPhase(4)
      return
    }
    const t1 = setTimeout(() => setPhase(1), 200)
    const t2 = setTimeout(() => setPhase(2), 600)
    const t3 = setTimeout(() => setPhase(3), 1100)
    const t4 = setTimeout(() => setPhase(4), 1500)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4) }
  }, [textOnlyMode])

  useEffect(() => {
    audioService.playMusic("theme_titre")
    return () => audioService.stopMusic()
  }, [])

  const handleNewGame = () => {
    audioService.playClick()
    if (resumeState.available) setShowConfirm(true)
    else startNewGame()
  }

  const startNewGame = (slot: SaveSlot = state.activeSlot) => {
    audioService.playSceneTransition()
    dispatch({ type: "RESET_GAME", payload: slot })
    setTimeout(() => dispatch({ type: "NAVIGATE_TO_INTRO" }), 50)
  }

  const handleLoadSlot = (slot: SaveSlot) => {
    audioService.playClick()
    const result = loadGameStateWithStatus(undefined, slot)
    dispatch({ type: "LOAD_STATE", payload: result })
  }

  const slotDate = (savedAt: number) =>
    new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(savedAt))

  const handleContinue = () => {
    audioService.playClick()
    const zone = state.currentZoneId
      ? gameMap.zones.find((candidate) => candidate.id === state.currentZoneId)
      : undefined
    const canResumeZone = Boolean(
      !state.gameCompleted &&
      zone &&
      state.unlockedZones.includes(zone.id) &&
      (!zone.requires_item || state.inventory.includes(zone.requires_item)),
    )
    if (canResumeZone && zone) {
      dispatch({ type: "NAVIGATE_TO_ZONE", payload: zone.id })
    } else {
      dispatch({ type: "NAVIGATE_TO_MAP" })
    }
  }

  const vis = (n: number) =>
    textOnlyMode || phase >= n
      ? "opacity-100 translate-y-0"
      : `transition-all duration-700 opacity-0 translate-y-6`

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center overflow-y-auto">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-105"
        style={{ backgroundImage: "url(./assets/images/ui/title_bg.webp)" }}
      />
      <div className="absolute inset-0 bg-accent/80" />
      <div className="vignette absolute inset-0" />

      {/* Particules */}
      {!textOnlyMode && (
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {particles.map((p) => (
          <div
            key={p.id}
            className="particle"
            style={{
              left: `${p.x}%`,
              bottom: "-10px",
              width: p.size,
              height: p.size,
              background: `oklch(0.65 0.14 75 / ${0.3 + Math.random() * 0.3})`,
              animationDuration: `${p.dur}s`,
              animationDelay: `${p.delay}s`,
              "--drift-x": `${p.drift}px`,
            } as React.CSSProperties}
          />
        ))}
      </div>
      )}

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {resumeState.available ? resumeState.label : "Aucune sauvegarde disponible"}
      </p>

      {/* Contenu */}
      <div className="relative z-10 flex flex-col items-center gap-7 px-6 text-center">
        {/* Badge compass */}
        <div className={vis(1)}>
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-primary/60 bg-accent/60 shadow-[0_0_30px_rgba(180,140,60,0.25)] md:h-20 md:w-20 animate-glow-pulse">
            <svg
              width="32" height="32" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="1.5"
              className="text-primary md:h-10 md:w-10"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" fill="currentColor" opacity="0.3" />
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
            </svg>
          </div>
        </div>

        {/* Titre */}
        <div className={`flex flex-col gap-2 ${vis(2)}`}>
          <p className="text-xs font-medium tracking-[0.35em] uppercase text-primary/70 md:text-sm">
            {gameConfig.subtitle}
          </p>
          <h1 className="font-serif text-4xl font-bold tracking-wide text-primary text-glow text-balance sm:text-5xl md:text-6xl">
            {gameConfig.game_title}
          </h1>
        </div>

        {/* Accroche */}
        <p className={`max-w-sm text-sm leading-relaxed text-accent-foreground/65 italic md:max-w-md md:text-base text-pretty ${vis(3)}`}>
          {gameConfig.accroche}
        </p>

        {/* Boutons */}
        <div className={`mt-3 flex flex-col gap-3 w-full max-w-xs ${vis(4)}`}>
          <button
            onClick={resumeState.available ? handleContinue : handleNewGame}
            disabled={!state.isLoaded}
            aria-busy={!state.isLoaded}
            className="w-full rounded-lg border-2 border-primary/60 bg-primary/15 px-8 py-3 font-serif text-base font-medium tracking-wider text-primary transition-all duration-300 hover:border-primary hover:bg-primary/25 hover:shadow-[0_0_24px_rgba(180,140,60,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-wait disabled:opacity-50 md:text-lg"
          >
            {resumeState.available ? "Continuer l'aventure" : "Commencer l'aventure"}
          </button>

          {resumeState.available && (
            <button
              onClick={handleNewGame}
              className="min-h-11 w-full rounded-lg border border-primary/25 bg-transparent px-8 py-2 text-sm tracking-wider text-primary/55 transition-all duration-300 hover:border-primary/45 hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Nouvelle partie
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              audioService.playClick()
              setTextOnlyMode(!textOnlyMode)
            }}
            aria-pressed={textOnlyMode}
            className="min-h-11 w-full rounded-lg border border-primary/20 bg-transparent px-4 py-2 text-xs tracking-wider text-primary-readable transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {textOnlyMode ? "Mode texte seul activé" : "Mode texte seul"}
          </button>

          <div className="mt-1 w-full rounded-lg border border-primary/15 bg-accent/40 p-2 text-left">
            <p className="px-1 text-xs uppercase tracking-widest text-primary-readable">Parties sauvegardées</p>
            {saveSlots.map((entry) => (
              <div key={entry.slot} className="mt-1 flex min-h-11 items-center justify-between gap-2 rounded-md px-1">
                <div className="min-w-0">
                  <p className="text-xs text-primary-readable">
                    Emplacement {entry.slot}{entry.active ? " · actif" : ""}
                  </p>
                  <p className="truncate text-xs text-accent-foreground/70">
                    {entry.metadata
                      ? `${entry.metadata.name} · ${slotDate(entry.metadata.savedAt)}`
                      : "Vide"}
                  </p>
                </div>
                {entry.metadata ? (
                  <button
                    type="button"
                    onClick={() => handleLoadSlot(entry.slot)}
                    aria-label={`Reprendre l'emplacement ${entry.slot}`}
                    className="min-h-11 shrink-0 rounded-md border border-primary/30 px-3 text-[10px] uppercase tracking-wider text-primary-readable transition-colors hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    Reprendre
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => startNewGame(entry.slot)}
                    aria-label={`Commencer dans l'emplacement ${entry.slot}`}
                    className="min-h-11 shrink-0 rounded-md border border-primary/30 px-3 text-[10px] uppercase tracking-wider text-primary-readable transition-colors hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    Commencer
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Version et crédits */}
        <div className="mt-4 flex flex-col items-center gap-1">
          <p className="text-xs tracking-widest text-accent-foreground/55 uppercase">
            v{gameConfig.version}
          </p>
          <p className="max-w-xs text-xs leading-relaxed text-accent-foreground/65">
            Un jeu de Geoffroy Streit (Hylst). Graphismes, voix et narration générés par IA, orchestrés / guidés par Geoffroy alias Hylst.
          </p>
        </div>
      </div>

      {/* Dialog de confirmation */}
      {showConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-accent/80 p-6 backdrop-blur-sm"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="new-game-title"
          aria-describedby="new-game-description"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation()
              setShowConfirm(false)
            }
          }}
        >
          <div ref={confirmRef} className="w-full max-w-sm animate-fade-in rounded-xl border border-primary/40 bg-accent/95 p-6 shadow-2xl">
            <h3 id="new-game-title" className="font-serif text-lg font-bold text-primary">Nouvelle partie</h3>
            <p id="new-game-description" className="mt-2 text-sm leading-relaxed text-accent-foreground/70">
              Votre progression actuelle sera perdue. Êtes-vous sûr de vouloir recommencer depuis le début ?
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => { audioService.playClick(); setShowConfirm(false) }}
                className="min-h-11 flex-1 rounded-md border border-primary/30 px-4 py-2 text-sm text-primary/60 transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Annuler
              </button>
              <button
                onClick={() => { setShowConfirm(false); startNewGame() }}
                className="min-h-11 flex-1 rounded-md border border-destructive/50 bg-destructive/20 px-4 py-2 text-sm text-destructive-foreground transition-colors hover:bg-destructive/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
              >
                Recommencer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
