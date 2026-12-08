"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useGame } from "@/lib/game-context"
import { audioService } from "@/lib/audio-service"
import type { VoiceClip } from "@/lib/voice-catalog"

const VOICE_EVENT = "ile-aux-secrets:voice-play"

function announceVoice(id: string) {
  if (typeof window === "undefined") return
  window.dispatchEvent(new CustomEvent<{ id: string }>(VOICE_EVENT, { detail: { id } }))
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00"
  const total = Math.floor(seconds)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`
}

interface VoicePlayerProps {
  clip: VoiceClip
  active?: boolean
  variant?: "clue" | "notebook"
}

/**
 * Lecteur local, sans autoplay. Le sous-titre reste visible en permanence et
 * la lecture s'arrête dès que le panneau qui le contient est quitté.
 */
export function VoicePlayer({ clip, active = true, variant = "clue" }: VoicePlayerProps) {
  const { state } = useGame()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const effectRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const volume = Math.min(1, Math.max(0, state.volume))

  const stopEffect = useCallback(() => {
    const effect = effectRef.current
    if (!effect) return
    effect.pause()
    effect.currentTime = 0
    effectRef.current = null
  }, [])

  const stopPlayback = useCallback((reset = false) => {
    const player = audioRef.current
    if (player) {
      player.pause()
      if (reset) player.currentTime = 0
    }
    stopEffect()
    setPlaying(false)
    if (reset) {
      setCurrentTime(0)
    }
  }, [stopEffect])

  useEffect(() => {
    const player = audioRef.current
    if (player) player.volume = volume * 0.95
    const effect = effectRef.current
    if (effect) effect.volume = volume * 0.5
  }, [volume])

  useEffect(() => {
    if (!active) stopPlayback()
  }, [active, stopPlayback])

  useEffect(() => {
    return () => stopPlayback(true)
  }, [stopPlayback])

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ id: string }>).detail
      if (detail.id === clip.id) return
      stopPlayback()
    }
    window.addEventListener(VOICE_EVENT, handler)
    return () => window.removeEventListener(VOICE_EVENT, handler)
  }, [clip.id, stopPlayback])

  const toggle = () => {
    const player = audioRef.current
    if (!player) return
    audioService.playClick()

    if (!player.paused) {
      stopPlayback()
      return
    }

    announceVoice(clip.id)
    player.volume = volume * 0.95
    if (player.currentTime >= Math.max(0, (duration || player.duration || 0) - 0.1)) {
      player.currentTime = 0
      setCurrentTime(0)
    }

    if (player.currentTime < 0.05 && clip.sfx && state.sfxEnabled) {
      stopEffect()
      const effect = new Audio(clip.sfx)
      effect.volume = volume * 0.5
      effect.play().catch(() => {})
      effectRef.current = effect
    }

    player.play().then(() => {
      setPlaying(true)
      setError(null)
    }).catch(() => {
      setPlaying(false)
      setError("Lecture bloquée par le navigateur. Touchez à nouveau le bouton.")
    })
  }

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0
  const action = playing ? "Mettre en pause" : currentTime > 0 ? "Reprendre" : clip.actionLabel
  const label = `${action} : ${clip.title}`

  return (
    <section
      data-voice-player={clip.id}
      className={variant === "notebook"
        ? "rounded-lg border border-primary/15 bg-primary/5 p-4"
        : "mt-3 rounded-lg border border-primary/20 bg-accent/30 p-3"}
      aria-label={`Lecteur de voix : ${clip.title}`}
    >
      {variant === "notebook" && (
        <div className="mb-2">
          <h3 className="font-serif text-sm font-semibold text-primary">{clip.title}</h3>
          <p className="mt-1 text-[11px] text-accent-foreground/75">{clip.subtitle}</p>
        </div>
      )}

      <audio
        ref={audioRef}
        src={clip.src}
        preload="metadata"
        data-voice-audio
        aria-hidden="true"
        tabIndex={-1}
        className="hidden"
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onEnded={() => {
          stopEffect()
          setPlaying(false)
          setCurrentTime(0)
          if (audioRef.current) audioRef.current.currentTime = 0
        }}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onError={() => setError("La voix locale n'a pas pu être chargée.")}
      />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={label}
          aria-pressed={playing}
          className={`flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            playing
              ? "border-primary bg-primary/20 text-primary-readable"
              : "border-primary/35 bg-primary/5 text-primary-readable hover:border-primary/65 hover:text-primary"
          }`}
        >
          {playing ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
          <span>{action}</span>
        </button>

        <div className="flex min-w-[8rem] flex-1 items-center gap-2">
          <div
            role="progressbar"
            aria-label={`Progression de ${clip.title}`}
            aria-valuemin={0}
            aria-valuemax={Math.max(1, Math.round(duration))}
            aria-valuenow={Math.min(Math.round(currentTime), Math.max(1, Math.round(duration)))}
            aria-valuetext={`${formatTime(currentTime)} sur ${formatTime(duration || Number(clip.duration.split(":")[0]) * 60 + Number(clip.duration.split(":")[1] || 0))}`}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-primary/15"
          >
            <div className="h-full rounded-full bg-primary/70 transition-[width] duration-200" style={{ width: `${progress}%` }} />
          </div>
          <span className="shrink-0 font-mono text-[10px] text-accent-foreground/75">
            {formatTime(currentTime)} / {duration > 0 ? formatTime(duration) : clip.duration}
          </span>
        </div>
      </div>

      <blockquote className="mt-3 border-l-2 border-primary/30 pl-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-primary-readable">Transcription</p>
        <p className="mt-1 text-sm leading-relaxed text-accent-foreground/80 text-pretty">{clip.transcript}</p>
        <p className="mt-2 text-[10px] uppercase tracking-wider text-primary-readable">Voix attribuée, identité non confirmée</p>
        <p className="mt-1 text-[11px] leading-relaxed text-accent-foreground/75">{clip.attribution}</p>
      </blockquote>

      {error && (
        <p role="status" className="mt-2 text-[11px] text-destructive">{error}</p>
      )}
    </section>
  )
}
