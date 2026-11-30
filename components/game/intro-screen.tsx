"use client"

// =============================================
// Écran d'introduction cinématique
// Slides narratifs plein écran avec effets ink-reveal
// =============================================

import { useState, useEffect } from "react"
import { useGame } from "@/lib/game-context"
import { gameConfig } from "@/lib/game-data"
import { audioService } from "@/lib/audio-service"
import { AudioControls } from "./audio-controls"

export function IntroScreen() {
  const { state, dispatch } = useGame()
  const slides = gameConfig.intro_slides
  const currentIndex = state.introSlideIndex
  const currentSlide = slides[currentIndex]
  const isLast = currentIndex === slides.length - 1

  const [visible, setVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [profileOpen, setProfileOpen] = useState(true)
  const [name, setName] = useState(state.playerName)
  const [motivation, setMotivation] = useState<"verite" | "heritage" | "aventure">(state.motivation || "verite")
  const motivationLabel = motivation === "heritage" ? "l'héritage" : motivation === "aventure" ? "l'aventure" : "la vérité"
  const narrativeText = currentIndex === 0 && !profileOpen
    ? `${currentSlide.text} Cette fois, vous êtes venu chercher ${motivationLabel}.`
    : currentSlide.text

  useEffect(() => {
    setVisible(false)
    setLeaving(false)
    const t = setTimeout(() => setVisible(true), 80)
    return () => clearTimeout(t)
  }, [currentIndex])

  const handleNext = () => {
    audioService.playClick()
    setLeaving(true)
    setTimeout(() => {
      dispatch({ type: "NEXT_INTRO_SLIDE" })
    }, 400)
  }

  const beginAmbient = () => {
    audioService.playMusic("onboarding-voyage")
    audioService.playClick()
  }

  const handleSkip = () => {
    beginAmbient()
    if (name.trim()) dispatch({ type: "SET_PLAYER_PROFILE", payload: { name, motivation } })
    dispatch({ type: "NAVIGATE_TO_MAP" })
  }

  const handleProfileSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim()) return
    beginAmbient()
    dispatch({ type: "SET_PLAYER_PROFILE", payload: { name, motivation } })
    setProfileOpen(false)
  }

  const progress = ((currentIndex + 1) / slides.length) * 100

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden bg-accent">
      {/* Slide-specific artwork keeps the narrative visually continuous. */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-700"
        style={{
          backgroundImage: `url(${currentSlide.image})`,
          opacity: 0.42,
          filter: "saturate(0.8) contrast(1.05)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-accent/55 via-accent/75 to-accent/95" />

      {/* Vignette */}
      <div className="vignette absolute inset-0" />

      {profileOpen && (
        <div className="relative z-30 w-full max-w-md px-6">
          <form onSubmit={handleProfileSubmit} className="animate-fade-in rounded-xl border border-primary/35 bg-accent/90 p-6 text-left shadow-2xl backdrop-blur-md">
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary/55">Avant le départ</p>
            <h1 className="mt-3 font-serif text-2xl font-semibold text-primary">Qui tient le carnet&nbsp;?</h1>
            <p className="mt-2 text-sm leading-relaxed text-accent-foreground/65">Votre nom apparaîtra dans les fragments du journal et influencera la voix de votre aventure.</p>
            <label className="mt-5 block text-xs uppercase tracking-wider text-primary/65" htmlFor="player-name">Votre nom</label>
            <input
              id="player-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={32}
              autoFocus
              placeholder="Ex. Camille"
              className="mt-2 w-full rounded-md border border-primary/25 bg-background/45 px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-foreground/30 focus:border-primary/70 focus:ring-2 focus:ring-primary/20"
            />
            <fieldset className="mt-5">
              <legend className="text-xs uppercase tracking-wider text-primary/65">Pourquoi revenir sur l'île&nbsp;?</legend>
              <div className="mt-2 grid gap-2">
                {([
    ["verite", "La vérité", "Vérifier ce que la carte et les registres permettent d'établir."],
    ["heritage", "L'héritage", "Comprendre ce que votre famille a conservé et transmis."],
    ["aventure", "L'aventure", "Suivre la carte et découvrir ce que l'île donne à voir."],
                ] as const).map(([value, label, description]) => (
                  <label key={value} className={`cursor-pointer rounded-md border p-3 transition-colors ${motivation === value ? "border-primary/65 bg-primary/10" : "border-primary/15 bg-background/15 hover:border-primary/35"}`}>
                    <input type="radio" name="motivation" value={value} checked={motivation === value} onChange={() => setMotivation(value)} className="sr-only" />
                    <span className="block text-sm text-primary">{label}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-accent-foreground/55">{description}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button type="submit" disabled={!name.trim()} className="mt-6 w-full rounded-md border border-primary/55 bg-primary/12 px-4 py-3 font-serif text-sm tracking-widest text-primary uppercase transition-colors hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">Ouvrir le carnet</button>
          </form>
        </div>
      )}

      {!profileOpen && <>
      <div className="absolute right-5 top-4 z-30 flex items-center gap-3">
        <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-primary/45 sm:inline">Écouter le voyage</span>
        <AudioControls variant="pill" />
      </div>

      {/* Slide counter — dots */}
      <div className="absolute top-6 left-0 right-0 flex items-center justify-center gap-2 z-20">
        {slides.map((_, i) => (
          <div
            key={i}
            className={`h-1 rounded-full transition-all duration-500 ${
              i === currentIndex
                ? "w-6 bg-primary"
                : i < currentIndex
                ? "w-2 bg-primary/50"
                : "w-2 bg-primary/20"
            }`}
          />
        ))}
      </div>

      {/* Skip button */}
      <button
        onClick={handleSkip}
        className="absolute left-5 top-5 z-40 text-xs tracking-widest uppercase text-primary/40 hover:text-primary/80 transition-colors duration-200 px-3 py-1"
        aria-label="Passer l'introduction"
      >
        Passer
      </button>

      {/* Slide content */}
      <div
        className={`relative z-10 flex flex-col items-center gap-8 px-6 text-center max-w-2xl transition-all duration-400 ${
          visible && !leaving
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-4"
        }`}
      >
        {/* Ornament */}
        <div className="ornament-divider w-32 text-primary/30">
          <span className="text-primary/30 text-xs tracking-widest">— {currentIndex + 1} —</span>
        </div>

        {/* Main text */}
        <p className="font-sans text-lg leading-relaxed text-accent-foreground/85 md:text-xl text-pretty">
          {narrativeText}
        </p>

        {/* Emphasis line */}
        {currentSlide.emphasis && (
          <p className="font-serif text-base italic text-primary/90 md:text-lg">
            {currentSlide.emphasis}
          </p>
        )}

        {/* CTA */}
        <button
          onClick={handleNext}
          className="mt-6 group flex items-center gap-3 rounded-lg border border-primary/40 bg-primary/10 px-8 py-3 font-serif text-sm tracking-widest text-primary uppercase transition-all duration-300 hover:border-primary/80 hover:bg-primary/20 hover:shadow-[0_0_20px_rgba(180,140,60,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label={isLast ? "Commencer l'aventure" : "Slide suivante"}
        >
          {isLast ? "Commencer l'aventure" : "Continuer"}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* Progress bar at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-primary/10 z-20">
        <div
          className="h-full bg-primary/40 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      </>}
    </div>
  )
}
