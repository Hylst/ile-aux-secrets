"use client"

// Énigmes documentaires du procès des cartes : recouper trois dates,
// retrouver l'ordre de trois cachets. Les définitions vivent dans
// lib/puzzles/documentaires.ts pour rester testables sans rendu.

import { useState } from "react"
import { useGame } from "@/lib/game-context"
import { NARRATIVE_EVENT_TYPES } from "@/lib/game-identifiers"
import { audioService } from "@/lib/audio-service"
import { documentPuzzles, documentSequenceResult, type DocumentPuzzleMode } from "@/lib/puzzles/documentaires"

export function DocumentPuzzle({ mode }: { mode: DocumentPuzzleMode }) {
  const { state, dispatch } = useGame()
  const definition = documentPuzzles[mode]
  const solved = state.flags.includes(definition.outcomeFlag)
  const [sequence, setSequence] = useState<string[]>([])
  const [attempts, setAttempts] = useState(0)
  const [message, setMessage] = useState(definition.intro)
  const displayedItems = definition.displayOrder.map((id) => definition.items.find((item) => item.id === id)!)

  if (solved) {
    return (
      <section className="mx-4 mb-3 rounded-lg border border-primary/30 bg-primary/5 p-3" aria-label={`Énigme résolue : ${definition.title}`}>
        <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-primary/60">Pièces recoupées</p>
        <p className="mt-1 text-xs leading-relaxed text-primary/80">{definition.successText}</p>
      </section>
    )
  }

  const choose = (id: string) => {
    const next = [...sequence, id]
    setAttempts((value) => value + 1)
    const result = documentSequenceResult(definition, next)
    if (result === "wrong") {
      audioService.playError()
      setSequence([])
      setMessage(definition.errorText)
      return
    }
    audioService.playClick()
    setSequence(next)
    if (result === "solved") {
      audioService.playUnlock()
      dispatch({
        type: "NARRATIVE_EVENT",
        payload: {
          type: NARRATIVE_EVENT_TYPES.PUZZLE_SOLVED,
          puzzleId: definition.id,
          flags: [definition.outcomeFlag],
          journalText: definition.journalText,
        },
      })
      setMessage(definition.successText)
      return
    }
    setMessage(`${next.length}/${definition.solution.length} pièces placées. Continuez.`)
  }

  return (
    <section className="mx-4 mb-3 rounded-lg border border-primary/25 bg-accent/80 p-3" aria-labelledby={`document-puzzle-${mode}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p id={`document-puzzle-${mode}`} className="text-[10px] font-mono uppercase tracking-[0.18em] text-primary/60">{definition.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-accent-foreground/65">{definition.question}</p>
        </div>
        <span className="rounded border border-primary/20 px-2 py-1 text-[10px] text-primary/45" aria-label={`${attempts} essais`}>{attempts} essai{attempts > 1 ? "s" : ""}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Pièces déjà placées">
        {sequence.map((id, index) => (
          <span key={`${id}-${index}`} className="rounded bg-primary/15 px-2 py-1 text-[10px] text-primary">
            {definition.items.find((item) => item.id === id)?.label}
          </span>
        ))}
      </div>
      <div className="mt-3 grid gap-2">
        {displayedItems.map((item) => (
          <button
            key={item.id}
            type="button"
            data-document={mode}
            data-document-id={item.id}
            onClick={() => choose(item.id)}
            className="rounded-md border border-primary/20 bg-primary/5 px-3 py-2 text-left text-primary/70 transition hover:border-primary/60 hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={`${item.label} : ${item.detail}`}
          >
            <span className="block text-xs font-semibold tracking-wide">{item.label}</span>
            <span className="mt-0.5 block text-[11px] leading-relaxed text-accent-foreground/55">{item.detail}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-primary/60" aria-live="polite">{message}</p>
    </section>
  )
}

export default DocumentPuzzle
