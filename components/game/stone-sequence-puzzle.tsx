"use client"

import { useState } from "react"
import { useGame } from "@/lib/game-context"
import { audioService } from "@/lib/audio-service"

const SYMBOLS = [
  { id: "spirale", label: "Spirale", glyph: "◌" },
  { id: "lune", label: "Lune", glyph: "☾" },
  { id: "oeil", label: "Œil", glyph: "◉" },
  { id: "soleil", label: "Soleil", glyph: "✦" },
] as const

const SOLUTION = ["spirale", "lune", "oeil", "soleil"]
// Les boutons sont volontairement mélangés : la fresque donne l'ordre, pas la grille.
const DISPLAY_ORDER = ["lune", "soleil", "spirale", "oeil"]
const DISPLAYED_SYMBOLS = DISPLAY_ORDER.map((id) => SYMBOLS.find((symbol) => symbol.id === id)!)

export function StoneSequencePuzzle() {
  const { state, dispatch } = useGame()
  const solved = state.flags.includes("sequence_pierres")
  const [sequence, setSequence] = useState<string[]>([])
  const [message, setMessage] = useState("La fresque indique un chemin en quatre signes.")
  const [attempts, setAttempts] = useState(0)

  if (solved) {
    return (
      <section className="mx-4 mb-3 rounded-lg border border-primary/30 bg-primary/5 p-3" aria-label="Puzzle résolu">
        <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-primary/60">Passage déchiffré</p>
        <p className="mt-1 text-xs leading-relaxed text-primary/80">Les pierres gardent la séquence en mémoire. Le chemin vers la montagne est inscrit dans votre journal.</p>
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
      setMessage("La pierre s'assombrit. Reprenez depuis le premier signe : la fresque ne punit pas, elle enseigne.")
      return
    }

    audioService.playClick()
    setSequence(next)
    if (next.length === SOLUTION.length) {
      audioService.playUnlock()
      dispatch({ type: "SET_FLAG", payload: "sequence_pierres" })
      dispatch({ type: "SHOW_NOTIFICATION", payload: "Le passage des quatre signes est déchiffré." })
      dispatch({
        type: "ADD_JOURNAL_ENTRY",
        payload: {
          id: `puzzle_sequence_pierres_${Date.now()}`,
          zoneId: "grotte",
          clueId: "sequence_pierres",
          text: "J'ai suivi la séquence de la fresque : spirale, lune, œil, soleil. Les pierres ont répondu. L'île ne cherche pas un conquérant, mais quelqu'un capable de comprendre son langage.",
          timestamp: Date.now(),
          category: "indice",
          status: "revele",
          source: "indice",
        },
      })
      setMessage("Les quatre pierres s'illuminent. Un grondement répond sous la montagne.")
    } else {
      setMessage(`${next.length}/${SOLUTION.length} signes reconnus. La roche attend la suite.`)
    }
  }

  return (
    <section className="mx-4 mb-3 rounded-lg border border-primary/25 bg-accent/80 p-3" aria-labelledby="stone-puzzle-title">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p id="stone-puzzle-title" className="text-[10px] font-mono uppercase tracking-[0.18em] text-primary/60">Puzzle de la fresque</p>
          <p className="mt-1 text-xs leading-relaxed text-accent-foreground/65">La fresque donne l'ordre : spirale, lune, œil, soleil. Touchez les pierres dans cette séquence.</p>
        </div>
        <span className="rounded border border-primary/20 px-2 py-1 text-[10px] text-primary/45" aria-label={`${attempts} essais`}>{attempts} essai{attempts > 1 ? "s" : ""}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Séquence actuelle">
        {sequence.map((id, index) => <span key={`${id}-${index}`} className="rounded bg-primary/15 px-2 py-1 text-[10px] text-primary">{SYMBOLS.find((symbol) => symbol.id === id)?.glyph}</span>)}
      </div>
      <div className="mt-3 grid grid-cols-4 gap-1.5">
        {DISPLAYED_SYMBOLS.map((symbol) => (
          <button key={symbol.id} type="button" data-stone={symbol.id} onClick={() => choose(symbol.id)} className="flex min-h-12 flex-col items-center justify-center rounded-md border border-primary/20 bg-primary/5 text-primary/70 transition hover:border-primary/60 hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label={`Pierre ${symbol.label}`}>
            <span className="text-xl leading-none" aria-hidden="true">{symbol.glyph}</span>
            <span className="mt-1 text-[9px] uppercase tracking-wider">{symbol.label}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-primary/60" aria-live="polite">{message}</p>
    </section>
  )
}

export default StoneSequencePuzzle
