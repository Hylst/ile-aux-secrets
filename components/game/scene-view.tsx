"use client"

// =============================================
// Scène de jeu : image, texte, hotspots, choix
// Multi-paragraphes, stagger hotspots, audio, journal
// =============================================

import { useState, useCallback, useEffect, useRef, type CSSProperties } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import { ChevronDown, ChevronRight, Compass, DoorOpen, Eye, KeyRound, Lock, Map as MapIcon, X } from "lucide-react"
import { useGame } from "@/lib/game-context"
import { chapterObjectives, gameMap, type Hotspot, type HotspotAction, type Choice } from "@/lib/game-data"
import { selectProgress } from "@/lib/game-state/selectors"
import { checkChoice, isChoiceVisible } from "@/lib/narrative-engine"
import { selectSceneNarrativeText } from "@/lib/scene-copy"
import { personalizeText } from "@/lib/personalization"
import { getHotspotAnchor, getSceneAspectRatio, WIDE_SCENE_DESKTOP_ASPECT } from "@/lib/scene-geometry"
import { TypewriterText } from "./typewriter-text"
import { audioService } from "@/lib/audio-service"
import { formatMissingEvidence, getTreasureGateMissing } from "@/lib/treasure-gate"
import { StoneSequencePuzzle } from "./stone-sequence-puzzle"
import { LanternSequencePuzzle } from "./lantern-sequence-puzzle"
import { DocumentPuzzle } from "./document-puzzle"
import { HotspotMarker } from "./hotspot-marker"
import { SceneToolbar } from "./scene-toolbar"

interface SceneViewProps {
  onOpenPause?: () => void
}

export function SceneView({ onOpenPause }: SceneViewProps) {
  const { state, dispatch, getCurrentZone, hasItem, isHotspotInteracted } = useGame()
  const [showChoices, setShowChoices] = useState(false)
  const [hoveredHotspot, setHoveredHotspot] = useState<string | null>(null)
  const [newItemNotif, setNewItemNotif] = useState<string | null>(null)
  const [choicesKey, setChoicesKey] = useState(0)
  const [pendingEndingAction, setPendingEndingAction] = useState<HotspotAction | null>(null)
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null)
  const sceneRootRef = useRef<HTMLDivElement>(null)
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
    sceneRootRef.current?.scrollTo(0, 0)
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
  const sceneMusic = zone?.id === "montagne" &&
    state.flags.includes("sequence_pierres") &&
    state.flags.includes("ordre_lanternes")
    ? "ambiance_montagne_climax"
    : zone?.scene.music
  const progress = selectProgress(state)
  const chapterObjective = chapterObjectives[state.chapterId]

  useEffect(() => {
    if (sceneMusic) audioService.playMusic(sceneMusic)
    return () => audioService.stopMusic()
  }, [sceneMusic])

  if (!zone) return null
  const scene = zone.scene
  const sceneAspect = getSceneAspectRatio(scene.background)
  const sceneWidthCap = sceneAspect === 1 ? "calc(100svh - 13rem)" : undefined
  const sceneNarrativeText = personalizeText(selectSceneNarrativeText(scene, {
    visitCount: state.visitCount[zone.id] ?? 0,
    flags: state.flags,
    inventory: state.inventory,
  }), state.playerName)
  const dialogText = state.dialogText ? personalizeText(state.dialogText, state.playerName) : null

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
    const bottleLine = state.flags.includes("message_bouteille_lu")
      ? "La bouteille de la plage portait un A. Mon nom commence par la même lettre; cela ne prouve pas que je l'aie écrite. Je ne signe pas mes messages, et je n'écris pas à ceux que je ne connais pas."
      : ""
    const closing = bottleLine ? `${profileLine} ${bottleLine}` : profileLine

    if (hasMedaillon && hasCarte) {
      return `Tu as réuni le médaillon et le fragment de carte. Ils relient plusieurs lieux, mais ne disent pas ce qu'est devenu Étienne. ${closing}`
    }
    if (hasJournal) {
      return `Le carnet porte le nom d'Étienne et des phrases adressées à sa famille. Je me souviens de ses cartes, pas de la date à laquelle ces pages ont été écrites. ${closing}`
    }
    if (hasMedaillon) {
      return `Le médaillon me rappelle celui qu'Étienne portait. Le revers nomme Marie; je ne peux pas te dire quel rôle elle a joué. ${closing}`
    }
    if (hasCarte) {
      return `Le fragment indique un chemin vers le crâne. Je reconnais le soin du tracé, mais cela ne prouve pas qu'Étienne soit arrivé au bout. ${closing}`
    }

    const initialsLine = state.flags.includes("initiales_dechiffrees")
      ? "J'ai vu ces initiales sur l'écorce; la date de 1961 mérite d'être comparée à tes autres indices."
      : "Si tu trouves des initiales ou une date, note-les avant de leur donner un sens."
    return `Tu es de la famille d'Étienne, n'est-ce pas ? Je l'ai connu et je me rappelle ses cartes, mais je ne sais pas ce qu'il est devenu. ${initialsLine} ${closing}`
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
        lanternes_maree: "Les marques de la jetée indiquent toujours le même ordre : basse, montante, haute, descendante.",
        taverne: "Vous avez déjà lu la note sur le comptoir.",
        journal_comptoir: "Le journal est dans votre poche.",
        entree_secrete: "La fissure ne révèle rien de plus; le passage reste à votre choix.",
        caisses_sel_1782: "Le sel a scellé les caisses; leur contenu a déjà été relevé.",
        compas_mural: "L'aiguille du compas ne bouge plus; le réglage est consigné dans votre carnet.",
        cadre_capitaine: "Le portrait du capitaine ne porte plus de nom lisible.",
        carte_deux_mains: "Les deux écritures se superposent sans se confondre; la carte est déjà relevée.",
      }
      dispatch({
        type: "SHOW_DIALOG",
        payload: msgs[hotspot.id] ?? `Vous avez déjà examiné « ${hotspot.name} ». Rien de nouveau ne s'y révèle pour l'instant.`,
      })
      return
    }

    const action = hotspot.required_item
      ? hotspot.on_use
      : hotspot.on_first_click ?? hotspot.on_click
    if (!action) return

    const isNewClue = Boolean(
      action.clueId &&
      !state.cluesFound.includes(action.clueId) &&
      !state.flags.includes(action.clueId),
    )

    // La fissure ne s'ouvre pas sur une simple possession : il faut un parcours
    // qui relie les traces. Sinon, le hotspot reste disponible pour la suite.
    if (action.type === "ending" && action.target === "tresor_trouve") {
      const missing = getTreasureGateMissing({
        inventory: state.inventory,
        discoveredZones: state.discoveredZones,
        flags: state.flags,
        currentZoneId: state.currentZoneId,
      })
      if (missing.length > 0) {
        audioService.playError()
        dispatch({
          type: "SHOW_DIALOG",
          payload: `Le médaillon reste froid contre la roche. Le passage ne s'ouvre pas encore : il manque ${formatMissingEvidence(missing)}. Revenez quand votre parcours reliera ces traces.`,
        })
        return
      }
    }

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
          if (isNewClue) window.setTimeout(() => audioService.playClue(), 360)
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
          if (!isNewClue) audioService.playDialog()
          dispatch({ type: "SHOW_DIALOG", payload: action.text })
        }
        break

      case "dialog":
        if (isNewClue) audioService.playClue()
        else audioService.playDialog()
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
      gameCompleted: state.gameCompleted,
    }, gameMap)
    if (!transition.allowed) {
      audioService.playError()
      dispatch({ type: "SHOW_DIALOG", payload: transition.reason ?? "Cette décision est indisponible." })
      return
    }
    const isNewClue = Boolean(
      choice.clueId &&
      !state.cluesFound.includes(choice.clueId) &&
      !state.flags.includes(choice.clueId),
    )
    if (isNewClue) audioService.playClue()
    else audioService.playClick()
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
    <div ref={sceneRootRef} className="fixed inset-0 flex flex-col overflow-y-auto bg-accent" data-scene-root>
      <div className="scene-ambient pointer-events-none fixed inset-0" aria-hidden="true" />
      <SceneToolbar
        zoneName={zone.name}
        chapterLabel={chapterLabels[state.chapterId]}
        onOpenMap={() => dispatch({ type: "NAVIGATE_TO_MAP" })}
        onOpenJournal={() => dispatch({ type: "TOGGLE_JOURNAL" })}
        onOpenPause={() => onOpenPause?.()}
      />

      <div className="relative mx-auto grid w-full max-w-[1600px] gap-4 px-3 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-3 sm:px-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-6 lg:px-6 lg:pt-4">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <div
            className="scene-stage scene-stage-frame relative mx-auto w-full overflow-hidden rounded-xl border border-primary/30 bg-black/40 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]"
            style={{
              maxWidth: sceneWidthCap,
              "--scene-desktop-aspect": sceneAspect === 1 ? 1 : WIDE_SCENE_DESKTOP_ASPECT,
              "--scene-mobile-aspect": sceneAspect === 1 ? 4 / 3 : sceneAspect,
              "--wide-source-width": `${(sceneAspect / WIDE_SCENE_DESKTOP_ASPECT) * 100}%`,
            } as CSSProperties}
            data-scene-stage
          >
            <div
              className={`absolute ${sceneAspect === 1 ? "scene-source-square" : "scene-source-wide"}`}
              data-scene-source
            >
              <Image
                src={scene.background}
                alt={zone.name}
                fill
                className="scene-image object-cover"
                loading="eager"
                sizes="(min-width: 1024px) 60vw, 100vw"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-accent/80 via-accent/5 to-accent/25" aria-hidden="true" />

              {scene.hotspots?.map((hotspot) => (
                <HotspotMarker
                  key={hotspot.id}
                  hotspot={hotspot}
                  anchor={getHotspotAnchor(hotspot.coords, scene.background)}
                  interacted={isHotspotInteracted(hotspot.id)}
                  needsItem={Boolean(hotspot.required_item && !hasItem(hotspot.required_item))}
                  hovered={hoveredHotspot === hotspot.id}
                  onHover={setHoveredHotspot}
                  onActivate={handleHotspotClick}
                />
              ))}
            </div>

            <div className="scene-grain pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-2 rounded-lg border border-primary/15" aria-hidden="true" />

            <div className="absolute left-3 top-3 z-10 flex max-w-[calc(100%-1.5rem)] items-center gap-2">
              <span className="rounded-full border border-primary/30 bg-accent/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-primary-readable backdrop-blur-sm">
                <span className="sm:hidden">Acte {state.chapterId === "arrivee" ? "I" : state.chapterId === "traces" ? "II" : state.chapterId === "coeur" ? "III" : state.chapterId === "verite" ? "IV" : "Épilogue"}</span>
                <span className="hidden sm:inline">{chapterLabels[state.chapterId]}</span>
              </span>
              {activeHotspots > 0 && (
                <span className="hidden rounded-full border border-primary/25 bg-accent/70 px-2.5 py-1 text-[10px] text-primary-readable backdrop-blur-sm sm:inline-flex">
                  {activeHotspots} piste{activeHotspots > 1 ? "s" : ""}
                </span>
              )}
            </div>

            {newItemNotif && (
              <div className="absolute left-1/2 top-4 z-30 w-[calc(100%-1.5rem)] max-w-xs -translate-x-1/2 animate-scale-pop rounded-lg border-2 border-primary/65 bg-accent/97 px-4 py-3 text-center shadow-[0_0_24px_rgba(180,140,60,0.35)]">
                <p className="text-[10px] uppercase tracking-widest text-primary-readable">Objet trouvé</p>
                <p className="mt-0.5 text-sm font-bold text-primary">{newItemNotif}</p>
              </div>
            )}

            <div className="absolute inset-x-3 bottom-3 z-10 flex items-end justify-between gap-3">
              <p className="max-w-[72%] rounded-lg border border-primary/20 bg-accent/75 px-3 py-1.5 text-[10px] leading-relaxed text-primary-readable backdrop-blur-sm sm:text-[11px]">
                {activeHotspots > 0
                  ? "Touchez les médaillons dorés."
                  : "Tous les médaillons explorés."}
              </p>
              <Compass size={30} strokeWidth={1} className="hidden text-primary/30 sm:block" aria-hidden="true" />
            </div>
          </div>
        </div>

        <section className="scene-panel relative min-w-0 overflow-hidden rounded-xl border border-primary/25 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:self-stretch" data-scene-panel>
          <div className="border-b border-primary/15 p-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-primary-readable">{chapterLabels[state.chapterId]}</span>
              <span className="h-px flex-1 bg-primary/15" aria-hidden="true" />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-primary-readable">
                <Eye size={10} aria-hidden="true" />
                {activeHotspots > 0 ? `${activeHotspots} piste${activeHotspots > 1 ? "s" : ""}` : "Scène explorée"}
              </span>
            </div>

            <h1 className="mt-2 font-serif text-2xl font-bold leading-tight tracking-wide text-primary text-balance sm:text-3xl">{zone.name}</h1>
            {zone.description && <p className="mt-1 line-clamp-1 text-sm italic leading-relaxed text-accent-foreground/55 sm:line-clamp-none">{zone.description}</p>}

            <div className="mt-4 rounded-lg border border-primary/20 bg-primary/[0.06] p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/35 bg-primary/10 text-primary" aria-hidden="true">
                    <Compass size={15} strokeWidth={1.7} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-primary-readable">Objectif du chapitre</p>
                    <p className="mt-0.5 text-sm leading-snug text-accent-foreground/80">{chapterObjective.title}</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-primary-readable">{progress.percent}%</span>
              </div>
              <div role="progressbar" aria-label="Progression de l'aventure" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent} className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-primary/15">
                <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${progress.percent}%` }} aria-hidden="true" />
              </div>
            </div>

            {state.notificationText && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-primary/25 bg-primary/10 px-3 py-2" role="status" aria-live="polite">
                <p className="min-w-0 flex-1 text-xs leading-relaxed text-accent-foreground/80">{state.notificationText}</p>
                <button
                  onClick={() => dispatch({ type: "HIDE_NOTIFICATION" })}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded text-primary/55 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label="Fermer la notification"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className="p-4 lg:flex-1">
            <div className="scene-narrative-copy min-h-[4.5rem]">
              <TypewriterText
                key={`${zone.id}-${choicesKey}`}
                text={sceneNarrativeText}
                speed={20}
                onComplete={onTypewriterComplete}
                className="text-[15px] leading-7 text-accent-foreground/88"
              />
            </div>

            {zone.id === "grotte" && showChoices && state.flags.includes("fresque_observee") && <StoneSequencePuzzle />}
            {zone.id === "crique_lanternes" && showChoices && (state.flags.includes("marques_jetee_lues") || state.flags.includes("ordre_lanternes")) && <LanternSequencePuzzle />}
            {zone.id === "archives_publiques" && showChoices && (state.flags.includes("enigme_dates_resolue") || ["inventaire_fonds_moreau", "registre_communications", "copie_marie_1961"].every((flag) => state.flags.includes(flag))) && <DocumentPuzzle mode="dates" />}
            {zone.id === "salle_audience" && showChoices && (state.flags.includes("enigme_cachets_resolue") || state.flags.includes("acte_notoriete")) && <DocumentPuzzle mode="cachets" />}

            {showChoices && scene.choices.length > 0 && (
              <div className="mt-4 border-t border-primary/15 pt-3" data-scene-choices>
                <div className="flex items-center gap-2">
                  <span className="h-px flex-1 bg-primary/15" aria-hidden="true" />
                  <span className="text-[9px] uppercase tracking-[0.2em] text-primary-readable">Que faites-vous ?</span>
                  <span className="h-px flex-1 bg-primary/15" aria-hidden="true" />
                </div>

                <div key={choicesKey} className="mt-2.5 flex flex-col gap-1.5">
                  {scene.choices.filter((choice) => isChoiceVisible(choice, {
                    inventory: state.inventory,
                    flags: state.flags,
                    discoveredZones: state.discoveredZones,
                    choiceHistory: state.choiceHistory,
                    currentZoneId: zone.id,
                    gameCompleted: state.gameCompleted,
                  }, gameMap)).map((choice, index) => {
                    const targetZone = choice.action === "goto_zone" && choice.target
                      ? gameMap.zones.find((zone) => zone.id === choice.target)
                      : undefined
                    const choiceItemMissing = Boolean(choice.requires_item && !hasItem(choice.requires_item))
                    const targetItemMissing = Boolean(targetZone?.requires_item && !hasItem(targetZone.requires_item))
                    const needsItem = choiceItemMissing || targetItemMissing
                    const missingItemId = choiceItemMissing
                      ? choice.requires_item
                      : targetItemMissing
                        ? targetZone?.requires_item
                        : undefined
                    const missingFlags = (choice.requires_flags ?? []).filter((flag) => !state.flags.includes(flag))
                    const alreadyChosen = Boolean(choice.once && state.choiceHistory.includes(choice.id ?? choice.text))
                    const requiredItemName = missingItemId
                      ? gameMap.items.find((item) => item.id === missingItemId)?.name ?? missingItemId
                      : null
                    const usedItemName = choice.requires_item
                      ? gameMap.items.find((item) => item.id === choice.requires_item)?.name ?? choice.requires_item
                      : targetZone?.requires_item
                        ? gameMap.items.find((item) => item.id === targetZone.requires_item)?.name ?? targetZone.requires_item
                        : null
                    const unavailableReason = needsItem
                      ? `Objet requis : ${requiredItemName}`
                      : missingFlags.length > 0
                        ? choice.hint ?? "Il vous manque encore un indice requis."
                        : alreadyChosen ? "Cette option a déjà été choisie." : null
                    const isUnavailable = Boolean(unavailableReason)
                    const hintId = `choice-hint-${zone.id}-${index}`
                    const Icon = choice.action === "goto_map" ? MapIcon : choice.action === "ending" ? DoorOpen : Compass

                    return (
                      <button
                        key={choice.id ?? `${choice.action}-${choice.target ?? "map"}-${index}`}
                        type="button"
                        data-choice
                        onClick={() => handleChoiceClick(choice)}
                        className={`animate-choice-${Math.min(index, 4)} group flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          isUnavailable
                            ? "border-accent-foreground/20 bg-accent text-accent-foreground/80"
                            : "border-primary/25 bg-accent text-primary-readable hover:border-primary/60 hover:bg-primary/[0.12] active:scale-[0.99]"
                        }`}
                        aria-disabled={isUnavailable}
                        aria-describedby={unavailableReason ? hintId : undefined}
                      >
                        <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${isUnavailable ? "border-accent-foreground/20 text-accent-foreground/60" : "border-primary/30 bg-primary/10 text-primary"}`} aria-hidden="true">
                          {isUnavailable ? <Lock size={13} /> : <Icon size={14} strokeWidth={1.8} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={`block font-serif text-sm leading-snug ${isUnavailable ? "text-accent-foreground/70" : "text-primary-readable"}`}>{choice.text}</span>
                          {unavailableReason ? (
                            <span id={hintId} className="mt-1 flex items-center gap-1 text-[11px] leading-relaxed text-destructive-foreground/85">
                              <Lock size={9} aria-hidden="true" /> {unavailableReason}
                            </span>
                          ) : usedItemName ? (
                            <span className="mt-1 flex items-center gap-1 text-[10px] uppercase tracking-wider text-primary-readable">
                              <KeyRound size={9} aria-hidden="true" /> Nécessite : {usedItemName}
                            </span>
                          ) : null}
                        </span>
                        {!isUnavailable && (
                          <ChevronRight size={16} className="mt-1.5 shrink-0 text-primary/35 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="hidden items-center justify-between gap-3 border-t border-primary/15 px-4 py-3 lg:flex" data-scene-panel-footer>
            <p className="text-[10px] uppercase tracking-[0.16em] text-primary-readable">Chaque indice reste noté</p>
            <button
              type="button"
              onClick={() => {
                audioService.playClick()
                dispatch({ type: "TOGGLE_JOURNAL" })
              }}
              className="flex min-h-11 items-center gap-1.5 rounded-lg border border-primary/20 px-3 text-[10px] uppercase tracking-[0.14em] text-primary-readable transition-colors hover:border-primary/45 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Journal de bord
              <ChevronRight size={12} aria-hidden="true" />
            </button>
          </div>
        </section>

        {scene.detailText && (
          <details
            className="scene-detail group mx-auto w-full overflow-hidden rounded-xl border border-primary/20 bg-accent/70 lg:col-start-1 lg:row-start-2"
            style={{ maxWidth: sceneWidthCap }}
            data-scene-detail
          >
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3 transition-colors hover:bg-primary/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary" aria-hidden="true">
                <Eye size={15} strokeWidth={1.7} />
              </span>
              <span className="min-w-0 flex-1 font-serif text-sm text-primary-readable">Prendre le temps d&apos;observer</span>
              <span className="hidden text-[9px] uppercase tracking-[0.16em] text-primary-readable sm:inline">Détail facultatif</span>
              <ChevronDown size={15} className="scene-detail-chevron shrink-0 text-primary/45" aria-hidden="true" />
            </summary>
            <p className="border-t border-primary/15 px-4 py-3 text-sm leading-relaxed text-accent-foreground/65 text-pretty">{scene.detailText}</p>
          </details>
        )}
      </div>
      {pendingEndingAction && portalRoot && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-accent/75 p-4 backdrop-blur-sm" role="alertdialog" aria-modal="true" aria-labelledby="ending-confirm-title" aria-describedby="ending-confirm-description">
          <div ref={endingDialogRef} tabIndex={-1} className="w-full max-w-md rounded-xl border border-primary/40 bg-accent/97 p-6 shadow-2xl">
            <p className="text-[10px] uppercase tracking-widest text-primary-readable">Décision irréversible</p>
            <h3 id="ending-confirm-title" className="mt-2 font-serif text-lg font-bold text-primary">Confirmer cette décision ?</h3>
            <p id="ending-confirm-description" className="mt-3 text-sm leading-relaxed text-accent-foreground/75">Cette décision déclenchera la fin de cette traversée. Vous pourrez rejouer ensuite, mais ce choix ne pourra pas être annulé dans cette partie.</p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button onClick={() => setPendingEndingAction(null)} className="min-h-11 rounded-md border border-primary/20 px-4 py-2.5 text-xs tracking-widest text-primary-readable uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">Revenir</button>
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
              {dialogText}
            </p>
            {dialogText && dialogText.length > 260 && state.journalEntries.some((entry) => entry.text === state.dialogText) && (
              <p className="mt-3 text-[10px] uppercase tracking-widest text-primary-readable">Détail long, à consulter dans le journal pour le retrouver</p>
            )}
            <button
              onClick={() => { audioService.playClick(); dispatch({ type: "HIDE_DIALOG" }) }}
              className="mt-5 min-h-11 w-full rounded-md border border-primary/30 px-4 py-2 text-xs tracking-widest text-primary-readable transition-all duration-200 hover:border-primary hover:text-primary uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
