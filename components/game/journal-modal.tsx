"use client"

// =============================================
// Journal de bord modal
// Carnet consultable : lieux visités + objets collectés
// =============================================

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react"
import { useGame } from "@/lib/game-context"
import { chapterObjectives, gameMap, journalCharacters, narrativeFlags, type NarrativeFlag } from "@/lib/game-data"
import { postGameObjectives } from "@/lib/acts"
import { isObjectiveSignalMet } from "@/lib/objectives"
import { audioService } from "@/lib/audio-service"
import { filterJournalClues, type ClueFilter } from "@/lib/journal-search"
import { getVisibleHypothesisQuestions, linkedClueIds } from "@/lib/hypotheses"
import { findVoiceClip } from "@/lib/voice-catalog"
import { HypothesisSection } from "./hypothesis-section"
import { FinalPagePanel } from "./final-page"
import { VoicePlayer } from "./voice-player"
import Image from "next/image"

type Tab = "lieux" | "objets" | "personnages" | "indices" | "voix" | "hypotheses" | "evenements" | "fins" | "objectifs" | "finale"

const TAB_ORDER: Tab[] = ["lieux", "objets", "personnages", "indices", "voix", "hypotheses", "evenements", "fins", "objectifs"]

export function JournalModal() {
  const { state, dispatch, getItem } = useGame()
  const [tab, setTab] = useState<Tab>("lieux")
  const [selectedClueId, setSelectedClueId] = useState<string | null>(null)
  const [clueQuery, setClueQuery] = useState("")
  const [clueFilter, setClueFilter] = useState<ClueFilter>("tous")
  const [visible, setVisible] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (state.showJournal) {
      openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      const t = setTimeout(() => setVisible(true), 20)
      return () => clearTimeout(t)
    }
    setVisible(false)
    openerRef.current?.focus()
    openerRef.current = null
  }, [state.showJournal])

  const handleClose = () => {
    audioService.playClick()
    setVisible(false)
    setTimeout(() => dispatch({ type: "CLOSE_JOURNAL" }), 300)
  }

  // Keyboard close and focus trap keep keyboard users inside the modal.
  useEffect(() => {
    if (!state.showJournal) return

    const focusableSelector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    const focusFirst = () => panelRef.current?.querySelector<HTMLElement>(focusableSelector)?.focus()
    const focusTimer = window.setTimeout(focusFirst, 0)

    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose()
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
  }, [state.showJournal])

  useEffect(() => {
    if (tab !== "indices" || !selectedClueId) return
    const clueElement = document.getElementById(`journal-clue-${selectedClueId}`)
    if (!clueElement) return
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    clueElement.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" })
  }, [tab, selectedClueId])

  if (!state.showJournal) return null

  // La page finale n'apparaît qu'une fois la dernière marée décidée.
  const visibleTabs: Tab[] = state.flags.includes("derniere_maree_choisie") ? [...TAB_ORDER, "finale"] : TAB_ORDER

  const handleSelectClue = (clueId: string) => {
    audioService.playClick()
    setSelectedClueId(clueId)
    setTab("indices")
  }

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, current: Tab) => {
    const index = visibleTabs.indexOf(current)
    let nextIndex: number | null = null
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % visibleTabs.length
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + visibleTabs.length) % visibleTabs.length
    if (event.key === "Home") nextIndex = 0
    if (event.key === "End") nextIndex = visibleTabs.length - 1
    if (nextIndex === null) return
    event.preventDefault()
    audioService.playClick()
    const nextTab = visibleTabs[nextIndex]
    setTab(nextTab)
    requestAnimationFrame(() => document.getElementById(`journal-tab-${nextTab}`)?.focus())
  }
  const zoneEntries = state.journalEntries.filter((e) => e.category === "lieu" || (!e.category && e.zoneId))
  const itemEntries = state.journalEntries.filter((e) => e.category === "objet" || (!e.category && e.itemId))
  const eventEntries = state.journalEntries.filter((e) => e.category === "evenement")
  const endingEntries = state.journalEntries.filter((e) => e.category === "fin")
  const knownClueIds = [...new Set([...state.flags, ...state.cluesFound])]
  const discoveredClues = narrativeFlags.filter((flag) => knownClueIds.includes(flag.id))
  const discoveredVoices = discoveredClues.flatMap((clue) => {
    const clip = findVoiceClip(clue.voiceId)
    return clip ? [clip] : []
  })
  const revealedCharacters = journalCharacters.filter((character) => character.clueIds.some((id) => knownClueIds.includes(id)))
  const clueNotes = state.journalEntries.filter((entry) => entry.category === "indice")
  const visibleClueNotes = clueNotes.filter((entry) => !entry.clueId || !discoveredClues.some((clue) => clue.id === entry.clueId))
  const linkedIds = new Set(linkedClueIds(state.hypotheses))
  const filteredClues = filterJournalClues(discoveredClues, { query: clueQuery, filter: clueFilter, linkedIds })
  const linkedDiscoveredCount = discoveredClues.filter((clue) => linkedIds.has(clue.id)).length
  const retainedHypotheses = Object.keys(state.hypotheses).length
  const visibleHypothesisCount = getVisibleHypothesisQuestions(new Set(knownClueIds)).length
  const mapZoneCount = gameMap.zones.filter((zone) => zone.coords.width && zone.coords.width > 0).length
  const discoveredMapZoneCount = state.discoveredZones.filter((zoneId) =>
    gameMap.zones.some((zone) => zone.id === zoneId && zone.coords.width && zone.coords.width > 0),
  ).length
  const optionalObjectives = [
    { id: "sequence_pierres", label: "Déchiffrer la fresque de la Grotte", done: state.flags.includes("sequence_pierres") },
    { id: "ordre_lanternes", label: "Allumer les quatre lanternes de la Crique", done: state.flags.includes("ordre_lanternes") },
    { id: "registre_veilleurs", label: "Lire le registre des archives", done: state.flags.includes("registre_veilleurs") },
    { id: "acte_naissance_emile", label: "Retrouver la trace d'Émile", done: state.flags.includes("acte_naissance_emile") || state.cluesFound.includes("acte_naissance_emile") },
  ]
  const optionalDone = optionalObjectives.filter((objective) => objective.done).length
  const bothPuzzlesDone = ["sequence_pierres", "ordre_lanternes"].every((flag) => state.flags.includes(flag))

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-50 flex items-end justify-center sm:items-center transition-all duration-300 ${
        visible ? "bg-accent/70 backdrop-blur-sm" : "bg-transparent"
      }`}
      onClick={(e) => { if (e.target === overlayRef.current) handleClose() }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="journal-title"
    >
      <div
        ref={panelRef}
        className={`relative w-full max-w-lg max-h-[85vh] min-h-0 flex flex-col rounded-t-2xl sm:rounded-2xl border border-primary/25 bg-accent shadow-2xl transition-all duration-300 ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-primary/20 px-5 py-4">
          <div className="flex items-center gap-3">
            {/* Quill icon */}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-primary" aria-hidden="true">
              <path d="M20 4C20 4 14 6 12 12C10 18 12 20 12 20" />
              <path d="M4 20L12 12" />
              <path d="M20 4C20 4 18 10 14 14" />
            </svg>
            <div className="min-w-0">
              <h2 id="journal-title" className="font-serif text-base font-semibold tracking-wide text-primary">
                Journal de bord
              </h2>
              {state.playerName && (
                <p className="mt-0.5 truncate text-[10px] tracking-widest text-primary-readable uppercase">
                  Carnet de {state.playerName}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={handleClose}
            className="flex h-11 w-11 items-center justify-center rounded-full text-accent-foreground/40 transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Fermer le journal"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex shrink-0 flex-wrap gap-x-4 border-b border-primary/15 px-5" role="tablist" aria-label="Sections du journal">
          {visibleTabs.map((t) => (
            <button
              key={t}
              onClick={() => { audioService.playClick(); setTab(t) }}
              onKeyDown={(event) => handleTabKeyDown(event, t)}
              id={`journal-tab-${t}`}
              role="tab"
              aria-selected={tab === t}
              aria-controls="journal-tabpanel"
              tabIndex={tab === t ? 0 : -1}
              className={`min-h-11 shrink-0 text-xs tracking-widest uppercase transition-all duration-200 focus-visible:outline-none ${
                tab === t
                  ? "border-b-2 border-primary text-primary font-medium"
                  : "text-accent-foreground/75 hover:text-accent-foreground/90"
              }`}
            >
              {t === "lieux"
                ? `Lieux (${zoneEntries.length})`
                : t === "objets"
                  ? `Objets (${itemEntries.length})`
                    : t === "personnages"
                      ? `Personnages (${revealedCharacters.length})`
                      : t === "indices"
                      ? `Indices (${discoveredClues.length + visibleClueNotes.length})`
                    : t === "voix"
                      ? `Voix (${discoveredVoices.length})`
                    : t === "hypotheses"
                      ? `Hypothèses (${retainedHypotheses}/${visibleHypothesisCount})`
                    : t === "evenements"
                      ? `Événements (${eventEntries.length})`
                      : t === "fins"
                        ? `Fins (${endingEntries.length})`
                        : t === "objectifs"
                          ? "Objectifs"
                          : "Page finale"}
            </button>
          ))}
        </div>

        {/* Content */}
        <div
          id="journal-tabpanel"
          role="tabpanel"
          aria-labelledby={`journal-tab-${tab}`}
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto game-scroll px-5 py-4"
        >
          {tab === "lieux" && (
            <>
              {zoneEntries.length === 0 ? (
                <EmptyState message="Aucun lieu visité pour l'instant. Explorez l'île pour remplir ce carnet." />
              ) : (
                <div className="flex flex-col gap-5">
                  {zoneEntries.map((entry) => {
                    const zone = gameMap.zones.find((z) => z.id === entry.zoneId)
                    return (
                      <JournalZoneEntry
                        key={entry.id}
                        zoneName={zone?.name ?? entry.zoneId ?? "Zone inconnue"}
                        text={entry.text}
                        timestamp={entry.timestamp}
                        relatedClues={getRelatedClues(zone?.relatedClueIds, knownClueIds)}
                        onSelectClue={handleSelectClue}
                      />
                    )
                  })}
                </div>
              )}
            </>
          )}

          {tab === "objets" && (
            <>
              {itemEntries.length === 0 ? (
                <EmptyState message="Aucun objet collecté pour l'instant. Fouillez chaque recoin de l'île." />
              ) : (
                <div className="flex flex-col gap-5">
                  {itemEntries.map((entry) => {
                    const item = getItem(entry.itemId ?? "")
                    return (
                      <JournalItemEntry
                        key={entry.id}
                        itemName={item?.name ?? entry.itemId ?? "Objet inconnu"}
                        itemIcon={item?.icon}
                        itemLore={item?.lore}
                        text={entry.text}
                        timestamp={entry.timestamp}
                        relatedClues={getRelatedClues(item?.relatedClueIds, knownClueIds)}
                        onSelectClue={handleSelectClue}
                      />
                    )
                  })}
                </div>
              )}
            </>
          )}

          {tab === "personnages" && (
            revealedCharacters.length === 0 ? (
              <EmptyState message="Les noms apparaîtront ici lorsque vos découvertes fourniront une première trace." />
            ) : (
              <div className="flex flex-col gap-4">
                {revealedCharacters.map((character) => {
                  const copy = getCharacterCopy(character, state.flags)
                  return (
                  <article key={character.id} className="rounded-lg border border-primary/15 bg-primary/5 p-4">
                    <div className="flex items-start gap-4">
                      {character.portrait ? (
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-primary/25 sm:h-20 sm:w-20">
                          <Image src={character.portrait} alt="" fill sizes="80px" className="object-cover" />
                        </div>
                      ) : (
                        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 font-serif text-lg text-primary/60 sm:h-20 sm:w-20" aria-hidden="true">
                          {character.name.slice(0, 1)}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif text-sm font-semibold text-primary">{character.name}</h3>
                        <dl className="mt-2 grid gap-3 text-xs leading-relaxed">
                          <div>
                            <dt className="font-semibold text-primary-readable">Ce que les traces permettent de dire</dt>
                            <dd className="mt-1 text-accent-foreground/80">{copy.known}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-primary-readable">Ce qui reste incertain</dt>
                            <dd className="mt-1 text-accent-foreground/80">{copy.unknowns}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                    <div className="mt-3">
                      <RelatedClueLinks clues={getRelatedClues(character.clueIds, knownClueIds)} onSelectClue={handleSelectClue} />
                    </div>
                  </article>
                  )
                })}
              </div>
            )
          )}

          {tab === "indices" && (
            <>
              <div className="mb-4 flex flex-col gap-2">
                <label htmlFor="journal-clue-search" className="text-[10px] font-bold uppercase tracking-widest text-primary-readable">
                  Rechercher dans les indices
                </label>
                <input
                  id="journal-clue-search"
                  type="search"
                  value={clueQuery}
                  onChange={(event) => setClueQuery(event.target.value)}
                  placeholder="Nom, lieu ou mot-clé"
                  className="min-h-11 w-full rounded-md border border-primary/20 bg-accent/40 px-3 py-2 text-sm text-accent-foreground/80 placeholder:text-accent-foreground/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
                <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer les indices">
                  {([
                    ["tous", `Tous (${discoveredClues.length})`],
                    ["a_relire", `À relire (${discoveredClues.length - linkedDiscoveredCount})`],
                    ["relies", `Reliés (${linkedDiscoveredCount})`],
                  ] as Array<[ClueFilter, string]>).map(([filter, label]) => (
                    <button
                      key={filter}
                      type="button"
                      aria-pressed={clueFilter === filter}
                      onClick={() => { audioService.playClick(); setClueFilter(filter) }}
                      className={`min-h-11 rounded-full border px-3 py-1 text-[10px] uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        clueFilter === filter
                          ? "border-primary/45 bg-primary/10 text-primary-readable"
                          : "border-primary/15 text-accent-foreground/75 hover:border-primary/30 hover:text-primary-readable"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              {discoveredClues.length === 0 && visibleClueNotes.length === 0 ? (
                <EmptyState message="Les indices apparaîtront ici lorsque l'île vous livrera ses premiers secrets." />
              ) : filteredClues.length === 0 ? (
                <EmptyState message={clueQuery.trim()
                  ? "Aucun indice ne correspond à cette recherche. Essayez un nom, un lieu ou un mot plus court."
                  : "Aucun indice dans ce filtre pour l'instant. Reliez des indices dans l'onglet Hypothèses ou poursuivez l'exploration."} />
              ) : (
                <div className="flex flex-col gap-4">
                  {filteredClues.map((clue) => (
                    <article
                      key={clue.id}
                      id={`journal-clue-${clue.id}`}
                      aria-current={selectedClueId === clue.id ? "true" : undefined}
                      className={`rounded-lg border p-4 ${selectedClueId === clue.id ? "border-primary/45 bg-primary/10" : "border-primary/15 bg-primary/5"}`}
                    >
                      <h3 className="font-serif text-sm font-semibold text-primary">{clue.label}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-accent-foreground/80">{clue.description}</p>
                      {clue.image && (
                        <div className="relative mt-3 aspect-[16/10] overflow-hidden rounded-lg border border-primary/15 bg-accent/40">
                          <Image
                            src={clue.image}
                            alt={clue.imageAlt ?? clue.label}
                            fill
                            sizes="(min-width: 640px) 480px, 100vw"
                            className="object-cover"
                          />
                        </div>
                      )}
                      <ClueVoice clue={clue} active={tab === "indices" && visible} />
                      <dl className="mt-3 grid gap-2 text-xs leading-relaxed">
                        <div><dt className="font-semibold text-primary-readable">Observation</dt><dd className="text-accent-foreground/80">{clue.observation}</dd></div>
                        <div><dt className="font-semibold text-primary-readable">Interprétation</dt><dd className="text-accent-foreground/80">{clue.interpretation}</dd></div>
                        <div><dt className="font-semibold text-primary-readable">Conclusion provisoire</dt><dd className="text-accent-foreground/80">{clue.conclusion}</dd></div>
                        <div><dt className="font-semibold text-primary-readable">Piste suivante</dt><dd className="text-accent-foreground/80">{clue.nextStep}</dd></div>
                      </dl>
                      {linkedIds.has(clue.id) && (
                        <p className="mt-3 text-[10px] uppercase tracking-wider text-primary-readable">Relié à une hypothèse du carnet</p>
                      )}
                    </article>
                  ))}
                  {clueFilter === "tous" && !clueQuery.trim() && visibleClueNotes.length > 0 && (
                    <section className="flex flex-col gap-3" aria-label="Notes d'indice">
                      <h3 className="text-[10px] font-bold uppercase tracking-widest text-primary-readable">Notes d'indice</h3>
                      {visibleClueNotes.map((note) => (
                        <article key={note.id} className="rounded-lg border border-primary/15 bg-primary/5 p-4">
                          <p className="text-sm leading-relaxed text-accent-foreground/80">{note.text}</p>
                          <p className="mt-2 text-[10px] uppercase tracking-wider text-primary-readable">Source : {note.source ?? "observation"}</p>
                        </article>
                      ))}
                    </section>
                  )}
                </div>
              )}
            </>
          )}

          {tab === "voix" && (
            discoveredVoices.length === 0 ? (
              <EmptyState message="Les voix apparaîtront ici lorsque l'île vous aura confié un message, un écho ou une réponse." />
            ) : (
              <section aria-labelledby="carnet-sonore-title" className="flex flex-col gap-4">
                <div>
                  <div className="relative hidden aspect-[3/1] overflow-hidden rounded-lg border border-primary/15 bg-accent/40 sm:block">
                    <Image
                      src="./assets/images/ui/onde-sonore.webp"
                      alt=""
                      fill
                      sizes="(min-width: 640px) 480px, 100vw"
                      className="object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-accent/45 via-transparent to-transparent" />
                  </div>
                  <h3 id="carnet-sonore-title" className="mt-3 font-serif text-base font-semibold text-primary">Carnet sonore</h3>
                  <p className="mt-0.5 text-[11px] text-accent-foreground/80">Les prises restent locales, avec leur transcription.</p>
                </div>

                <p className="rounded-md border border-primary/15 bg-primary/[0.04] px-3 py-2 text-[11px] leading-relaxed text-accent-foreground/80">
                  Voix attribuée, identité non confirmée. Chaque prise est une reconstitution locale ; le texte et les circonstances l&apos;attribuent, sans prouver qui parle. Aucune lecture ne démarre sans un geste.
                </p>

                <div className="flex flex-col gap-3">
                  {discoveredVoices.map((clip) => (
                    <VoicePlayer key={clip.id} clip={clip} active={tab === "voix" && visible} variant="notebook" />
                  ))}
                </div>
              </section>
            )
          )}

          {tab === "hypotheses" && <HypothesisSection discoveredClues={discoveredClues} />}

          {(tab === "evenements" || tab === "fins") && (
            (tab === "evenements" ? eventEntries : endingEntries).length === 0 ? (
              <EmptyState message={tab === "evenements" ? "Aucun événement important n'est encore consigné." : "Aucune fin découverte pour l'instant."} />
            ) : (
              <div className="flex flex-col gap-4" aria-live="polite">
                {(tab === "evenements" ? eventEntries : endingEntries).map((entry) => (
                  <article key={entry.id} className="rounded-lg border border-primary/15 bg-primary/5 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-primary-readable">{entry.status === "resolu" ? "Résolu" : "Révélé"}</p>
                      <time className="text-xs text-accent-foreground/65" dateTime={new Date(entry.timestamp).toISOString()}>{new Date(entry.timestamp).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</time>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-accent-foreground/80">{entry.text}</p>
                    {entry.source && <p className="mt-2 text-[10px] uppercase tracking-wider text-primary-readable">Source : {entry.source}</p>}
                  </article>
                ))}
              </div>
            )
          )}

          {tab === "objectifs" && (() => {
            const objective = chapterObjectives[state.chapterId]
            const done = objective.steps.map((_, index) => isObjectiveSignalMet(objective.signals[index], state))
            return (
              <section aria-live="polite" className="flex flex-col gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-primary-readable">Chapitre actuel</p>
                  <h3 className="mt-1 font-serif text-lg font-semibold text-primary">{objective.title}</h3>
                </div>
                <ol className="flex flex-col gap-3">
                  {objective.steps.map((step, index) => (
                    <li key={step} className={`flex items-center gap-3 rounded-lg border p-3 ${done[index] ? "border-primary/25 bg-primary/10" : "border-primary/10 bg-primary/[0.03]"}`}>
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${done[index] ? "bg-primary text-primary-foreground" : "border border-primary/25 text-primary-readable"}`} aria-hidden="true">{done[index] ? "✓" : index + 1}</span>
                      <span className={`text-sm ${done[index] ? "text-primary-readable" : "text-accent-foreground/80"}`}>{step}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-1 border-t border-primary/15 pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-primary-readable">Pistes facultatives</p>
                      <p className="mt-1 text-xs text-accent-foreground/80">Les curiosités qui ne sont pas nécessaires pour atteindre le sommet.</p>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-primary-readable">{optionalDone}/{optionalObjectives.length}</span>
                  </div>
                  <ul className="mt-3 flex flex-col gap-2">
                    {optionalObjectives.map((optional) => (
                      <li key={optional.id} className={`flex items-center gap-3 rounded-lg border p-2.5 ${optional.done ? "border-primary/25 bg-primary/10" : "border-primary/10 bg-primary/[0.03]"}`}>
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${optional.done ? "bg-primary text-primary-foreground" : "border border-primary/25 text-primary-readable"}`} aria-hidden="true">{optional.done ? "✓" : "·"}</span>
                        <span className={`text-xs ${optional.done ? "text-primary-readable" : "text-accent-foreground/80"}`}>{optional.label}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 rounded-md border border-primary/15 bg-primary/[0.04] px-3 py-2 text-[11px] leading-relaxed text-accent-foreground/80">
                    {bothPuzzlesDone
                      ? "Les deux énigmes se répondent : l'issue de l'Explorateur accompli vous attend au sommet."
                      : "Les deux énigmes de la Grotte et de la Crique ouvrent une issue réservée aux explorateurs accomplis."}
                  </p>
                </div>

                {state.gameCompleted && (
                  <div className="mt-2 border-t border-primary/15 pt-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-primary-readable">Après la première traversée</p>
                    <p className="mt-1 text-xs leading-relaxed text-accent-foreground/80">
                      Ces pistes restent ouvertes après la fin. Elles ne changent pas votre historique de fins.
                    </p>
                    <div className="mt-3 flex flex-col gap-4">
                      {postGameObjectives.map((objective) => {
                        const done = objective.steps.map((_, index) => isObjectiveSignalMet(objective.signals[index], state))
                        return (
                          <div key={objective.id}>
                            <h4 className="font-serif text-sm font-semibold text-primary">{objective.title}</h4>
                            <ol className="mt-2 flex flex-col gap-2">
                              {objective.steps.map((step, index) => (
                                <li key={step} data-objective-done={done[index] ? "true" : "false"} className={`flex items-center gap-3 rounded-lg border p-2.5 ${done[index] ? "border-primary/25 bg-primary/10" : "border-primary/10 bg-primary/[0.03]"}`}>
                                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${done[index] ? "bg-primary text-primary-foreground" : "border border-primary/25 text-primary-readable"}`} aria-hidden="true">{done[index] ? "✓" : "·"}</span>
                                  <span className={`text-xs ${done[index] ? "text-primary-readable" : "text-accent-foreground/80"}`}>{step}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </section>
            )
          })()}

          {tab === "finale" && <FinalPagePanel />}
        </div>

        {/* Footer stats */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-primary/15 px-5 py-3 text-[10px] text-accent-foreground/70 sm:text-xs">
          <span>{discoveredMapZoneCount} / {mapZoneCount} zones</span>
          <span>{state.inventory.length} / {gameMap.items.length} objets</span>
          <span>{linkedIds.size} indices reliés</span>
          <span>{state.totalMoves} déplacements</span>
        </div>
      </div>
    </div>
  )
}

function JournalZoneEntry({ zoneName, text, timestamp, relatedClues, onSelectClue }: {
  zoneName: string
  text: string
  timestamp: number
  relatedClues: NarrativeFlag[]
  onSelectClue: (clueId: string) => void
}) {
  const date = new Date(timestamp)
  const label = `${date.getHours().toString().padStart(2, "0")}h${date.getMinutes().toString().padStart(2, "0")}`
  return (
    <article className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-sm font-semibold text-primary">{zoneName}</h3>
        <time className="text-xs text-accent-foreground/65" dateTime={date.toISOString()}>{label}</time>
      </div>
      <p className="text-sm leading-relaxed text-accent-foreground/80 text-pretty">{text}</p>
      <RelatedClueLinks clues={relatedClues} onSelectClue={onSelectClue} />
      <div className="mt-1 h-px bg-primary/10" />
    </article>
  )
}

function JournalItemEntry({ itemName, itemIcon, itemLore, text, timestamp, relatedClues, onSelectClue }: {
  itemName: string
  itemIcon?: string
  itemLore?: string
  text: string
  timestamp: number
  relatedClues: NarrativeFlag[]
  onSelectClue: (clueId: string) => void
}) {
  const date = new Date(timestamp)
  const label = `${date.getHours().toString().padStart(2, "0")}h${date.getMinutes().toString().padStart(2, "0")}`
  return (
    <article className="flex gap-3">
      {itemIcon && (
        <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-md border border-primary/20">
          <Image src={itemIcon} alt={itemName} fill className="object-cover" />
        </div>
      )}
      <div className="flex flex-col gap-1 flex-1">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-sm font-semibold text-primary">{itemName}</h3>
          <time className="text-xs text-accent-foreground/65" dateTime={date.toISOString()}>{label}</time>
        </div>
        <p className="text-sm leading-relaxed text-accent-foreground/80 text-pretty italic">{text}</p>
        {itemLore && itemLore.trim() !== text.trim() && (
          <details className="mt-1 rounded-md border border-primary/15 bg-primary/[0.03] px-3 py-2 text-xs">
            <summary className="flex min-h-11 cursor-pointer items-center text-primary-readable focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:min-h-0">Contexte et interprétation</summary>
            <p className="mt-2 leading-relaxed text-accent-foreground/80">{itemLore}</p>
          </details>
        )}
        <RelatedClueLinks clues={relatedClues} onSelectClue={onSelectClue} />
        <div className="mt-1 h-px bg-primary/10" />
      </div>
    </article>
  )
}

function ClueVoice({ clue, active }: { clue: NarrativeFlag; active: boolean }) {
  const clip = findVoiceClip(clue.voiceId)
  return clip ? <VoicePlayer clip={clip} active={active} /> : null
}

function RelatedClueLinks({ clues, onSelectClue }: { clues: NarrativeFlag[]; onSelectClue: (clueId: string) => void }) {
  if (clues.length === 0) return null
  return (
    <nav className="flex flex-wrap items-center gap-2" aria-label="Indices découverts associés">
      <span className="text-[10px] uppercase tracking-wider text-primary-readable">Indices liés</span>
      {clues.map((clue) => (
        <button
          key={clue.id}
          type="button"
          onClick={() => onSelectClue(clue.id)}
          className="flex min-h-11 items-center rounded-full border border-primary/20 px-2 py-1 text-[10px] text-primary-readable transition-colors hover:border-primary/45 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:min-h-0"
        >
          Voir : {clue.label}
        </button>
      ))}
    </nav>
  )
}

function getRelatedClues(ids: string[] | undefined, discoveredIds: string[]): NarrativeFlag[] {
  return (ids ?? []).flatMap((id) => {
    const clue = narrativeFlags.find((entry) => entry.id === id)
    return clue && discoveredIds.includes(id) ? [clue] : []
  })
}

function getCharacterCopy(character: (typeof journalCharacters)[number], flags: string[]) {
  const variant = character.variants?.find((entry) => entry.requires_flags.every((flag) => flags.includes(flag)))
  return {
    known: variant?.known ?? character.known,
    unknowns: variant?.unknowns ?? character.unknowns,
  }
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-primary/20" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
      <p className="text-sm text-accent-foreground/80 max-w-xs text-pretty">{message}</p>
    </div>
  )
}
