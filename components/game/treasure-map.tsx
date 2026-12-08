"use client"

// =============================================
// Carte interactive : L'Île aux Secrets
// Brume sur zones verrouillées, légende, journal, progress badge
// =============================================

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import { useGame } from "@/lib/game-context"
import { gameMap } from "@/lib/game-data"
import { narrativeFlags } from "@/lib/flags"
import { getUnlockedMapLayers, type MapLayerId } from "@/lib/map-layers"
import { ZoneIcon } from "./zone-icon"
import { AudioControls } from "./audio-controls"
import { audioService } from "@/lib/audio-service"
import { selectProgress } from "@/lib/game-state/selectors"

interface TreasureMapProps {
  onOpenPause?: () => void
}

export function TreasureMap({ onOpenPause }: TreasureMapProps) {
  const { state, dispatch, isZoneUnlocked, isZoneDiscovered } = useGame()
  const [hoveredZone, setHoveredZone] = useState<string | null>(null)
  const [showHelp, setShowHelp] = useState(false)
  const [showLayers, setShowLayers] = useState(false)
  const [activeLayerIds, setActiveLayerIds] = useState<MapLayerId[]>([])
  const [hintZoneId, setHintZoneId] = useState<string | null>(null)
  const helpButtonRef = useRef<HTMLButtonElement>(null)
  const helpPanelRef = useRef<HTMLDivElement>(null)
  const layersButtonRef = useRef<HTMLButtonElement>(null)
  const layersPanelRef = useRef<HTMLDivElement>(null)

  const mapZones = gameMap.zones.filter((z) => z.coords.width && z.coords.width > 0)
  const discoveredMapZoneCount = state.discoveredZones.filter((zoneId) =>
    mapZones.some((zone) => zone.id === zoneId),
  ).length
  const progress = selectProgress(state)
  const totalProgress = progress.percent
  const unlockedLayers = getUnlockedMapLayers(state.cluesFound)
  const unlockedLayerKey = unlockedLayers.map((layer) => layer.id).join(",")

  const chapterObjectives: Record<string, { label: string; detail: string }> = {
    arrivee: {
      label: "Objectif · Première piste",
      detail: state.flags.includes("message_bouteille_lu") ? "Le message vous mène vers l'arbre creux." : "Explorez la plage et examinez ce qui a échoué sur le rivage.",
    },
    traces: {
      label: "Objectif · Traces d'Étienne",
      detail: state.flags.includes("initiales_dechiffrees") ? "Les initiales relient Étienne et Marie; comparez-les au médaillon." : "Cherchez l'arbre creux et comparez les initiales que vous y trouverez.",
    },
    coeur: {
      label: "Objectif · Cœur de l'île",
      detail: state.flags.includes("fresque_observee") ? "La fresque donne l'ordre du trajet jusqu'au village." : "Réunissez les fragments et observez les symboles anciens.",
    },
    verite: {
      label: "Objectif · Le sommet",
      detail: state.inventory.includes("medaillon") ? "Le médaillon réagit à la fissure du sommet." : "Retournez sur les traces du médaillon familial.",
    },
    consequences: {
      label: "Objectif · L'héritage",
      detail: "Votre journal conserve les conséquences de cette traversée.",
    },
  }
  const activeObjective = chapterObjectives[state.chapterId] ?? chapterObjectives.arrivee
  const evidenceFlags = narrativeFlags.filter((flag) => state.flags.includes(flag.id))

  const getZoneHint = (zoneId: string) => {
    const zone = gameMap.zones.find((candidate) => candidate.id === zoneId)
    const visits = state.visitCount[zoneId] ?? 0
    if (!zone?.hints?.length || visits < 2) return null
    const hintIndex = Math.min(visits - 2, zone.hints.length - 1)
    return { text: zone.hints[hintIndex], level: hintIndex + 1, total: zone.hints.length }
  }

  // Échap ferme le panneau d'aide. Les autres raccourcis (J, M, Échap → pause)
  // sont gérés globalement dans GameApp pour éviter les doubles déclenchements.
  useEffect(() => {
    audioService.playMusic("onboarding-voyage")
    return () => audioService.stopMusic()
  }, [])

  useEffect(() => {
    if (!showHelp) return
    helpPanelRef.current?.querySelector<HTMLElement>("button")?.focus()
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopPropagation()
        setShowHelp(false)
        helpButtonRef.current?.focus()
      }
    }
    window.addEventListener("keydown", handleKeyDown, true)
    return () => window.removeEventListener("keydown", handleKeyDown, true)
  }, [showHelp])

  // Chaque nouveau fragment active son calque, sans retirer ceux déjà ouverts.
  useEffect(() => {
    const unlockedIds = getUnlockedMapLayers(state.cluesFound).map((layer) => layer.id)
    setActiveLayerIds((current) => {
      const next = current.filter((id) => unlockedIds.includes(id))
      for (const id of unlockedIds) if (!next.includes(id)) next.push(id)
      return next
    })
    // La clé suffit : elle ne change que lorsqu'un calque est débloqué.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unlockedLayerKey])

  useEffect(() => {
    if (!showLayers) return
    layersPanelRef.current?.querySelector<HTMLInputElement>("input")?.focus()
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        e.stopPropagation()
        setShowLayers(false)
        layersButtonRef.current?.focus()
      }
    }
    window.addEventListener("keydown", handleKeyDown, true)
    return () => window.removeEventListener("keydown", handleKeyDown, true)
  }, [showLayers])

  const toggleLayer = (layerId: MapLayerId) => {
    audioService.playClick()
    setActiveLayerIds((current) =>
      current.includes(layerId)
        ? current.filter((id) => id !== layerId)
        : [...current, layerId],
    )
  }

  const handleZoneClick = (zoneId: string) => {
    if (isZoneUnlocked(zoneId)) {
      // Le son de transition est joué par GameApp au changement de vue
      dispatch({ type: "NAVIGATE_TO_ZONE", payload: zoneId })
    } else {
      audioService.playError()
      const zone = gameMap.zones.find((z) => z.id === zoneId)
      const message = zone?.requires_item
        ? `Zone verrouillée, il vous faut : ${gameMap.items.find((i) => i.id === zone.requires_item)?.name ?? "un objet spécial"}`
        : "Cette zone n'est pas encore révélée. Suivez les traces de l'île avant d'y retourner."
      dispatch({ type: "SHOW_NOTIFICATION", payload: message })
      setTimeout(() => dispatch({ type: "HIDE_NOTIFICATION" }), 3500)
    }
  }

  return (
    <div className="fixed inset-0 flex flex-col bg-accent">
      {/* Header */}
      <header className="relative z-20 flex items-center justify-between border-b border-primary/20 bg-accent/95 px-4 py-3 backdrop-blur-sm">
        {/* Home */}
        <button
          onClick={() => { audioService.playClick(); dispatch({ type: "NAVIGATE_TO_TITLE" }) }}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-primary/55 transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Retour à l'écran titre"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </button>

        <div className="flex min-w-0 flex-col items-center gap-0.5">
          <h1 className="whitespace-nowrap font-serif text-sm font-bold tracking-wider text-primary sm:text-base">{gameMap.name}</h1>
          <p className="text-[10px] tracking-widest text-primary-readable uppercase sm:text-[11px]">{totalProgress}% exploré</p>
        </div>

        {/* Right controls */}
        <div className="flex shrink-0 items-center gap-1">
          {/* Journal button */}
          <button
            onClick={() => { audioService.playClick(); dispatch({ type: "TOGGLE_JOURNAL" }) }}
            className="flex h-11 w-11 items-center justify-center rounded-md text-primary/55 transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Journal de bord"
            title="Journal (J)"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </button>
          {/* Audio */}
          <AudioControls />
          {/* Pause */}
          <button
            onClick={() => { audioService.playClick(); onOpenPause?.() }}
            className="flex h-11 w-11 items-center justify-center rounded-md text-primary/55 transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Ouvrir le menu pause"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          </button>
          {/* Help */}
          <button
            ref={helpButtonRef}
            onClick={() => { audioService.playClick(); setShowLayers(false); setShowHelp(!showHelp) }}
            className="flex h-11 w-11 items-center justify-center rounded-md text-primary/55 transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Aide"
            aria-expanded={showHelp}
            aria-controls={showHelp ? "map-help-panel" : undefined}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </button>
        </div>
      </header>

      {/* Current chapter objective */}
      <section
        className="relative z-10 flex items-center gap-3 border-b border-primary/10 bg-accent/90 px-4 py-2.5 backdrop-blur-sm"
        aria-label="Objectif actuel"
      >
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-primary/35 bg-primary/10 text-primary" aria-hidden="true">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 3v18M3 12h18" />
            <circle cx="12" cy="12" r="8" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] font-bold uppercase tracking-widest text-primary-readable sm:text-[11px]">{activeObjective.label}</p>
          <p className="line-clamp-2 text-[11px] text-accent-foreground/55 sm:text-xs">{activeObjective.detail}</p>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-3">
          <div role="progressbar" aria-label="Progression de l'aventure" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent} className="hidden items-center gap-2 sm:flex">
            <div className="h-1.5 w-12 overflow-hidden rounded-full bg-primary/15" aria-hidden="true">
              <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${progress.percent}%` }} />
            </div>
            <span className="text-[10px] text-primary-readable">{progress.percent}%</span>
          </div>
          {state.chapterId === "verite" && evidenceFlags.length > 0 && (
            <details className="shrink-0 text-[10px] text-primary-readable">
              <summary className="flex min-h-11 cursor-pointer list-none items-center rounded border border-primary/20 px-2 py-1 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:min-h-0">
                Preuves ({evidenceFlags.length})
              </summary>
              <ul className="absolute right-4 top-full z-20 mt-1 w-64 space-y-1 rounded-md border border-primary/25 bg-accent/95 p-3 shadow-xl backdrop-blur-sm">
                {evidenceFlags.map((flag) => <li key={flag.id} className="text-[11px] text-accent-foreground/70">{flag.label}</li>)}
              </ul>
            </details>
          )}
        </div>
      </section>

      {/* Notification */}
      {state.notificationText && (
        <div className="relative z-10 border-b border-primary/10 bg-primary/10">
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

      {/* Zone chips for small screens: the map markers are too small for fingers */}
      <nav
        className="relative z-10 flex gap-2 overflow-x-auto border-b border-primary/10 bg-accent/90 px-3 py-2 sm:hidden"
        aria-label="Destinations"
      >
        {mapZones
          .filter((zone) => isZoneUnlocked(zone.id) || isZoneDiscovered(zone.id) || Boolean(zone.requires_item))
          .map((zone) => {
          const unlocked = isZoneUnlocked(zone.id)
          const discovered = isZoneDiscovered(zone.id)
          const secretUnknown = !unlocked && !discovered && !zone.requires_item
          const displayName = secretUnknown ? "Lieu non identifié" : zone.name
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => handleZoneClick(zone.id)}
              aria-label={`${displayName}${unlocked ? "" : " (verrouillé)"}${discovered ? " (visité)" : ""}`}
              className={`min-h-11 shrink-0 rounded-full border px-3 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                unlocked
                  ? discovered
                    ? "border-primary/60 bg-primary/20 text-primary-readable"
                    : "border-primary/40 bg-primary/10 text-primary-readable"
                  : "border-accent-foreground/15 text-accent-foreground/40"
              }`}
            >
              {displayName}
            </button>
          )
        })}
      </nav>

      {/* Help panel */}
      {showHelp && (
        <div
          ref={helpPanelRef}
          id="map-help-panel"
          className="absolute top-14 right-4 z-30 max-w-64 animate-fade-in rounded-lg border border-primary/30 bg-accent/95 p-4 shadow-xl backdrop-blur-sm"
          role="dialog"
          aria-label="Comment jouer"
        >
          <h2 className="font-serif text-xs font-bold text-primary mb-2">Comment jouer</h2>
          <ul className="space-y-1.5 text-xs leading-relaxed text-accent-foreground/70">
            <li>Cliquez sur un marqueur <span className="text-primary font-medium">doré</span> pour visiter une zone.</li>
            <li>Les marqueurs <span className="text-accent-foreground/40">sombres</span> nécessitent un objet spécial.</li>
            <li>Collectez des objets pour débloquer de nouvelles zones.</li>
            <li>Appuyez sur <kbd className="text-[10px] border border-primary/30 rounded px-1">J</kbd> pour ouvrir le journal.</li>
          </ul>
          <button
            onClick={() => {
              audioService.playClick()
              setShowHelp(false)
              helpButtonRef.current?.focus()
            }}
            className="mt-3 flex min-h-11 items-center text-xs text-primary/50 hover:text-primary transition-colors"
          >
            Fermer
          </button>
        </div>
      )}

      {/* Map */}
      <div className="relative flex-1 overflow-hidden">
        <Image
          src={gameMap.background}
          alt="Carte de l'île aux Secrets"
          fill
          className="object-cover"
          priority
        />

        {/* Calques superposés : tracé d'origine et corrections retrouvées */}
        {unlockedLayers.length > 0 && (
          <svg
            className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            data-map-overlays
          >
            {unlockedLayers.filter((layer) => activeLayerIds.includes(layer.id)).map((layer) => (
              <g
                key={layer.id}
                data-map-layer={layer.id}
                className="animate-layer-draw"
                style={{ color: layer.color }}
              >
                <path
                  d={layer.path}
                  fill="none"
                  stroke="oklch(0.97 0.02 85 / 0.6)"
                  strokeWidth={layer.strokeWidth + 3}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={layer.path}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={layer.strokeWidth}
                  strokeDasharray={layer.dashArray}
                  strokeLinecap="round"
                  pathLength={1}
                  vectorEffect="non-scaling-stroke"
                />
                {(layer.secondaryPaths ?? []).map((path, index) => (
                  <g key={`${layer.id}-secondary-${index}`}>
                    <path
                      d={path}
                      fill="none"
                      stroke="oklch(0.97 0.02 85 / 0.6)"
                      strokeWidth={layer.strokeWidth + 3}
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />
                    <path
                      d={path}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={layer.strokeWidth}
                      strokeDasharray={layer.dashArray}
                      strokeLinecap="round"
                      pathLength={1}
                      vectorEffect="non-scaling-stroke"
                    />
                  </g>
                ))}
              </g>
            ))}
          </svg>
        )}

        {/* Zone markers */}
        {mapZones.map((zone) => {
          const unlocked = isZoneUnlocked(zone.id)
          const discovered = isZoneDiscovered(zone.id)
          const isHovered = hoveredZone === zone.id
          const isLastVisited = state.discoveredZones[state.discoveredZones.length - 1] === zone.id
          const secretUnknown = !unlocked && !discovered && !zone.requires_item
          const displayName = secretUnknown ? "Lieu non identifié" : zone.name
          const displayDescription = secretUnknown ? "Cette piste reste à découvrir." : zone.description

          return (
            <div key={zone.id}>
              {/* Ink stain for locked zones, smaller than the old fog blob */}
              {!unlocked && (
                <div
                  className="pointer-events-none absolute z-0 -translate-x-1/2 -translate-y-1/2 rounded-full animate-fog-pulse"
                  style={{
                    left: `${zone.coords.x}%`,
                    top: `${zone.coords.y}%`,
                    width: 92,
                    height: 92,
                    background: "radial-gradient(circle, oklch(0.08 0.03 260 / 0.62), transparent 70%)",
                  }}
                  aria-hidden="true"
                />
              )}

              {/* Map unlock ring animation when just discovered */}
              {isLastVisited && discovered && (
                <div
                  className="pointer-events-none absolute animate-map-unlock"
                  style={{
                    left: `${zone.coords.x}%`,
                    top: `${zone.coords.y}%`,
                    width: 64,
                    height: 64,
                    border: "2px solid oklch(0.65 0.14 75 / 0.6)",
                    borderRadius: "50%",
                  }}
                  aria-hidden="true"
                />
              )}

              {/* Marker button : large zone hit area, compact visual medallion */}
              <button
                onClick={() => handleZoneClick(zone.id)}
                onMouseEnter={() => setHoveredZone(zone.id)}
                onMouseLeave={() => setHoveredZone(null)}
                onFocus={() => setHoveredZone(zone.id)}
                onBlur={() => setHoveredZone(null)}
                data-map-marker={zone.id}
                className="group absolute z-10 flex h-12 w-12 items-center justify-center rounded-full focus-visible:outline-none"
                style={{
                  left: `${zone.coords.x}%`,
                  top: `${zone.coords.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
                aria-label={`${displayName}${!unlocked ? " (verrouillé)" : ""}${discovered ? " (visité)" : ""}${isLastVisited ? " (dernière visite)" : ""}`}
                aria-pressed={discovered}
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-md transition-all duration-300 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-primary group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-accent/50 ${
                    unlocked
                      ? discovered
                        ? isLastVisited
                          ? "border-primary bg-primary/35 ring-2 ring-primary/40 ring-offset-2 ring-offset-accent/50"
                          : "border-primary/60 bg-accent/75 group-hover:bg-primary/25"
                        : "animate-glow-pulse border-primary bg-accent/70 group-hover:bg-primary/35"
                      : "border-secondary-foreground/25 bg-accent/55 opacity-60"
                  }`}
                >
                  <ZoneIcon zoneId={zone.id} unlocked={unlocked} discovered={discovered} />
                </span>
              </button>

              {(() => {
                const hint = getZoneHint(zone.id)
                if (!hint) return null
                const isHintVisible = hintZoneId === zone.id
                return (
                  <button
                    type="button"
                    onClick={() => { audioService.playClick(); setHintZoneId(isHintVisible ? null : zone.id) }}
                    className="absolute z-20 flex h-7 min-w-7 items-center justify-center rounded-full border border-primary/60 bg-accent/95 px-1 text-[9px] font-bold text-primary shadow-md transition-transform before:absolute before:-inset-2 before:rounded-full before:content-[''] hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    style={{ left: `calc(${zone.coords.x}% + 24px)`, top: `calc(${zone.coords.y}% - 24px)` }}
                    aria-label={`Indice niveau ${hint.level} sur ${hint.total} pour ${zone.name}`}
                    aria-expanded={isHintVisible}
                  >
                    ?
                  </button>
                )
              })()}

              {hintZoneId === zone.id && getZoneHint(zone.id) && (
                <div
                  className="absolute z-30 w-52 -translate-x-1/2 -translate-y-full rounded-lg border border-primary/35 bg-accent/95 p-3 shadow-xl backdrop-blur-sm"
                  style={{ left: `${zone.coords.x}%`, top: `calc(${zone.coords.y}% - 36px)`, transform: "translate(-50%, -100%)" }}
                  role="status"
                  aria-live="polite"
                >
                  <p className="mb-1 text-[9px] font-bold uppercase tracking-widest text-primary-readable">Indice {getZoneHint(zone.id)?.level}/{getZoneHint(zone.id)?.total}</p>
                  <p className="text-[11px] leading-relaxed text-accent-foreground/80">{getZoneHint(zone.id)?.text}</p>
                </div>
              )}

              {/* Tooltip */}
              {isHovered && (
                <div
                  className="pointer-events-none absolute z-20 max-w-[14rem] animate-fade-in rounded-md border border-primary/35 bg-accent/95 px-3 py-2 text-center shadow-xl backdrop-blur-sm"
                  style={{
                    left: `${zone.coords.x}%`,
                    top: `calc(${zone.coords.y}% - 32px)`,
                    transform: "translate(-50%, -100%)",
                  }}
                  role="tooltip"
                >
                  <p className="font-serif text-xs font-bold text-primary">{displayName}</p>
                  {displayDescription && (
                    <p className="text-[10px] text-accent-foreground/55">{displayDescription}</p>
                  )}
                  {!unlocked && (
                    <p className="text-[10px] text-destructive/80">
                      {zone.requires_item
                        ? `Nécessite : ${gameMap.items.find((i) => i.id === zone.requires_item)?.name ?? "objet"}`
                        : secretUnknown ? "Piste non révélée" : "Verrouillé"}
                    </p>
                  )}
                  {discovered && (
                    <p className="text-[10px] text-primary/50">Visité</p>
                  )}
                </div>
              )}
            </div>
          )
        })}

        {/* Legend */}
        <div className="absolute bottom-2 right-2 z-20 hidden flex-col gap-1 rounded-md border border-primary/20 bg-accent/80 px-3 py-2 text-[10px] backdrop-blur-sm sm:flex" aria-label="Légende">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full border-2 border-primary bg-primary/30" aria-hidden="true" />
            <span className="text-accent-foreground/50">Accessible</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full border-2 border-primary/60 bg-primary/20" aria-hidden="true" />
            <span className="text-accent-foreground/50">Visité</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full border border-accent-foreground/25 bg-accent/40 opacity-50" aria-hidden="true" />
            <span className="text-accent-foreground/50">Verrouillé</span>
          </div>
        </div>

        {/* Calques de la carte */}
        <button
          ref={layersButtonRef}
          type="button"
          data-map-layers-button
          onClick={() => {
            audioService.playClick()
            setShowHelp(false)
            setShowLayers((open) => !open)
          }}
          className="absolute bottom-3 left-2 z-20 flex min-h-11 items-center gap-2 rounded-md border border-primary/30 bg-accent/90 px-3 text-xs font-medium text-primary/80 shadow-lg backdrop-blur-sm transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:bottom-4 sm:left-3"
          aria-label="Calques de la carte"
          aria-expanded={showLayers}
          aria-controls={showLayers ? "map-layers-panel" : undefined}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M12 2 2 7l10 5 10-5-10-5Z" />
            <path d="m2 17 10 5 10-5" />
            <path d="m2 12 10 5 10-5" />
          </svg>
          <span>Calques</span>
          {unlockedLayers.length > 0 && (
            <span className="rounded-full bg-primary/20 px-1.5 text-[10px] leading-4 text-primary">{unlockedLayers.length}</span>
          )}
        </button>

        {showLayers && (
          <div
            ref={layersPanelRef}
            id="map-layers-panel"
            data-map-layers-panel
            role="dialog"
            aria-label="Calques de la carte"
            className="absolute bottom-16 left-2 right-2 z-30 max-h-[65%] animate-fade-in overflow-y-auto rounded-lg border border-primary/30 bg-accent/95 p-3 shadow-xl backdrop-blur-sm sm:left-auto sm:right-3 sm:w-96"
          >
            <div className="mb-2 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-serif text-sm font-bold text-primary">Calques de la carte</h2>
                <p className="text-[10px] leading-relaxed text-accent-foreground/55">
                  Superposez le tracé d'origine et les corrections retrouvées.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioService.playClick()
                  setShowLayers(false)
                  layersButtonRef.current?.focus()
                }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded text-primary/55 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label="Fermer les calques"
              >
                ×
              </button>
            </div>

            {unlockedLayers.length === 0 ? (
              <p className="text-xs leading-relaxed text-accent-foreground/65">
                Aucun calque retrouvé. Les fragments de cartes corrigées se cachent dans les lieux secondaires de l'île.
              </p>
            ) : (
              <fieldset className="space-y-2">
                <legend className="sr-only">Calques disponibles</legend>
                {unlockedLayers.map((layer) => {
                  const active = activeLayerIds.includes(layer.id)
                  return (
                    <label
                      key={layer.id}
                      className="flex cursor-pointer items-start gap-2.5 rounded-md border border-primary/15 p-2 transition-colors hover:bg-primary/5"
                    >
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() => toggleLayer(layer.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                      />
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: layer.color }}
                            aria-hidden="true"
                          />
                          <span className="text-xs font-medium text-primary/85">{layer.label}</span>
                        </span>
                        <span className="mt-0.5 block text-[10px] leading-relaxed text-accent-foreground/55">
                          {layer.description}
                        </span>
                      </span>
                    </label>
                  )
                })}
              </fieldset>
            )}
          </div>
        )}
      </div>

      {/* Progress footer */}
      <div className="relative z-20 border-t border-primary/20 bg-accent/95 px-4 py-2 backdrop-blur-sm pb-[env(safe-area-inset-bottom)]">
        <div className="mb-1.5 h-1 w-full overflow-hidden rounded-full bg-primary/10">
          <div
            className="h-full rounded-full bg-primary/55 transition-all duration-700"
            style={{ width: `${totalProgress}%` }}
            role="progressbar"
            aria-valuenow={totalProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progression : ${totalProgress}%`}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] tracking-wider text-primary-readable uppercase">
            {discoveredMapZoneCount}/{mapZones.length} zones
          </span>
          <span className="text-[10px] tracking-widest text-primary-readable uppercase">
            {totalProgress}%
          </span>
          <span className="text-[10px] tracking-wider text-primary-readable uppercase">
            {state.inventory.length}/{gameMap.items.length} objets
          </span>
        </div>
      </div>
    </div>
  )
}
