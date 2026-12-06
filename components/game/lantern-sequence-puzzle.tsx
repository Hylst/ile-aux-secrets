"use client"

// Énigme des quatre lanternes de la Crique.
// La solution suit le cycle des marées indiqué par les marques de la jetée.

import Image from "next/image"
import { useState } from "react"
import { useGame } from "@/lib/game-context"
import { gameMap } from "@/lib/game-data"
import { audioService } from "@/lib/audio-service"

const LANTERNS = [
  { id: "basse", label: "Marée basse", glyph: "◡" },
  { id: "montante", label: "Marée montante", glyph: "↑" },
  { id: "haute", label: "Marée haute", glyph: "△" },
  { id: "descendante", label: "Marée descendante", glyph: "↓" },
] as const

const SOLUTION = ["basse", "montante", "haute", "descendante"]
// Les boutons ne suivent pas l'ordre de la solution : le joueur doit lire la jetée.
const DISPLAY_ORDER = ["haute", "descendante", "basse", "montante"]
const DISPLAYED_LANTERNS = DISPLAY_ORDER.map((id) => LANTERNS.find((lantern) => lantern.id === id)!)

export function LanternSequencePuzzle() {
  const { state, dispatch } = useGame()
  const solved = state.flags.includes("ordre_lanternes")
  const [sequence, setSequence] = useState<string[]>([])
  const [attempts, setAttempts] = useState(0)
  const [message, setMessage] = useState("Les marques de la jetée suivent le cycle des marées.")

  if (solved) {
    return (
      <section className="mx-4 mb-3 rounded-lg border border-primary/30 bg-primary/5 p-3" aria-label="Énigme des lanternes résolue">
        <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-primary/60">Lanternes allumées</p>
        <p className="mt-1 text-xs leading-relaxed text-primary/80">Les quatre lanternes brûlent dans l'ordre du cycle. La note anonyme et la silhouette sont consignées dans le journal.</p>
      </section>
    )
  }

  const choose = (id: string) => {
    const next = [...sequence, id]
    const expected = SOLUTION[next.length - 1]
    setAttempts((value) => value + 1)

    if (id !== expected) {
      audioService.playError()
      setSequence([])
      setMessage("Une lanterne s'éteint. Reprenez depuis la marque de marée basse.")
      return
    }

    audioService.playClick()
    setSequence(next)
    if (next.length === SOLUTION.length) {
      audioService.playUnlock()
      const zone = gameMap.zones.find((candidate) => candidate.id === "crique_lanternes")
      const hotspot = zone?.scene.hotspots?.find((candidate) => candidate.id === "lanternes_maree")
      const action = hotspot?.on_use
      if (hotspot && action) {
        dispatch({ type: "INTERACT_HOTSPOT", payload: hotspot.id })
        dispatch({
          type: "APPLY_HOTSPOT_ACTION",
          payload: { hotspotId: hotspot.id, action },
        })
        dispatch({ type: "HIDE_NOTIFICATION" })
        if (action.text) dispatch({ type: "SHOW_DIALOG", payload: action.text })
      }
      setMessage("Les quatre lanternes s'allument dans l'ordre. La crique répond.")
    } else {
      setMessage(`${next.length}/${SOLUTION.length} lanternes allumées.`)
    }
  }

  return (
    <section className="mx-4 mb-3 rounded-lg border border-primary/25 bg-accent/80 p-3" aria-labelledby="lantern-puzzle-title">
      <div className="relative mb-3 h-28 overflow-hidden rounded-md border border-primary/20">
        <Image
          src="./assets/images/clues/lanternes_crique.webp"
          alt="Quatre lanternes suspendues au-dessus de la crique, dont une bleue"
          fill
          sizes="(min-width: 640px) 480px, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-accent/70 to-transparent" aria-hidden="true" />
      </div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p id="lantern-puzzle-title" className="text-[10px] font-mono uppercase tracking-[0.18em] text-primary/60">Les quatre lanternes</p>
          <p className="mt-1 text-xs leading-relaxed text-accent-foreground/65">Les marques de la jetée donnent le cycle : basse, montante, haute, descendante.</p>
        </div>
        <span className="rounded border border-primary/20 px-2 py-1 text-[10px] text-primary/45" aria-label={`${attempts} essais`}>{attempts} essai{attempts > 1 ? "s" : ""}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Lanternes allumées">
        {sequence.map((id, index) => <span key={`${id}-${index}`} className="rounded bg-primary/15 px-2 py-1 text-[10px] text-primary">{LANTERNS.find((lantern) => lantern.id === id)?.glyph}</span>)}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {DISPLAYED_LANTERNS.map((lantern) => (
          <button
            key={lantern.id}
            type="button"
            data-lantern={lantern.id}
            onClick={() => choose(lantern.id)}
            className="flex min-h-12 flex-col items-center justify-center rounded-md border border-primary/20 bg-primary/5 px-1 text-primary/70 transition hover:border-primary/60 hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={`Lanterne ${lantern.label}`}
          >
            <span className="text-xl leading-none" aria-hidden="true">{lantern.glyph}</span>
            <span className="mt-1 text-center text-[9px] uppercase tracking-wider">{lantern.label}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-primary/60" aria-live="polite">{message}</p>
    </section>
  )
}

export default LanternSequencePuzzle
