"use client"

// =============================================
// Barre de scene : navigation, journal, audio, pause
// Sticky pour rester accessible pendant le recit.
// =============================================

import { BookOpen, Map, Pause } from "lucide-react"
import { AudioControls } from "./audio-controls"
import { audioService } from "@/lib/audio-service"

interface SceneToolbarProps {
  zoneName: string
  chapterLabel: string
  onOpenMap: () => void
  onOpenJournal: () => void
  onOpenPause: () => void
}

export function SceneToolbar({
  zoneName,
  chapterLabel,
  onOpenMap,
  onOpenJournal,
  onOpenPause,
}: SceneToolbarProps) {
  const actionClass =
    "flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border border-primary/20 bg-accent/65 px-2.5 text-[10px] uppercase tracking-[0.14em] text-primary-readable transition-colors hover:border-primary/45 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:px-3"

  return (
    <div className="sticky top-0 z-40 border-b border-primary/15 bg-accent/92 backdrop-blur-md" data-scene-toolbar>
      <div className="mx-auto flex w-full max-w-[1600px] items-center gap-2 px-3 py-2 sm:px-5 lg:px-6">
        <button
          type="button"
          onClick={() => {
            audioService.playClick()
            onOpenMap()
          }}
          className={actionClass}
          aria-label="Revenir à la carte"
          title="Revenir à la carte"
        >
          <Map size={15} strokeWidth={1.8} aria-hidden="true" />
          <span className="hidden sm:inline">Carte</span>
        </button>

        <div className="hidden min-w-0 flex-1 px-1 text-center min-[360px]:block sm:text-left">
          <p className="truncate font-mono text-[9px] uppercase tracking-[0.2em] text-primary-readable">{chapterLabel}</p>
          <p className="truncate font-serif text-sm font-semibold tracking-wide text-primary">{zoneName}</p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioService.playClick()
              onOpenJournal()
            }}
            className={actionClass}
            aria-label="Journal de bord"
            title="Journal de bord (J)"
          >
            <BookOpen size={15} strokeWidth={1.8} aria-hidden="true" />
            <span className="hidden sm:inline">Journal</span>
          </button>

          <AudioControls variant="pill" />

          <button
            type="button"
            onClick={() => {
              audioService.playClick()
              onOpenPause()
            }}
            className={actionClass}
            aria-label="Ouvrir le menu pause"
            title="Menu pause (Échap)"
          >
            <Pause size={15} strokeWidth={1.8} aria-hidden="true" />
            <span className="hidden sm:inline">Pause</span>
          </button>
        </div>
      </div>
    </div>
  )
}
