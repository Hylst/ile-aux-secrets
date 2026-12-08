"use client"

// =============================================
// Contrôle audio inline : s'intègre dans les headers
// Bouton + panneau déployable (musique / SFX / volume)
// =============================================

import { useEffect, useId, useRef, useState } from "react"
import { useGame } from "@/lib/game-context"
import { audioService } from "@/lib/audio-service"
import { selectAudioState } from "@/lib/game-state/selectors"

/**
 * Synchronise le service audio avec l'état du jeu.
 * À monter une seule fois, au niveau racine du jeu.
 */
export function useAudioSync() {
  const { state } = useGame()
  useEffect(() => {
    audioService.setVolume(state.volume)
    audioService.setMusicEnabled(state.musicEnabled)
    audioService.setSfxEnabled(state.sfxEnabled)
  }, [state.volume, state.musicEnabled, state.sfxEnabled])

  useEffect(() => {
    const unlock = () => audioService.unlockFromGesture()
    window.addEventListener("pointerdown", unlock, { passive: true })
    window.addEventListener("keydown", unlock, { passive: true })
    return () => {
      window.removeEventListener("pointerdown", unlock)
      window.removeEventListener("keydown", unlock)
    }
  }, [])
}

export function AudioControls({ variant = "ghost" }: { variant?: "ghost" | "pill" }) {
  const { state, dispatch } = useGame()
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const panelId = useId()

  const buttonClass =
    variant === "pill"
      ? "flex min-h-11 min-w-11 items-center justify-center rounded-md border border-primary/25 bg-accent/60 px-2.5 py-1.5 text-primary/70 backdrop-blur-sm transition-all duration-200 hover:border-primary/50 hover:bg-accent/80 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      : "flex h-11 w-11 items-center justify-center rounded-md text-primary/55 transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"

  const iconSize = variant === "pill" ? 14 : 17

  // Fermer au clic extérieur
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [open])

  // Échap ferme le panneau sans ouvrir le menu pause, et rend le focus au bouton.
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener("keydown", onKeyDown, true)
    panelRef.current?.querySelector<HTMLElement>("button, input")?.focus()
    return () => document.removeEventListener("keydown", onKeyDown, true)
  }, [open])

  const audioState = selectAudioState(state)
  const anySound = audioState.musicEnabled || audioState.sfxEnabled

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={buttonRef}
        onClick={() => {
          audioService.playClick()
          setOpen((o) => !o)
        }}
        className={buttonClass}
        aria-label={`Réglages audio. ${audioState.label}`}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        title="Réglages audio"
      >
        {anySound ? (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M19.07 4.93a10 10 0 010 14.14" />
            <path d="M15.54 8.46a5 5 0 010 7.07" />
          </svg>
        ) : (
          <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        )}
      </button>

      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="group"
          aria-label="Réglages audio"
          className="animate-fade-in-up absolute right-0 top-full z-50 mt-2 w-[min(16rem,calc(100vw-2rem))] rounded-lg border border-primary/30 bg-accent/95 p-4 shadow-xl backdrop-blur-md"
        >
          <p className="mb-3 font-serif text-[10px] uppercase tracking-[0.2em] text-primary/60">
            Réglages audio
          </p>
          <p className="sr-only" aria-live="polite" aria-atomic="true">{audioState.label}</p>

          <div className="flex flex-col gap-3">
            <ToggleRow
              label="Musique d'ambiance"
              checked={state.musicEnabled}
              ariaLabel="Activer la musique"
              onToggle={() => {
                audioService.playClick()
                dispatch({ type: "TOGGLE_MUSIC" })
              }}
            />

            <ToggleRow
              label="Effets sonores"
              checked={state.sfxEnabled}
              ariaLabel="Activer les effets sonores"
              onToggle={() => {
                dispatch({ type: "TOGGLE_SFX" })
                if (!state.sfxEnabled) audioService.playClick()
              }}
            />

            <div className="flex flex-col gap-1.5 border-t border-primary/15 pt-3">
              <div className="flex items-center justify-between">
                <span className="font-sans text-xs text-accent-foreground/85">Volume</span>
                <span className="font-mono text-[10px] text-primary/70">
                  {Math.round(state.volume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(state.volume * 100)}
                onChange={(e) =>
                  dispatch({ type: "SET_VOLUME", payload: Number(e.target.value) / 100 })
                }
                aria-label="Volume général"
                className="h-11 w-full cursor-pointer appearance-none bg-transparent [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-primary/20 [&::-webkit-slider-thumb]:mt-[-6px] [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-moz-range-track]:h-1 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-primary/20 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary"
              />
            </div>
          </div>

          <p className="mt-3 border-t border-primary/15 pt-2 font-mono text-[9px] leading-relaxed text-accent-foreground/50">
            Raccourcis : M musique · J journal · Échap menu
          </p>
        </div>
      )}
    </div>
  )
}

function ToggleRow({
  label,
  checked,
  ariaLabel,
  onToggle,
}: {
  label: string
  checked: boolean
  ariaLabel: string
  onToggle: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="font-sans text-xs text-accent-foreground/85">{label}</span>
      <button
        onClick={onToggle}
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span className={`relative h-5 w-9 rounded-full border transition-colors ${checked ? "border-primary bg-primary/30" : "border-primary/30 bg-background"}`}>
          <span
            className={`absolute left-0.5 top-0.5 h-3.5 w-3.5 rounded-full transition-transform ${
              checked ? "translate-x-4 bg-primary" : "translate-x-0 bg-primary/40"
            }`}
          />
        </span>
      </button>
    </div>
  )
}
