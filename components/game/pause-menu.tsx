"use client"

// =============================================
// Menu pause global accessible via Échap
// Progression détaillée, raccourcis, actions rapides
// =============================================

import { useEffect, useRef, useState } from "react"
import { useGame } from "@/lib/game-context"
import { gameMap } from "@/lib/game-data"
import { countLinkedClues } from "@/lib/hypotheses"
import { audioService } from "@/lib/audio-service"
import { setTextOnlyMode, useTextOnlyMode } from "@/hooks/use-text-only"
import { AudioControls } from "./audio-controls"

interface PauseMenuProps {
  open: boolean
  onClose: () => void
}

export function PauseMenu({ open, onClose }: PauseMenuProps) {
  const { state, dispatch, getPlaytimeSeconds } = useGame()
  const panelRef = useRef<HTMLDivElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const textOnlyMode = useTextOnlyMode()

  useEffect(() => {
    if (!open) {
      setConfirmReset(false)
      openerRef.current?.focus()
      openerRef.current = null
      return
    }

    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusableSelector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    const focusFirst = () => panelRef.current?.querySelector<HTMLElement>(focusableSelector)?.focus()
    const focusTimer = window.setTimeout(focusFirst, 0)

    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== "Tab" || !panelRef.current) return

      const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(focusableSelector))
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    window.addEventListener("keydown", handler)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener("keydown", handler)
    }
  }, [open, onClose])

  if (!open) return null

  const explorableZones = gameMap.zones.filter((z) => (z.coords.width ?? 0) > 0)
  const explorableZoneIds = new Set(explorableZones.map((zone) => zone.id))
  const totalZones = explorableZones.length
  const totalItems = gameMap.items.length
  // L'épave intérieure est une scène de la plage, pas un marqueur de carte.
  const visitedCount = state.discoveredZones.filter((zoneId) => explorableZoneIds.has(zoneId)).length
  const itemsCount = state.inventory.length

  const zonePct = Math.round((visitedCount / totalZones) * 100)
  const itemPct = Math.round((itemsCount / totalItems) * 100)

  const seconds = getPlaytimeSeconds()
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  const playtime = mins > 0 ? `${mins} min ${secs}s` : `${secs}s`

  const act = (fn: () => void) => {
    audioService.playClick()
    fn()
  }

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Menu pause"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="relative m-4 max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-lg border-2 border-primary/40 bg-accent p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url(./assets/images/ui/pause_background.webp)" }}
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute inset-0 bg-accent/60" aria-hidden="true" />
        <div className="relative z-10">
        <button
          onClick={() => act(onClose)}
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-md text-primary/60 transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Fermer le menu"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <h2 className="font-serif text-xl font-bold text-primary">Pause</h2>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-primary/40">
          Temps d&apos;exploration · {playtime}
        </p>

        {/* Progression */}
        <section className="mt-4 rounded-md border border-primary/20 bg-black/20 p-4">
          <h3 className="font-serif text-[10px] font-bold uppercase tracking-[0.15em] text-primary/70">
            Progression
          </h3>

          <div className="mt-3 flex flex-col gap-3">
            <ProgressRow
              label="Zones découvertes"
              value={visitedCount}
              total={totalZones}
              pct={zonePct}
            />
            <ProgressRow
              label="Objets collectés"
              value={itemsCount}
              total={totalItems}
              pct={itemPct}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-primary/15 pt-3 font-mono text-[10px] text-primary-readable">
            <span>Emplacement {state.activeSlot} actif</span>
            <span>{state.journalEntries.length} entrées de journal</span>
            <span>{countLinkedClues(state.hypotheses)} preuves reliées</span>
            <span>{state.totalMoves} déplacements</span>
          </div>
        </section>

        {/* Réglages audio */}
        <section className="mt-3 flex items-center justify-between rounded-md border border-primary/20 bg-black/20 p-3">
          <div>
            <h3 className="font-serif text-[10px] font-bold uppercase tracking-[0.15em] text-primary/70">Ambiance</h3>
            <p className="mt-1 text-xs text-primary/55">Musique et effets sonores</p>
          </div>
          <AudioControls variant="pill" />
        </section>

        {/* Confort */}
        <section className="mt-3 flex items-center justify-between gap-3 rounded-md border border-primary/20 bg-black/20 p-3">
          <div className="min-w-0">
            <h3 className="font-serif text-[10px] font-bold uppercase tracking-[0.15em] text-primary/70">Confort</h3>
            <p className="mt-1 text-xs text-primary/55">Masquer les particules et la machine à écrire</p>
          </div>
          <label className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-xs text-primary-readable">
            <input
              type="checkbox"
              checked={textOnlyMode}
              onChange={(event) => setTextOnlyMode(event.target.checked)}
              className="h-5 w-5 accent-primary"
            />
            Texte seul
          </label>
        </section>

        {/* Raccourcis */}
        <section className="mt-3 rounded-md border border-primary/20 bg-black/20 p-4">
          <h3 className="font-serif text-[10px] font-bold uppercase tracking-[0.15em] text-primary/70">
            Raccourcis clavier
          </h3>
          <ul className="mt-2.5 flex flex-col gap-1.5 text-xs text-primary/80">
            <ShortcutRow label="Ouvrir / fermer ce menu" keyLabel="Échap" />
            <ShortcutRow label="Journal de bord" keyLabel="J" />
            <ShortcutRow label="Musique" keyLabel="M" />
          </ul>
        </section>

        {/* Actions */}
        <div className="mt-4 flex flex-col gap-2">
          <button
            onClick={() => act(onClose)}
            className="min-h-11 w-full rounded-md border border-primary/40 bg-primary/10 py-2.5 font-serif text-sm font-bold tracking-wide text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Reprendre l&apos;aventure
          </button>

          <button
            onClick={() =>
              act(() => {
                onClose()
                dispatch({ type: "TOGGLE_JOURNAL" })
              })
            }
            className="min-h-11 w-full rounded-md border border-primary/30 bg-transparent py-2 text-sm text-primary/80 transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Consulter le journal
          </button>

          {state.view !== "map" && (
            <button
              onClick={() =>
                act(() => {
                  onClose()
                  dispatch({ type: "NAVIGATE_TO_MAP" })
                })
              }
              className="min-h-11 w-full rounded-md border border-primary/30 bg-transparent py-2 text-sm text-primary/80 transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Retour à la carte
            </button>
          )}

          {!confirmReset ? (
            <button
              onClick={() => act(() => setConfirmReset(true))}
              className="min-h-11 w-full rounded-md border border-destructive/30 bg-transparent py-2 text-xs text-destructive-foreground/75 transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
            >
              Réinitialiser la partie
            </button>
          ) : (
            <div className="rounded-md border border-destructive/35 bg-destructive/10 p-3" role="alert">
              <p className="text-xs leading-relaxed text-destructive-foreground">La progression de l&apos;emplacement {state.activeSlot} sera définitivement supprimée. L&apos;autre emplacement reste intact.</p>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={() => setConfirmReset(false)} className="min-h-11 flex-1 rounded border border-primary/25 py-1.5 text-xs text-primary">Annuler</button>
                <button type="button" onClick={() => act(() => { setConfirmReset(false); onClose(); dispatch({ type: "RESET_GAME" }) })} className="min-h-11 flex-1 rounded border border-destructive/50 bg-destructive/20 py-1.5 text-xs text-destructive-foreground">Confirmer</button>
              </div>
            </div>
          )}

          <button
            onClick={() => act(() => { onClose(); dispatch({ type: "NAVIGATE_TO_TITLE" }) })}
            className="min-h-11 w-full rounded-md border border-primary/20 bg-transparent py-2 text-xs text-primary/60 transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Écran titre
          </button>
          <p className="pt-1 text-center text-[10px] leading-relaxed text-primary/35">
            Graphismes, voix et narration générés par IA, orchestrés / guidés par Geoffroy alias Hylst.
          </p>
        </div>
        </div>
      </div>
    </div>
  )
}

function ProgressRow({
  label,
  value,
  total,
  pct,
}: {
  label: string
  value: number
  total: number
  pct: number
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <span className="text-xs text-primary/70">{label}</span>
        <span className="font-serif text-sm font-bold text-primary">
          {value}
          <span className="text-xs font-normal text-primary/40">/{total}</span>
        </span>
      </div>
      <div
        className="h-1 w-full overflow-hidden rounded-full bg-primary/15"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={value}
      >
        <div
          className="h-full rounded-full bg-primary/70 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

function ShortcutRow({ label, keyLabel }: { label: string; keyLabel: string }) {
  return (
    <li className="flex items-center justify-between">
      <span>{label}</span>
      <kbd className="rounded border border-primary/30 bg-accent px-2 py-0.5 font-mono text-[10px] text-primary">
        {keyLabel}
      </kbd>
    </li>
  )
}
