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

const ENDING_BADGES: Record<string, { emoji: string; label: string; color: string }> = {
  explorateur_complet: { emoji: "★", label: "Explorateur Accompli", color: "text-primary" },
  tresor_trouve:        { emoji: "◆", label: "Trésor Découvert",    color: "text-primary" },
  depart_sans_tresor:   { emoji: "◈", label: "Premier Pas",         color: "text-accent-foreground/50" },
}

export function EndingScreen() {
  const { state, dispatch, getEnding, getPlaytimeSeconds } = useGame()
  const [showButtons, setShowButtons] = useState(false)
  const [phase, setPhase] = useState(0)

  const ending = state.endingId ? getEnding(state.endingId) : null

  useEffect(() => {
    if (!ending) return
    if (state.endingId !== "depart_sans_tresor") audioService.playVictory()
    // Le thème de la chapelle sert de conclusion calme, puis s'efface en quittant.
    audioService.playMusic("ambiance_chapelle")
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
  const visitedCount = state.discoveredZones.length
  const mapZones = gameMap.zones.filter((z) => z.coords.width && z.coords.width > 0)
  const playtime = getPlaytimeSeconds()
  const minutes = Math.floor(playtime / 60)
  const seconds = playtime % 60
  const playtimeLabel = `${minutes}min ${seconds}s`
  const meaningfulChoiceCount = ["anselmo_confronte", "anselmo_prudent", "choix_protection", "choix_transmission", "choix_revelation", "choix_compassion"].filter((flag) => state.flags.includes(flag)).length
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
            <StatBlock label="Choix décisifs" value={`${meaningfulChoiceCount}/6`} />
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
              <span className="text-xs font-bold text-primary/70">{state.endingHistory.length}/3 fins</span>
            </div>
            <div className="mt-3 flex gap-1.5" aria-label={`${state.endingHistory.length} fin(s) découverte(s) sur 3`}>
              {Object.keys(ENDING_BADGES).map((endingId) => {
                const discovered = state.endingHistory.includes(endingId)
                return <span key={endingId} className={`h-1.5 flex-1 rounded-full ${discovered ? "bg-primary" : "bg-primary/15"}`} aria-hidden="true" />
              })}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-accent-foreground/55">
              {state.endingHistory.length >= 3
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

function formatEndingLabel(endingId: string) {
  return {
    explorateur_complet: "Explorateur accompli",
    tresor_trouve: "Trésor découvert",
    depart_sans_tresor: "Départ sans trésor",
  }[endingId] ?? endingId.replaceAll("_", " ")
}

function getEndingRationale(state: { endingId: string | null; flags: string[] }) {
  if (state.endingId === "explorateur_complet") return "Vous avez réuni les preuves principales et recoupé les traces de l'île, sans prétendre dissiper tous ses silences."
  if (state.endingId === "tresor_trouve") return "Les preuves de la fresque et des initiales ont convergé. Vous avez pu ouvrir le passage parce que votre parcours reliait les indices plutôt que de suivre une seule piste."
  if (state.flags.includes("choix_compassion")) return "Vous avez privilégié la transmission et la retenue. Le jeu reconnaît ce choix comme une résolution, pas comme un échec de progression."
  return "Vous avez choisi de repartir avant que les preuves ne convergent. Cette issue reste une trace de votre parcours et laisse d'autres routes à découvrir."
}

function getPersonalizedEndingText(text: string, state: { endingId: string | null; motivation: string | null; flags: string[] }) {
  const secretText = state.flags.includes("secret_montagne")
    ? " L'inscription sous la mousse vous revient : certains secrets se mesurent à ce que vous choisissez de ne pas prendre."
    : ""
  if (state.endingId === "depart_sans_tresor" && state.flags.includes("choix_compassion")) {
    return `${text}\n\nVous ne partez pas les mains vides : vous avez choisi de ne pas transformer le secret en trophée. Le médaillon reste auprès de la montagne, et cette décision vous accompagnera longtemps.${secretText}`
  }
  if (state.endingId === "depart_sans_tresor" && secretText) return `${text}\n\n${secretText.trim()}`
  if (state.endingId !== "tresor_trouve" && state.endingId !== "explorateur_complet") return text

  const motivation = state.motivation ?? "aventure"
  const motivationText = {
    verite: "Vous n'êtes pas venu pour posséder le secret, mais pour le comprendre. La vérité a désormais un visage, des noms et une responsabilité.",
    heritage: "Vous êtes venu chercher une part de votre famille. Vous repartez avec davantage : une histoire à porter, et la liberté de choisir ce qu'elle deviendra.",
    aventure: "Vous êtes venu pour l'horizon et l'inconnu. L'île vous a offert une aventure, mais aussi une question qui continuera de vous suivre bien après le large.",
  }[motivation] ?? "Vous repartez avec la certitude que cette île ne se résume pas à ce qu'elle cache, mais à ce qu'elle vous demande de préserver."

  const relationText = state.flags.includes("anselmo_confronte")
    ? " La confrontation avec Anselmo vous a appris que la vérité ne se gagne pas sans friction."
    : state.flags.includes("anselmo_prudent")
      ? " La prudence envers Anselmo vous a rappelé que certaines alliances se construisent sans bruit."
      : ""

  const marieText = state.flags.includes("trace_marie")
    ? " La trace bleue de Marie vous rappelle que cette histoire appartient aussi au présent : ce que vous avez compris devra être transmis, pas seulement gardé."
    : ""

  return `${text}\n\n${motivationText}${relationText}${marieText}${secretText}`
}

function StatBlock({ label, value, small = false }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="flex flex-col items-center text-center gap-0.5">
      <p className={`font-serif font-bold text-primary ${small ? "text-xs" : "text-base"}`}>{value}</p>
      <p className="text-[9px] tracking-wider text-primary/40 uppercase">{label}</p>
    </div>
  )
}
