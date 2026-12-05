"use client"

// =============================================
// Scène de jeu : image, texte, hotspots, choix
// Multi-paragraphes, stagger hotspots, audio, journal
// =============================================

import { useState, useCallback, useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import { useGame } from "@/lib/game-context"
import { chapterObjectives, gameMap, type Hotspot, type HotspotAction, type Choice } from "@/lib/game-data"
import { selectProgress } from "@/lib/game-state/selectors"
import { checkChoice } from "@/lib/narrative-engine"
import { selectSceneNarrativeText } from "@/lib/scene-copy"
import { TypewriterText } from "./typewriter-text"
import { AudioControls } from "./audio-controls"
import { audioService } from "@/lib/audio-service"
import { StoneSequencePuzzle } from "./stone-sequence-puzzle"

export function SceneView() {
  const { state, dispatch, getCurrentZone, hasItem, isHotspotInteracted } = useGame()
  const [showChoices, setShowChoices] = useState(false)
  const [hoveredHotspot, setHoveredHotspot] = useState<string | null>(null)
  const [newItemNotif, setNewItemNotif] = useState<string | null>(null)
  const [choicesKey, setChoicesKey] = useState(0)
  const [pendingEndingAction, setPendingEndingAction] = useState<HotspotAction | null>(null)
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const dialogOpenerRef = useRef<HTMLElement | null>(null)
  const endingDialogRef = useRef<HTMLDivElement>(null)
  const endingOpenerRef = useRef<HTMLElement | null>(null)
  const endingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const itemNotifTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (endingTimerRef.current) clearTimeout(endingTimerRef.current)
    if (itemNotifTimerRef.current) clearTimeout(itemNotifTimerRef.current)
  }, [])

  useEffect(() => {
    setPortalRoot(document.body)
  }, [])

  useEffect(() => {
    setShowChoices(false)
    setHoveredHotspot(null)
    setNewItemNotif(null)
    if (itemNotifTimerRef.current) clearTimeout(itemNotifTimerRef.current)
    setChoicesKey((k) => k + 1)
  }, [state.currentZoneId])

  useEffect(() => {
    if (!state.dialogText) {
      dialogOpenerRef.current?.focus()
      dialogOpenerRef.current = null
      return
    }

    if (!dialogOpenerRef.current) {
      dialogOpenerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    }
    dialogRef.current?.querySelector<HTMLElement>("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation()
        dispatch({ type: "HIDE_DIALOG" })
        return
      }
      if (event.key !== "Tab" || !dialogRef.current) return

      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])",
      ))
      if (focusable.length === 0) {
        event.preventDefault()
        dialogRef.current.focus()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener("keydown", handleKeyDown, true)
    return () => window.removeEventListener("keydown", handleKeyDown, true)
  }, [state.dialogText, dispatch])

  useEffect(() => {
    if (!pendingEndingAction) {
      endingOpenerRef.current?.focus()
      endingOpenerRef.current = null
      return
    }

    if (!endingOpenerRef.current) {
      endingOpenerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    }
    endingDialogRef.current?.querySelector<HTMLElement>("button:not([disabled])")?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation()
        setPendingEndingAction(null)
        return
      }
      if (event.key !== "Tab" || !endingDialogRef.current) return

      const focusable = Array.from(endingDialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled])"))
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener("keydown", handleKeyDown, true)
    return () => window.removeEventListener("keydown", handleKeyDown, true)
  }, [pendingEndingAction])

  const zone = getCurrentZone()
  const sceneMusic = zone?.scene.music
  const progress = selectProgress(state)
  const chapterObjective = chapterObjectives[state.chapterId]

  useEffect(() => {
    if (sceneMusic) audioService.playMusic(sceneMusic)
    return () => audioService.stopMusic()
  }, [sceneMusic])

  if (!zone) return null
  const scene = zone.scene
  const sceneNarrativeText = selectSceneNarrativeText(scene, {
    visitCount: state.visitCount[zone.id] ?? 0,
    flags: state.flags,
    inventory: state.inventory,
  })

  const chapterLabels = {
    arrivee: "Acte I · L'arrivée",
    traces: "Acte II · Les traces d'Étienne",
    coeur: "Acte III · Le cœur de l'île",
    verite: "Acte IV · La vérité",
    consequences: "Épilogue · Les conséquences",
  } as const
  const activeHotspots = scene.hotspots?.filter((hotspot) => !isHotspotInteracted(hotspot.id)).length ?? 0

  const getErmiteDialog = useCallback((): string => {
    if (state.flags.includes("anselmo_confronte")) {
      return "Tu as choisi de me confronter. Je comprends pourquoi. Je n'ai pas de preuve de ce qu'Étienne est devenu; je peux seulement te dire ce que j'ai vu et laisser les autres traces répondre."
    }
    if (state.flags.includes("anselmo_prudent")) {
      return "Tu as choisi de ne pas me presser. C'est raisonnable. Les souvenirs ne remplacent pas les preuves; compare ce que je t'ai dit aux inscriptions et aux dates que tu trouveras."
    }

    const hasMedaillon = hasItem("medaillon")
    const hasCarte = hasItem("carte_montagne")
    const hasJournal = hasItem("journal_pirate")
    const profileLine = state.motivation === "verite"
      ? "Tu cherches une chronologie, pas une légende. Garde les dates et les paroles séparées."
      : state.motivation === "heritage"
        ? "Tu veux comprendre ce que ta famille t'a laissé. Les objets donnent des indices, pas des réponses complètes."
        : state.motivation === "aventure"
          ? "Tu regardes les chemins avant les noms. N'oublie pas que chaque récit a aussi son auteur."
          : "Commence par ce que tu as observé; les récits de l'île peuvent se contredire."

    if (hasMedaillon && hasCarte) {
      return `Tu as réuni le médaillon et le fragment de carte. Ils relient plusieurs lieux, mais ne disent pas ce qu'est devenu Étienne. ${profileLine}`
    }
    if (hasJournal) {
      return `Le carnet porte le nom d'Étienne et des phrases adressées à sa famille. Je me souviens de ses cartes, pas de la date à laquelle ces pages ont été écrites. ${profileLine}`
    }
    if (hasMedaillon) {
      return `Le médaillon me rappelle celui qu'Étienne portait. Le revers nomme Marie; je ne peux pas te dire quel rôle elle a joué. ${profileLine}`
    }
    if (hasCarte) {
      return `Le fragment indique un chemin vers le crâne. Je reconnais le soin du tracé, mais cela ne prouve pas qu'Étienne soit arrivé au bout. ${profileLine}`
    }

    const initialsLine = state.flags.includes("initiales_dechiffrees")
      ? "J'ai vu ces initiales sur l'écorce; la date de 1961 mérite d'être comparée à tes autres indices."
      : "Si tu trouves des initiales ou une date, note-les avant de leur donner un sens."
    return `Tu es de la famille d'Étienne, n'est-ce pas ? Je l'ai connu et je me rappelle ses cartes, mais je ne sais pas ce qu'il est devenu. ${initialsLine} ${profileLine}`
  }, [hasItem, state.flags, state.motivation])

  const handleHotspotClick = (hotspot: Hotspot) => {
    if (hotspot.required_item && !hasItem(hotspot.required_item)) {
      audioService.playError()
      const item = gameMap.items.find((i) => i.id === hotspot.required_item)
      dispatch({ type: "SHOW_DIALOG", payload: `Il vous faut : ${item?.name ?? "un objet spécial"}` })
      return
    }

    // Ermite = dialogue contextuel, ré-utilisable
    if (hotspot.id === "vieil_homme") {
      audioService.playDialog()
      const action = hotspot.on_first_click ?? hotspot.on_click
      dispatch({ type: "INTERACT_HOTSPOT", payload: hotspot.id })
      if (action) {
        dispatch({
          type: "APPLY_HOTSPOT_ACTION",
          payload: { hotspotId: hotspot.id, action, hotspotFlags: hotspot.sets_flags, hotspotClueId: action.clueId },
        })
      }
      dispatch({ type: "SHOW_DIALOG", payload: getErmiteDialog() })
      return
    }

    if (isHotspotInteracted(hotspot.id)) {
      const repeatAction = hotspot.on_repeat_click
      if (repeatAction) {
        dispatch({
          type: "APPLY_HOTSPOT_ACTION",
          payload: { hotspotId: hotspot.id, action: repeatAction, hotspotFlags: hotspot.sets_flags, hotspotClueId: repeatAction.clueId },
        })
        if (repeatAction.text) {
          audioService.playDialog()
          dispatch({ type: "SHOW_DIALOG", payload: repeatAction.text })
        }
        return
      }

      audioService.playDialog()
      const msgs: Record<string, string> = {
        epave: "Vous avez déjà exploré l'extérieur de l'épave. Il faudra rentrer pour en savoir plus.",
        coffre_sable: "Le coffre est vide, vous avez déjà pris ce qu'il contenait.",
        bouteille: "La bouteille est brisée. Le message est toujours gravé dans votre mémoire.",
        caisse: "La caisse est ouverte et vide, la clé est dans votre poche.",
        journal_bord: "Ces pages détrempées n'ont plus rien à vous livrer.",
        arbre_creux: "Le compartiment de l'arbre est vide depuis que vous avez pris le médaillon.",
        arbre_grave: "Les initiales sont là, silencieuses. Vous ne les oublierez pas.",
        puits: "Le fond du puits est vide. La boussole est dans votre inventaire.",
        inscriptions: "Ces mots sont désormais gravés dans votre mémoire.",
        cristaux: "Les cristaux vibrent encore doucement; leur cause reste inconnue.",
        fresque: "La fresque vous a montré son chemin. Suivez-le.",
        taverne: "Vous avez déjà lu la note sur le comptoir.",
        journal_comptoir: "Le journal est dans votre poche.",
        entree_secrete: "La fissure ne révèle rien de plus; le passage reste à votre choix.",
      }
      dispatch({ type: "SHOW_DIALOG", payload: msgs[hotspot.id] ?? "Vous avez déjà exploré cet endroit." })
      return
    }

    const action = hotspot.required_item
      ? hotspot.on_use
      : hotspot.on_first_click ?? hotspot.on_click
    if (!action) return

    // Une fin confirmée ne consomme l'interaction qu'une fois validée :
    // annuler la confirmation ne doit pas condamner le hotspot.
    if (action.type === "ending" && action.confirm) {
      setPendingEndingAction(action)
      return
    }

    dispatch({ type: "INTERACT_HOTSPOT", payload: hotspot.id })

    dispatch({
      type: "APPLY_HOTSPOT_ACTION",
      payload: { hotspotId: hotspot.id, action, hotspotFlags: hotspot.sets_flags, hotspotClueId: action.clueId },
    })

    switch (action.type) {
      case "scene":
        if (action.target) dispatch({ type: "NAVIGATE_TO_ZONE", payload: action.target })
        break

      case "give_item":
        if (action.item) {
          audioService.playItemCollect()
          dispatch({ type: "ADD_ITEM", payload: action.item })
          const itemData = gameMap.items.find((i) => i.id === action.item)
          setNewItemNotif(itemData?.name ?? action.item)
          if (itemNotifTimerRef.current) clearTimeout(itemNotifTimerRef.current)
          itemNotifTimerRef.current = setTimeout(() => {
            setNewItemNotif(null)
            itemNotifTimerRef.current = null
          }, 3500)
        }
        if (action.text) {
          audioService.playDialog()
          dispatch({ type: "SHOW_DIALOG", payload: action.text })
        }
        break

      case "dialog":
        audioService.playDialog()
        if (action.text) dispatch({ type: "SHOW_DIALOG", payload: action.text })
        break

      case "unlock_zone":
        audioService.playUnlock()
        if (action.target) dispatch({ type: "UNLOCK_ZONE", payload: action.target })
        if (action.text) dispatch({ type: "SHOW_DIALOG", payload: action.text })
        break

      case "ending":
        if (action.text) dispatch({ type: "SHOW_DIALOG", payload: action.text })
        endingTimerRef.current = setTimeout(() => {
          if (action.target) dispatch({ type: "NAVIGATE_TO_ENDING", payload: action.target })
        }, 2000)
        break
    }
  }

  const handleChoiceClick = (choice: Choice) => {
    const transition = checkChoice(choice, {
      inventory: state.inventory,
      flags: state.flags,
      discoveredZones: state.discoveredZones,
      choiceHistory: state.choiceHistory,
      currentZoneId: state.currentZoneId,
    }, gameMap)
    if (!transition.allowed) {
      audioService.playError()
      dispatch({ type: "SHOW_DIALOG", payload: transition.reason ?? "Cette décision est indisponible." })
      return
    }
    audioService.playClick()
    dispatch({ type: "NARRATIVE_EVENT", payload: { type: "CHOICE_MADE", choice } })
    dispatch({ type: "SHOW_NOTIFICATION", payload: choice.consequenceText ?? `Décision enregistrée : ${choice.text}` })
    switch (choice.action) {
      case "goto_zone":
      case "goto_scene":
        if (choice.target) dispatch({ type: "NAVIGATE_TO_ZONE", payload: choice.target })
        break
      case "goto_map":
        dispatch({ type: "NAVIGATE_TO_MAP" })
        break
      case "ending":
        if (choice.target) dispatch({ type: "NAVIGATE_TO_ENDING", payload: choice.target })
        break
    }
  }

  const confirmPendingEnding = () => {
    if (!pendingEndingAction) return
    audioService.playSceneTransition()
    setPendingEndingAction(null)
    dispatch({ type: "HIDE_DIALOG" })
    if (pendingEndingAction.text) dispatch({ type: "SHOW_DIALOG", payload: pendingEndingAction.text })
    endingTimerRef.current = setTimeout(() => {
      if (pendingEndingAction.target) dispatch({ type: "NAVIGATE_TO_ENDING", payload: pendingEndingAction.target })
    }, 2000)
  }

  const onTypewriterComplete = useCallback(() => setShowChoices(true), [])

  return (
    <div className="fixed inset-0 flex flex-col overflow-y-auto bg-accent pb-[calc(12rem+env(safe-area-inset-bottom))]">
      {/* Background image */}
      <div className="scene-visual relative shrink-0 overflow-hidden vignette animate-scene-enter">
        <Image
          src={scene.background}
          alt={zone.name}
          fill
          className="object-cover"
            loading="eager"
            sizes="100vw"
        />

        {/* Hotspot buttons with staggered reveal */}
        {scene.hotspots?.map((hotspot, idx) => {
          const interacted = isHotspotInteracted(hotspot.id)
          const needsItem = hotspot.required_item && !hasItem(hotspot.required_item)
          const isHovered = hoveredHotspot === hotspot.id

          return (
            <div key={hotspot.id}>
              <button
                onClick={() => handleHotspotClick(hotspot)}
                onMouseEnter={() => setHoveredHotspot(hotspot.id)}
                onMouseLeave={() => setHoveredHotspot(null)}
                onFocus={() => setHoveredHotspot(hotspot.id)}
                onBlur={() => setHoveredHotspot(null)}
                className={`absolute z-10 flex items-center justify-center rounded-md transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  interacted
                    ? "border border-primary/10 bg-primary/5 opacity-40"
                    : needsItem
                    ? "border border-destructive/30 bg-destructive/10 hover:border-destructive/50 hover:bg-destructive/15"
                    : "animate-glow-pulse border border-primary/40 bg-primary/15 hover:border-primary/60 hover:bg-primary/25"
                }`}
                style={{
                  left: `${hotspot.coords.x + (hotspot.coords.width ?? 0) / 2}%`,
                  top: `${hotspot.coords.y + (hotspot.coords.height ?? 0) / 2}%`,
                  width: `${hotspot.coords.width}%`,
                  height: `${hotspot.coords.height}%`,
                  minWidth: 44,
                  minHeight: 44,
                  transform: "translate(-50%, -50%)",
                  animationDelay: `${idx * 150}ms`,
                }}
                aria-label={`${hotspot.name}${interacted ? " (exploré)" : ""}${needsItem ? " (objet requis)" : ""}`}
                aria-pressed={interacted}
              >
                {interacted && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-primary/40" aria-hidden="true">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                )}
                {needsItem && !interacted && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-destructive/60" aria-hidden="true">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                )}
              </button>

              {/* Tooltip */}
              {isHovered && (() => {
                const showBelow = hotspot.coords.y < 18
                const topPct = showBelow
                  ? hotspot.coords.y + (hotspot.coords.height ?? 0) + 2
                  : hotspot.coords.y - 2
                return (
                  <div
                    className="pointer-events-none absolute z-20 animate-fade-in whitespace-nowrap rounded-md border border-primary/35 bg-accent/95 px-2.5 py-1.5 backdrop-blur-sm shadow-md"
                    style={{
                      left: `${hotspot.coords.x + (hotspot.coords.width ?? 0) / 2}%`,
                      top: `${topPct}%`,
                      transform: showBelow ? "translate(-50%, 0)" : "translate(-50%, -100%)",
                    }}
                    role="tooltip"
                  >
                    <p className="text-[11px] font-bold text-primary">{hotspot.name}</p>
                    {needsItem && <p className="text-[9px] text-destructive">Objet requis</p>}
                    {interacted && <p className="text-[9px] text-primary/45">Déjà exploré</p>}
                  </div>
                )
              })()}
            </div>
          )
        })}

        {/* Item notification */}
        {newItemNotif && (
          <div className="pointer-events-none absolute top-4 left-1/2 z-30 animate-scale-pop rounded-lg border-2 border-primary/65 bg-accent/95 px-5 py-3 backdrop-blur-sm shadow-[0_0_24px_rgba(180,140,60,0.35)]">
            <div className="flex items-center gap-2.5">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary flex-shrink-0" aria-hidden="true">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <div>
                <p className="text-[10px] tracking-widest text-primary/60 uppercase">Objet trouvé</p>
                <p className="text-xs font-bold text-primary">{newItemNotif}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Narrative panel */}
      <div className="relative z-20 border-t border-primary/20 bg-accent/95 backdrop-blur-sm">
        {/* Scene toolbar: stays reachable while the narrative scrolls */}
        <div className="sticky top-0 z-30 border-b border-primary/10 bg-accent/95 py-1.5 backdrop-blur-sm">
          <div className="mx-auto flex min-h-11 w-full max-w-3xl items-center justify-end gap-2 px-4">
            <button
              onClick={() => { audioService.playClick(); dispatch({ type: "NAVIGATE_TO_MAP" }) }}
              className="flex min-h-11 items-center gap-1.5 rounded-md border border-primary/25 bg-accent/60 px-3 text-xs tracking-wider text-primary/70 backdrop-blur-sm transition-all duration-200 hover:border-primary/50 hover:bg-accent/80 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary uppercase"
              aria-label="Revenir à la carte"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
              </svg>
              Carte
            </button>
            <button
              onClick={() => { audioService.playClick(); dispatch({ type: "TOGGLE_JOURNAL" }) }}
              className="flex min-h-11 items-center gap-1.5 rounded-md border border-primary/25 bg-accent/60 px-3 text-xs tracking-wider text-primary/70 backdrop-blur-sm transition-all duration-200 hover:border-primary/50 hover:bg-accent/80 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary uppercase"
              aria-label="Journal de bord"
              title="Journal (J)"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              Journal
            </button>
            <AudioControls variant="pill" />
          </div>
        </div>

        {state.notificationText && (
          <div className="border-b border-primary/10 bg-primary/10">
            <div className="mx-auto flex w-full max-w-3xl items-start gap-3 px-4 py-1.5" role="status" aria-live="polite">
              <p className="min-w-0 flex-1 text-xs leading-relaxed text-accent-foreground/80">{state.notificationText}</p>
              <button
                onClick={() => dispatch({ type: "HIDE_NOTIFICATION" })}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded text-primary/55 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label="Fermer la notification"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* Zone header */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-primary/10 px-4 py-2.5">
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-primary/45">{chapterLabels[state.chapterId]}</span>
          <span className="text-primary/20" aria-hidden="true">/</span>
          <h2 className="font-serif text-sm font-bold tracking-wider text-primary">{zone.name}</h2>
          {zone.description && (
            <span className="hidden text-xs text-primary/40 sm:inline">· {zone.description}</span>
          )}
          {activeHotspots > 0 && <span className="ml-auto hidden text-[10px] text-primary/45 sm:inline">{activeHotspots} piste{activeHotspots > 1 ? "s" : ""} à observer</span>}
        </div>
        <div className="flex items-center gap-3 border-b border-primary/10 px-4 py-1.5" aria-label="Objectif du chapitre">
          <span className="min-w-0 flex-1 truncate text-[10px] text-accent-foreground/55">{chapterObjective.title}</span>
          <div role="progressbar" aria-label="Progression de l'aventure" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent} className="flex shrink-0 items-center gap-2">
            <div className="h-1.5 w-12 overflow-hidden rounded-full bg-primary/15" aria-hidden="true">
              <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${progress.percent}%` }} />
            </div>
            <span className="text-[10px] text-primary/65">{progress.percent}%</span>
          </div>
        </div>

        {/* Narrative text : multi-paragraphe via typewriter */}
        <div className="scene-narrative-copy mx-auto w-full max-w-3xl shrink-0 overflow-y-auto game-scroll px-4 py-3">
          <TypewriterText
            key={`${zone.id}-${choicesKey}`}
            text={sceneNarrativeText}
            speed={22}
            onComplete={onTypewriterComplete}
            className="text-sm leading-relaxed text-accent-foreground/88"
          />
        </div>

        {zone.id === "grotte" && showChoices && <StoneSequencePuzzle />}

        {/* Choices */}
        {showChoices && scene.choices.length > 0 && (
          <div
            key={choicesKey}
            className="mx-auto flex w-full max-w-3xl flex-col gap-1.5 border-t border-primary/10 px-4 py-3 pb-[env(safe-area-inset-bottom)]"
          >
            {scene.choices.map((choice, index) => {
              const needsItem = choice.requires_item && !hasItem(choice.requires_item)
              const missingFlags = (choice.requires_flags ?? []).filter((flag) => !state.flags.includes(flag))
              const alreadyChosen = Boolean(choice.once && state.choiceHistory.includes(choice.id ?? choice.text))
              const requiredItemName = needsItem ? gameMap.items.find((item) => item.id === choice.requires_item)?.name ?? choice.requires_item : null
              const unavailableReason = requiredItemName
                ? `Objet requis : ${requiredItemName}`
                : missingFlags.length > 0
                  ? choice.hint ?? "Il vous manque encore un indice requis."
                  : alreadyChosen ? "Cette option a déjà été choisie." : null
              const isUnavailable = Boolean(unavailableReason)
              const hintId = `choice-hint-${zone.id}-${index}`
              return (
                <button
                  key={choice.id ?? `${choice.action}-${choice.target ?? "map"}-${index}`}
                  onClick={() => handleChoiceClick(choice)}
                  className={`animate-choice-${Math.min(index, 4)} min-h-11 rounded-md border px-3 py-2.5 text-left text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isUnavailable
                      ? "border-accent-foreground/15 text-accent-foreground/45 cursor-not-allowed"
                      : "border-primary/30 text-primary/80 hover:border-primary hover:bg-primary/10 hover:text-primary active:scale-[0.98]"
                  }`}
                  aria-disabled={isUnavailable}
                  aria-describedby={unavailableReason ? hintId : undefined}
                >
                  <span className="mr-2 text-primary/35" aria-hidden="true">›</span>
                  {choice.text}
                  {unavailableReason && (
                    <span id={hintId} className="ml-6 mt-1 block text-xs text-accent-foreground/50">{unavailableReason}</span>
                  )}
                </button>
              )
            })}
          </div>
        )}

        {scene.detailText && (
          <details className="mx-auto mb-3 mt-1 w-[calc(100%-2rem)] max-w-3xl rounded-md border border-primary/15 bg-primary/[0.04] px-3 py-2 text-xs text-accent-foreground/65">
            <summary className="flex min-h-11 cursor-pointer items-center font-serif tracking-wide text-primary/70 outline-none marker:text-primary/45 focus-visible:ring-2 focus-visible:ring-primary sm:min-h-0">
              Prendre le temps d&apos;observer
            </summary>
            <p className="mt-2 border-l border-primary/25 pl-3 leading-relaxed text-pretty">{scene.detailText}</p>
          </details>
        )}
      </div>

      {pendingEndingAction && portalRoot && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-accent/75 p-4 backdrop-blur-sm" role="alertdialog" aria-modal="true" aria-labelledby="ending-confirm-title" aria-describedby="ending-confirm-description">
          <div ref={endingDialogRef} tabIndex={-1} className="w-full max-w-md rounded-xl border border-primary/40 bg-accent/97 p-6 shadow-2xl">
            <p className="text-[10px] uppercase tracking-widest text-primary/50">Décision irréversible</p>
            <h3 id="ending-confirm-title" className="mt-2 font-serif text-lg font-bold text-primary">Confirmer cette décision ?</h3>
            <p id="ending-confirm-description" className="mt-3 text-sm leading-relaxed text-accent-foreground/75">Cette décision déclenchera la fin de cette traversée. Vous pourrez rejouer ensuite, mais ce choix ne pourra pas être annulé dans cette partie.</p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button onClick={() => setPendingEndingAction(null)} className="min-h-11 rounded-md border border-primary/20 px-4 py-2.5 text-xs tracking-widest text-primary/60 uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">Revenir</button>
              <button onClick={confirmPendingEnding} className="min-h-11 rounded-md border border-primary/50 bg-primary/15 px-4 py-2.5 text-xs font-bold tracking-widest text-primary uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">Confirmer</button>
            </div>
          </div>
        </div>,
        portalRoot,
      )}

      {/* Dialog overlay */}
      {state.dialogText && portalRoot && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-accent/70 p-4 backdrop-blur-sm"
          onClick={() => dispatch({ type: "HIDE_DIALOG" })}
          onKeyDown={(event) => {
            if (event.key === "Escape") dispatch({ type: "HIDE_DIALOG" })
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="scene-dialog-title"
        >
          <div
            ref={dialogRef}
            tabIndex={-1}
            className="max-h-[min(70vh,32rem)] max-w-md w-full animate-fade-in overflow-y-auto rounded-xl border border-primary/40 bg-accent/97 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Decorative ornament */}
            <div className="mb-4 ornament-divider">
              <span className="text-primary/25 text-xs">✦</span>
            </div>
            <p id="scene-dialog-title" className="text-sm leading-relaxed text-accent-foreground/88">
              {state.dialogText}
            </p>
            {state.dialogText.length > 260 && state.journalEntries.some((entry) => entry.text === state.dialogText) && (
              <p className="mt-3 text-[10px] uppercase tracking-widest text-primary/45">Détail long, à consulter dans le journal pour le retrouver</p>
            )}
            <button
              onClick={() => { audioService.playClick(); dispatch({ type: "HIDE_DIALOG" }) }}
              className="mt-5 min-h-11 w-full rounded-md border border-primary/30 px-4 py-2 text-xs tracking-widest text-primary/65 transition-all duration-200 hover:border-primary hover:text-primary uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Continuer
            </button>
          </div>
        </div>,
        portalRoot,
      )}
    </div>
  )
}
