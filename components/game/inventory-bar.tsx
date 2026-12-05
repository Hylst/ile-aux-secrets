"use client"

// =============================================
// Barre d'inventaire : objets collectés
// Icônes, lore, badge de clé, progress bar
// =============================================

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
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

  if (state.inventory.length === 0) return null

  const selectedItemData = selectedItem ? getItem(selectedItem) : null
  const progress = Math.round((state.inventory.length / gameMap.items.length) * 100)

  const handleItemClick = (itemId: string) => {
    if (selectedItem === itemId) {
      audioService.playClick()
      setSelectedItem(null)
      setShowLore(false)
    } else {
      audioService.playDialog()
      setSelectedItem(itemId)
      setShowLore(false)
    }
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40">
      {/* Item info popup */}
      {selectedItemData && (
        <div className="mx-3 mb-2 animate-fade-in rounded-xl border border-primary/30 bg-accent/97 p-3 shadow-xl backdrop-blur-sm">
          <div className="flex items-start gap-3">
            <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg border border-primary/30 shadow-md">
              <Image src={selectedItemData.icon} alt={selectedItemData.name} fill className="object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-serif text-sm font-bold text-primary">{selectedItemData.name}</h4>
                {selectedItemData.usable_in && (
                  <span className="rounded-full border border-primary/30 px-1.5 py-0.5 text-[9px] tracking-widest text-primary/50 uppercase">
                    utilisable
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-accent-foreground/70">
                {selectedItemData.description}
              </p>
              {selectedItemData.lore && (
                <button
                  onClick={() => { audioService.playClick(); setShowLore(!showLore) }}
                  className="mt-1.5 flex min-h-11 items-center gap-1 text-[10px] tracking-wider text-primary/45 uppercase transition-colors hover:text-primary focus-visible:outline-none sm:min-h-0"
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                  </svg>
                  {showLore ? "Masquer" : "Lire le journal"}
                </button>
              )}
              {showLore && selectedItemData.lore && (
                <p className="mt-2 text-xs leading-relaxed text-accent-foreground/60 italic animate-fade-in border-l-2 border-primary/20 pl-2 text-pretty">
                  {selectedItemData.lore}
                </p>
              )}
            </div>
            <button
              onClick={() => { audioService.playClick(); setSelectedItem(null); setShowLore(false) }}
              className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-accent-foreground/35 transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="Fermer"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Bar */}
      <div className="border-t border-primary/20 bg-accent/92 backdrop-blur-sm pb-[env(safe-area-inset-bottom)]">
        {/* Toggle header */}
        <button
          onClick={() => { audioService.playClick(); setIsExpanded(!isExpanded) }}
          className="flex min-h-11 w-full items-center justify-between px-4 py-2 text-xs text-primary/55 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-expanded={isExpanded}
          aria-label={`Inventaire : ${state.inventory.length} objet${state.inventory.length > 1 ? "s" : ""}`}
        >
          <div className="flex items-center gap-2">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
            </svg>
            <span className="tracking-widest uppercase">
              Inventaire
            </span>
            {/* Badge count */}
            <span className="flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary/25 px-1 text-[9px] font-bold text-primary">
              {state.inventory.length}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Mini progress */}
            <div className="hidden sm:flex items-center gap-1.5">
              <div className="w-16 h-0.5 overflow-hidden rounded-full bg-primary/10">
                <div className="h-full bg-primary/40 transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-[9px] text-primary/35">{progress}%</span>
            </div>

            <svg
              width="10" height="10" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2"
              className={`transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
              aria-hidden="true"
            >
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </div>
        </button>

        {/* Items grid */}
        {isExpanded && (
          <div className="flex flex-wrap justify-center gap-2 px-4 pb-3 pt-1 animate-fade-in">
            {state.inventory.map((itemId) => {
              const item = getItem(itemId)
              if (!item) return null
              const isSelected = selectedItem === itemId
              const isHighlighted = highlightedItem === itemId
              const isKey = ["cle_rouillee", "medaillon", "carte_montagne"].includes(itemId)

              return (
                <button
                  key={itemId}
                  onClick={() => handleItemClick(itemId)}
                  className={`relative h-13 w-13 h-[52px] w-[52px] overflow-hidden rounded-lg border-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isHighlighted
                      ? "border-primary shadow-[0_0_20px_rgba(180,140,60,0.75)] animate-pulse-pop scale-110"
                      : isSelected
                      ? "border-primary shadow-[0_0_12px_rgba(180,140,60,0.45)] scale-105"
                      : "border-primary/30 hover:border-primary/65 hover:scale-105"
                  }`}
                  title={item.name}
                  aria-label={`Objet : ${item.name}${isSelected ? " (sélectionné)" : ""}`}
                  aria-pressed={isSelected}
                >
                  <Image src={item.icon} alt={item.name} fill className="object-cover" />

                  {/* Shimmer on highlight */}
                  {isHighlighted && (
                    <span className="absolute inset-0 rounded-lg animate-shimmer" aria-hidden="true" />
                  )}

                  {/* Key badge indicator */}
                  {isKey && !isHighlighted && (
                    <div className="absolute bottom-0 right-0 flex h-3.5 w-3.5 items-center justify-center rounded-tl-md bg-primary/80" aria-hidden="true">
                      <svg width="6" height="6" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                        <circle cx="7.5" cy="15.5" r="5.5" /><path d="M21 2l-9.6 9.6" />
                      </svg>
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
