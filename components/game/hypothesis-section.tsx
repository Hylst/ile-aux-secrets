"use client"

// =============================================
// Onglet Hypothèses du journal
// Le joueur relie des indices découverts; le carnet montre
// ce qui soutient, nuance ou contredit chaque lecture.
// =============================================

import { useEffect, useMemo, useState } from "react"
import { useGame } from "@/lib/game-context"
import { narrativeFlags, type NarrativeFlag } from "@/lib/game-data"
import { audioService } from "@/lib/audio-service"
import {
  MAX_LINKED_CLUES,
  evaluateHypothesis,
  getVisibleHypothesisQuestions,
  hypothesisStatusLabels,
  type HypothesisOption,
  type HypothesisQuestion,
} from "@/lib/hypotheses"

const stanceLabels = {
  soutient: "Soutient",
  contredit: "Contredit",
  nuance: "Nuance",
} as const

const stanceClasses = {
  soutient: "border-primary/35 bg-primary/10 text-primary-readable",
  contredit: "border-destructive/35 bg-destructive/10 text-destructive-foreground/80",
  nuance: "border-primary/20 bg-primary/[0.04] text-accent-foreground/80",
} as const

export function HypothesisSection({ discoveredClues }: { discoveredClues: NarrativeFlag[] }) {
  const { state, dispatch } = useGame()
  const discoveredIds = useMemo(() => new Set([...state.flags, ...state.cluesFound]), [state.flags, state.cluesFound])
  const visibleQuestions = useMemo(() => getVisibleHypothesisQuestions(discoveredIds), [discoveredIds])
  const retainedCount = Object.keys(state.hypotheses).length

  return (
    <section className="flex flex-col gap-4" aria-label="Hypothèses d'enquête">
      <div className="rounded-lg border border-primary/20 bg-primary/[0.04] p-4">
        <p className="text-sm leading-relaxed text-accent-foreground/80">
          Le carnet ne tranche pas. Chaque question accepte plusieurs lectures; reliez deux ou trois indices découverts pour voir ce qui les soutient, les nuance ou les contredit.
        </p>
        <p className="mt-2 text-[11px] leading-relaxed text-primary-readable">
          Aucune hypothèse ne peut être retenue sans indice. Elle reste une lecture provisoire, même après la fin.
        </p>
        <p className="mt-2 text-[10px] uppercase tracking-widest text-primary-readable">
          {retainedCount} hypothèse(s) retenue(s) sur {visibleQuestions.length}
        </p>
      </div>

      {visibleQuestions.map((question) => {
        const saved = state.hypotheses[question.id]
        return (
          <HypothesisCard
            key={`${question.id}-${saved?.optionId ?? "vide"}-${saved?.clueIds.join("-") ?? "vide"}`}
            question={question}
            saved={saved}
            discoveredClues={discoveredClues}
            discoveredIds={discoveredIds}
            onCommit={(optionId, clueIds) => {
              audioService.playClue()
              dispatch({ type: "SET_HYPOTHESIS", payload: { questionId: question.id, optionId, clueIds } })
            }}
            onClear={() => {
              audioService.playClick()
              dispatch({ type: "CLEAR_HYPOTHESIS", payload: question.id })
            }}
          />
        )
      })}
    </section>
  )
}

function HypothesisCard({
  question,
  saved,
  discoveredClues,
  discoveredIds,
  onCommit,
  onClear,
}: {
  question: HypothesisQuestion
  saved?: { optionId: string; clueIds: string[] }
  discoveredClues: NarrativeFlag[]
  discoveredIds: ReadonlySet<string>
  onCommit: (optionId: string, clueIds: string[]) => void
  onClear: () => void
}) {
  const [optionId, setOptionId] = useState<string | null>(saved?.optionId ?? null)
  const [clueIds, setClueIds] = useState<string[]>(saved?.clueIds ?? [])

  useEffect(() => {
    setOptionId(saved?.optionId ?? null)
    setClueIds(saved?.clueIds ?? [])
  }, [saved?.optionId, saved?.clueIds])

  const option = question.options.find((candidate) => candidate.id === optionId)
  const evaluation = evaluateHypothesis(option, clueIds, discoveredIds)
  const canCommit = Boolean(option)
    && clueIds.length >= (option?.minimumClues ?? 2)
    && evaluation.supporting.length > 0
  const candidateClues = option
    ? discoveredClues.filter((clue) => option.evidence.some((evidence) => evidence.clueId === clue.id))
    : []

  const toggleClue = (clueId: string) => {
    audioService.playClick()
    setClueIds((current) => {
      if (current.includes(clueId)) return current.filter((id) => id !== clueId)
      if (current.length >= MAX_LINKED_CLUES) return current
      return [...current, clueId]
    })
  }

  return (
    <article className="rounded-lg border border-primary/20 bg-primary/5 p-4">
      <h3 className="font-serif text-sm font-semibold text-primary">{question.question}</h3>
      <p className="mt-1 text-xs leading-relaxed text-accent-foreground/80">{question.intro}</p>

      {saved && (
        <p className="mt-3 rounded-md border border-primary/25 bg-primary/10 px-3 py-2 text-[11px] leading-relaxed text-primary-readable">
          Hypothèse retenue : {question.options.find((candidate) => candidate.id === saved.optionId)?.label ?? saved.optionId}. {saved.clueIds.length} indice(s) relié(s).
        </p>
      )}

      <div className="mt-3 flex flex-col gap-2" role="radiogroup" aria-label={question.question}>
        {question.options.map((candidate) => {
          const supported = candidate.evidence.some((evidence) => evidence.stance === "soutient" && discoveredIds.has(evidence.clueId))
          const selected = optionId === candidate.id
          return (
            <div key={candidate.id} className={`rounded-md border p-3 ${selected ? "border-primary/40 bg-primary/10" : "border-primary/15 bg-accent/30"}`}>
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={!supported}
                onClick={() => {
                  audioService.playClick()
                  setOptionId(candidate.id)
                  setClueIds([])
                }}
                className="flex min-h-11 w-full items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${selected ? "border-primary bg-primary" : "border-primary/40"}`} aria-hidden="true">
                  {selected && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm text-primary-readable">{candidate.label}</span>
                  <span className="mt-0.5 block text-[11px] leading-relaxed text-accent-foreground/80">{candidate.summary}</span>
                  {!supported && (
                    <span className="mt-1 block text-[10px] uppercase tracking-wider text-accent-foreground/70">
                      Aucun indice découvert ne soutient encore cette lecture
                    </span>
                  )}
                </span>
              </button>
              <OptionEvidence option={candidate} discoveredIds={discoveredIds} />
            </div>
          )
        })}
      </div>

      {option && (
        <div className="mt-3 border-t border-primary/15 pt-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-primary-readable">Indices à relier</p>
          <p className="mt-1 text-[11px] leading-relaxed text-accent-foreground/80">Deux ou trois indices découverts. Un indice contradictoire reste visible.</p>
          {candidateClues.length === 0 ? (
            <p className="mt-2 rounded-md border border-primary/15 bg-accent/30 px-3 py-2 text-xs text-accent-foreground/80">
              Aucun indice découvert ne correspond encore à cette lecture. Continuez l'exploration.
            </p>
          ) : (
            <ul className="mt-2 flex flex-col gap-2">
              {candidateClues.map((clue) => {
                const evidence = option.evidence.find((entry) => entry.clueId === clue.id)
                if (!evidence) return null
                const checked = clueIds.includes(clue.id)
                const maxed = !checked && clueIds.length >= MAX_LINKED_CLUES
                return (
                  <li key={clue.id}>
                    <label className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-md border p-2.5 ${checked ? "border-primary/35 bg-primary/10" : "border-primary/10 bg-accent/20"} ${maxed ? "opacity-45" : ""}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={maxed}
                        onChange={() => toggleClue(clue.id)}
                        className="mt-1 h-4 w-4 shrink-0 accent-[color:var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-primary-readable">{clue.label}</span>
                          <span className={`rounded-full border px-1.5 py-0.5 text-[9px] uppercase tracking-wider ${stanceClasses[evidence.stance]}`}>
                            {stanceLabels[evidence.stance]}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-accent-foreground/80">{evidence.note}</span>
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          )}

          <div className="mt-3 rounded-md border border-primary/15 bg-accent/30 px-3 py-2" aria-live="polite">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary-readable">{hypothesisStatusLabels[evaluation.status]}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-accent-foreground/80">{evaluation.verdict}</p>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              disabled={!canCommit}
              onClick={() => onCommit(option.id, clueIds)}
              className="min-h-11 flex-1 rounded-md border border-primary/40 bg-primary/10 px-3 py-2 text-xs font-semibold tracking-wide text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-40"
            >
              Retenir cette hypothèse
            </button>
            {saved && (
              <button
                type="button"
                onClick={onClear}
                className="min-h-11 flex-1 rounded-md border border-primary/20 px-3 py-2 text-xs text-primary-readable transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Délier l'hypothèse
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  )
}

function OptionEvidence({ option, discoveredIds }: { option: HypothesisOption; discoveredIds: ReadonlySet<string> }) {
  const discoveredEvidence = option.evidence.filter((evidence) => discoveredIds.has(evidence.clueId))
  const missing = option.evidence.length - discoveredEvidence.length
  if (discoveredEvidence.length === 0) return null
  return (
    <details className="mt-2 rounded-md border border-primary/10 bg-accent/20 px-3 py-1.5">
      <summary className="flex min-h-11 cursor-pointer items-center text-[10px] uppercase tracking-wider text-primary-readable focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:min-h-0">
        Voir les preuves possibles ({discoveredEvidence.length}{missing > 0 ? `, ${missing} encore à trouver` : ""})
      </summary>
      <ul className="mt-2 flex flex-col gap-2 pb-1">
        {discoveredEvidence.map((evidence) => {
          const clue = narrativeFlags.find((entry) => entry.id === evidence.clueId)
          return (
            <li key={evidence.clueId} className="text-[11px] leading-relaxed text-accent-foreground/80">
              <span className={`mr-1 rounded-full border px-1.5 py-0.5 text-[9px] uppercase tracking-wider ${stanceClasses[evidence.stance]}`}>{stanceLabels[evidence.stance]}</span>
              <span className="font-semibold text-primary-readable">{clue?.label ?? evidence.clueId}</span> : {evidence.note}
            </li>
          )
        })}
      </ul>
    </details>
  )
}


