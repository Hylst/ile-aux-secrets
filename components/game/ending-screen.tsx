"use client"

// =============================================
// Écran de fin : résumé stats, badge, replay
// =============================================

import { useState, useEffect } from "react"
import Image from "next/image"
import { useGame } from "@/lib/game-context"
import { gameMap } from "@/lib/game-data"
import { TypewriterText } from "./typewriter-text"
import { audioService } from "@/lib/audio-service"
import { ENDING_BADGES, formatEndingLabel, getEndingRationale, getPersonalizedEndingText } from "@/lib/ending-copy"

export function EndingScreen() {
  const { state, dispatch, getEnding, getPlaytimeSeconds } = useGame()
  const [showButtons, setShowButtons] = useState(false)
  const [phase, setPhase] = useState(0)

  const ending = state.endingId ? getEnding(state.endingId) : null

  useEffect(() => {
    if (!ending) return
    const endingMusic = state.endingId === "la_passeuse"
      ? "ambiance_epilogue_passeuse"
      : state.endingId === "explorateur_complet"
        ? "ambiance_epilogue_secret"
        : state.endingId === "tresor_trouve"
          ? "ambiance_epilogue_tresor"
          : "ambiance_epilogue_depart"
    audioService.playMusic(endingMusic)
    const t = setTimeout(() => setPhase(1), 400)
    return () => {
      clearTimeout(t)
      audioService.stopMusic()
    }
  }, [ending, state.endingId])

  const handleButtonsShow = () => {
    setShowButtons(true)
    setPhase(2)
  }

  if (!ending) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-accent p-8">
        <h2 className="font-serif text-2xl font-bold text-primary">Fin de l&apos;aventure</h2>
        <p className="mt-4 text-center text-sm text-accent-foreground/70">
          Votre exploration touche à sa fin, mais le mystère demeure...
        </p>
        <button
          onClick={() => { audioService.playClick(); dispatch({ type: "NAVIGATE_TO_MAP" }) }}
          className="mt-8 rounded-lg border border-primary/40 px-8 py-3 font-serif text-sm tracking-wider text-primary transition-all hover:border-primary hover:bg-primary/10"
        >
          Retour à la carte
        </button>
      </div>
    )
  }

  const badge = ENDING_BADGES[state.endingId ?? ""] ?? null
  const mapZones = gameMap.zones.filter((z) => z.coords.width && z.coords.width > 0)
  const visitedCount = state.discoveredZones.filter((zoneId) =>
    mapZones.some((zone) => zone.id === zoneId),
  ).length
  const playtime = getPlaytimeSeconds()
  const minutes = Math.floor(playtime / 60)
  const seconds = playtime % 60
  const playtimeLabel = `${minutes}min ${seconds}s`
  const decisionGroups = [
    ["anselmo_confronte", "anselmo_prudent"],
    ["secret_preserve", "preuve_crique"],
    ["piste_marie", "preuve_marie"],
    ["promesse_respect", "signal_phare", "respect_gardien"],
    ["choix_protection", "choix_revelation"],
    ["choix_compassion"],
    ["verdict_publie", "verdict_protege", "verdict_famille"],
  ]
  const meaningfulChoiceCount = decisionGroups.filter((group) =>
    group.some((flag) => state.flags.includes(flag)),
  ).length
  const endingText = getPersonalizedEndingText(ending.scene.text, state)
  const endingRationale = getEndingRationale(state)

  return (
    <div className="fixed inset-0 flex flex-col bg-accent overflow-hidden">
      {/* Background image */}
      <div
        className={`relative flex-shrink-0 overflow-hidden transition-all duration-1000 ${
          phase >= 1 ? "h-48 sm:h-64" : "h-0"
        }`}
      >
        <Image
          src={ending.scene.background}
          alt={ending.scene.title}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-accent/55 vignette" />

        {/* Title */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center">
          <p className="text-xs tracking-widest text-primary/55 uppercase">
            {ending.scene.subtitle ?? "Fin de l'aventure"}
          </p>
          <h2 className="animate-fade-in font-serif text-2xl font-bold tracking-wide text-primary text-balance sm:text-3xl text-glow">
            {ending.scene.title}
          </h2>
          {badge && (
            <div className={`mt-1 flex items-center gap-1.5 rounded-full border border-primary/30 bg-accent/60 px-3 py-1 animate-fade-in ${badge.color}`}>
              <span className="text-sm" aria-hidden="true">{badge.emoji}</span>
              <span className="text-[10px] tracking-widest uppercase">{badge.label}</span>
            </div>
          )}
        </div>
      </div>

      {/* Text and stats panel */}
      <div className="flex-1 overflow-y-auto game-scroll border-t border-primary/20 bg-accent/97 backdrop-blur-sm">
        <div className="mx-auto w-full max-w-3xl px-5 py-5">
          <TypewriterText
            text={endingText}
            speed={18}
            onComplete={handleButtonsShow}
            className="text-sm leading-relaxed text-accent-foreground/88 whitespace-pre-line"
          />
        </div>

  {showButtons && (
  <div className="mx-auto mb-4 w-[calc(100%-2.5rem)] max-w-3xl rounded-lg border border-primary/15 bg-primary/5 p-4 animate-fade-in">
    <p className="text-[10px] font-bold uppercase tracking-widest text-primary/55">Pourquoi cette fin</p>
    <p className="mt-2 text-xs leading-relaxed text-accent-foreground/65">{endingRationale}</p>
  </div>
  )}

  {showButtons && state.endingHistory.length > 0 && (
  <div className="mx-auto mb-4 w-[calc(100%-2.5rem)] max-w-3xl rounded-lg border border-primary/15 bg-primary/5 p-4 animate-fade-in">
    <p className="text-[10px] font-bold uppercase tracking-widest text-primary/55">Fins découvertes</p>
    <div className="mt-2 flex flex-wrap gap-2">
      {state.endingHistory.map((endingId) => (
        <span key={endingId} className="rounded border border-primary/20 px-2 py-1 text-[10px] uppercase tracking-wider text-primary/65">{formatEndingLabel(endingId)}</span>
      ))}
    </div>
  </div>
  )}

  {/* Stats summary */}
  {showButtons && (
          <div className="mx-auto w-full max-w-3xl px-5 pb-2 animate-fade-in">
            <div className="ornament-divider mb-4">
              <span className="text-[10px] tracking-widest text-primary/30 uppercase">Résumé</span>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 sm:grid-cols-3">
              <StatBlock label="Zones" value={`${visitedCount}/${mapZones.length}`} />
              <StatBlock label="Objets" value={`${state.inventory.length}/${gameMap.items.length}`} />
              <StatBlock label="Durée" value={playtimeLabel} />
              <StatBlock label="Déplacements" value={`${state.totalMoves}`} />
            <StatBlock label="Notes de journal" value={`${state.journalEntries.length}`} />
            <StatBlock label="Choix décisifs" value={`${meaningfulChoiceCount}/${decisionGroups.length}`} />
            <StatBlock
              label="Fin obtenue"
                value={badge?.label ?? "Inconnue"}
                small
              />
            </div>
          </div>
        )}

        {showButtons && (
          <section className="mx-auto mt-4 w-[calc(100%-2.5rem)] max-w-3xl rounded-xl border border-primary/15 bg-primary/[0.04] p-4 animate-fade-in" aria-labelledby="postgame-title">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-primary/40">Post-jeu</p>
                <h3 id="postgame-title" className="mt-1 font-serif text-sm font-semibold text-primary">Les traces de votre traversée</h3>
              </div>
              <span className="text-xs font-bold text-primary/70">{state.endingHistory.length}/{gameMap.endings.length} fins</span>
            </div>
            <div className="mt-3 flex gap-1.5" aria-label={`${state.endingHistory.length} fin(s) découverte(s) sur ${gameMap.endings.length}`}>
              {Object.keys(ENDING_BADGES).map((endingId) => {
                const discovered = state.endingHistory.includes(endingId)
                return <span key={endingId} className={`h-1.5 flex-1 rounded-full ${discovered ? "bg-primary" : "bg-primary/15"}`} aria-hidden="true" />
              })}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-accent-foreground/55">
              {state.endingHistory.length >= gameMap.endings.length
                ? "Toutes les issues de l'île sont désormais inscrites dans votre journal."
                : "Chaque décision ouvre une autre lecture de l'île. Rejouez pour suivre les indices laissés de côté."}
            </p>
          </section>
        )}
      </div>

      {/* Sticky exit: the ending text can be long, the way out stays visible */}
      {showButtons && (
        <div className="shrink-0 border-t border-primary/20 bg-accent/97 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-sm">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-2 sm:flex-row-reverse">
            <button
              onClick={() => { audioService.playClick(); dispatch({ type: "NAVIGATE_TO_MAP" }) }}
              className="min-h-12 w-full rounded-lg border border-primary/40 bg-primary/10 px-6 py-3 font-serif text-sm tracking-wider text-primary transition-all duration-200 hover:border-primary hover:bg-primary/20 hover:shadow-[0_0_16px_rgba(180,140,60,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:flex-1"
            >
              Retour à la carte
            </button>
            <button
              onClick={() => {
                audioService.playSceneTransition()
                dispatch({ type: "RESET_GAME" })
                setTimeout(() => dispatch({ type: "NAVIGATE_TO_INTRO" }), 50)
              }}
              className="min-h-11 w-full rounded-lg border border-primary/20 px-6 py-2 text-xs tracking-widest text-primary/45 transition-all duration-200 hover:border-primary/40 hover:text-primary/70 uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:flex-1"
            >
              Rejouer depuis le début
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function StatBlock({ label, value, small = false }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="flex flex-col items-center text-center gap-0.5">
      <p className={`font-serif font-bold text-primary ${small ? "text-xs" : "text-base"}`}>{value}</p>
      <p className="text-[9px] tracking-wider text-primary/40 uppercase">{label}</p>
    </div>
  )
}
