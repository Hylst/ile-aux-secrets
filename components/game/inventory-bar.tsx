"use client"

// =============================================
// Barre d'inventaire : objets collectés
// Dock discret, aperçu des objets, lore et progression
// =============================================

import { useCallback, useState, useEffect, useRef } from "react"
import Image from "next/image"
import { ChevronDown, Image as ImageIcon, ScrollText, X } from "lucide-react"
import { useGame } from "@/lib/game-context"
import { gameMap } from "@/lib/game-data"
import { audioService } from "@/lib/audio-service"

export function InventoryBar() {
  const { state, getItem } = useGame()
  const [selectedItem, setSelectedItem] = useState<string | null>(null)
  const [showLore, setShowLore] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [highlightedItem, setHighlightedItem] = useState<string | null>(null)
  const prevCountRef = useRef(state.inventory.length)
  const openerRef = useRef<HTMLElement | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const closeItem = useCallback(() => {
    setSelectedItem(null)
    setShowLore(false)
    requestAnimationFrame(() => openerRef.current?.focus())
  }, [])

  // Auto-ouvrir + surligner sur nouvel objet
  useEffect(() => {
    const prev = prevCountRef.current
    const curr = state.inventory.length
    if (curr > prev) {
      // La barre reste un HUD discret : l'objet est signalé dans la scène,
      // le joueur ouvre l'inventaire quand il le souhaite.
      const newItem = state.inventory[curr - 1]
      setHighlightedItem(newItem)
      const t = setTimeout(() => setHighlightedItem(null), 2800)
      prevCountRef.current = curr
      return () => clearTimeout(t)
    }
    prevCountRef.current = curr
  }, [state.inventory])

  useEffect(() => {
    if (!selectedItem) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      event.stopPropagation()
      closeItem()
    }
    document.addEventListener("keydown", onKeyDown, true)
    panelRef.current?.querySelector<HTMLElement>('button[aria-label="Fermer la fiche de l’objet"]')?.focus()
    return () => document.removeEventListener("keydown", onKeyDown, true)
  }, [selectedItem, closeItem])

  if (state.inventory.length === 0) return null

  const selectedItemData = selectedItem ? getItem(selectedItem) : null
  const progress = Math.round((state.inventory.length / gameMap.items.length) * 100)
  const previewItems = state.inventory.slice(0, 6)

  const handleItemClick = (itemId: string, opener?: HTMLElement) => {
    if (selectedItem === itemId) {
      audioService.playClick()
      setSelectedItem(null)
      setShowLore(false)
      requestAnimationFrame(() => openerRef.current?.focus())
    } else {
      audioService.playDialog()
      openerRef.current = opener ?? null
      setSelectedItem(itemId)
      setShowLore(false)
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex flex-col items-center px-3 pb-[env(safe-area-inset-bottom)]" data-inventory-dock>
      {selectedItemData && (
        <div
          ref={panelRef}
          role="region"
          aria-label={`Fiche de ${selectedItemData.name}`}
          className="mb-2 w-full max-w-3xl animate-fade-in rounded-xl border border-primary/30 bg-accent/97 p-3 shadow-xl backdrop-blur-sm"
        >
          <div className="flex items-start gap-3">
            <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg border border-primary/30 shadow-md">
              <Image src={selectedItemData.icon} alt={selectedItemData.name} fill className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-serif text-sm font-bold text-primary">{selectedItemData.name}</h4>
                {selectedItemData.usable_in && (
                  <span className="rounded-full border border-primary/30 px-1.5 py-0.5 text-[9px] uppercase tracking-widest text-primary/50">
                    utilisable
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-accent-foreground/70">
                {selectedItemData.description}
              </p>
              {selectedItemData.lore && (
                <button
                  onClick={() => {
                    audioService.playClick()
                    setShowLore(!showLore)
                  }}
                  className="mt-1.5 flex min-h-11 items-center gap-1 text-[10px] uppercase tracking-wider text-primary/45 transition-colors hover:text-primary focus-visible:outline-none sm:min-h-0"
                >
                  <ScrollText size={11} aria-hidden="true" />
                  {showLore ? "Masquer" : "Lire le journal"}
                </button>
              )}
              {showLore && selectedItemData.lore && (
                <p className="mt-2 animate-fade-in border-l-2 border-primary/20 pl-2 text-xs italic leading-relaxed text-accent-foreground/60 text-pretty">
                  {selectedItemData.lore}
                </p>
              )}
            </div>
            <button
              onClick={() => {
                audioService.playClick()
                closeItem()
              }}
              className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-accent-foreground/35 transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="Fermer la fiche de l’objet"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div className="w-full max-w-3xl overflow-hidden rounded-t-xl border border-b-0 border-primary/25 bg-accent/95 shadow-[0_-12px_30px_-18px_rgba(0,0,0,0.9)] backdrop-blur-md">
        <button
          onClick={() => {
            audioService.playClick()
            setIsExpanded(!isExpanded)
          }}
          className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2 text-xs text-primary/55 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-expanded={isExpanded}
          aria-label={`Inventaire : ${state.inventory.length} objet${state.inventory.length > 1 ? "s" : ""} sur ${gameMap.items.length}, ${progress} pour cent`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 7h16v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
                <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <path d="M4 12h16" />
              </svg>
            </span>
            <span className="truncate uppercase tracking-[0.18em]">Inventaire</span>
            <span className="flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary/25 px-1 text-[9px] font-bold text-primary">
              {state.inventory.length}
            </span>
            <span className="hidden items-center gap-1 sm:flex" aria-hidden="true">
              {previewItems.map((itemId) => {
                const item = getItem(itemId)
                if (!item) return null
                return (
                  <span key={itemId} className="relative h-6 w-6 overflow-hidden rounded border border-primary/20">
                    <Image src={item.icon} alt="" fill className="object-cover" />
                  </span>
                )
              })}
              {state.inventory.length > previewItems.length && (
                <span className="text-[9px] text-primary/40">+{state.inventory.length - previewItems.length}</span>
              )}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <div className="hidden items-center gap-1.5 sm:flex">
              <div className="h-0.5 w-16 overflow-hidden rounded-full bg-primary/10">
                <div className="h-full bg-primary/40 transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-[9px] text-primary/35">{progress}%</span>
            </div>
            <span className="font-mono text-[10px] text-primary/40">
              {state.inventory.length}/{gameMap.items.length}
            </span>
            <ChevronDown
              size={13}
              className={`text-primary/45 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </div>
        </button>

        {isExpanded && (
          <div className="max-h-[45vh] animate-fade-in overflow-y-auto border-t border-primary/10 px-4 pb-3 pt-2 game-scroll">
            <div className="flex flex-wrap justify-center gap-2">
              {state.inventory.map((itemId) => {
                const item = getItem(itemId)
                if (!item) return null
                const isSelected = selectedItem === itemId
                const isHighlighted = highlightedItem === itemId
                const isKey = ["cle_rouillee", "medaillon", "carte_montagne"].includes(itemId)

                return (
                  <button
                    key={itemId}
                    onClick={(event) => handleItemClick(itemId, event.currentTarget)}
                    className={`relative h-[52px] w-[52px] overflow-hidden rounded-lg border-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isHighlighted
                        ? "animate-pulse-pop scale-110 border-primary shadow-[0_0_20px_rgba(180,140,60,0.75)]"
                        : isSelected
                          ? "scale-105 border-primary shadow-[0_0_12px_rgba(180,140,60,0.45)]"
                          : "border-primary/30 hover:scale-105 hover:border-primary/65"
                    }`}
                    title={item.name}
                    aria-label={`Objet : ${item.name}${isSelected ? " (sélectionné)" : ""}`}
                    aria-pressed={isSelected}
                  >
                    <Image src={item.icon} alt={item.name} fill className="object-cover" />

                    {isHighlighted && <span className="absolute inset-0 animate-shimmer rounded-lg" aria-hidden="true" />}

                    {isKey && !isHighlighted && (
                      <div className="absolute bottom-0 right-0 flex h-3.5 w-3.5 items-center justify-center rounded-tl-md bg-primary/80" aria-hidden="true">
                        <svg width="6" height="6" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                          <circle cx="7.5" cy="15.5" r="5.5" />
                          <path d="M21 2l-9.6 9.6" />
                        </svg>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
            <p className="mt-2 flex items-center justify-center gap-1.5 text-[10px] text-primary/30">
              <ImageIcon size={10} aria-hidden="true" />
              Touchez un objet pour lire sa fiche.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
