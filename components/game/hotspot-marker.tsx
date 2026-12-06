"use client"

// =============================================
// Medaillon de hotspot : icone, halo, etat
// Remplace les rectangles flous par un point
// de repere lisible au doigt et au clavier.
// =============================================

import {
  Anchor,
  Armchair,
  Beer,
  Bell,
  BookOpen,
  Check,
  Compass,
  DoorOpen,
  Flame,
  Footprints,
  Gem,
  Image as ImageIcon,
  Landmark,
  Lock,
  Map,
  NotebookPen,
  Package,
  PackageOpen,
  Radio,
  ScrollText,
  Search,
  Shell,
  Ship,
  Shirt,
  Skull,
  Sparkles,
  Telescope,
  TreeDeciduous,
  TreePine,
  UserRound,
  UtensilsCrossed,
  Waves,
  Wine,
  type LucideIcon,
} from "lucide-react"
import type { Hotspot } from "@/lib/game-data"

const ICONS: Record<string, LucideIcon> = {
  ancre_etienne: Anchor,
  approche_crane: Skull,
  arbre_creux: TreePine,
  arbre_grave: TreeDeciduous,
  autel_maree: Landmark,
  banc_deplace: Armchair,
  bassin_lucioles: Sparkles,
  bougie_dernier_veilleur: Flame,
  bouteille: Wine,
  caisse: PackageOpen,
  carnet_observatoire: NotebookPen,
  carte_routes: Map,
  carte_station: Map,
  cloche_immergee: Bell,
  coffre_sable: Package,
  coquillage_poli: Shell,
  console_radio: Radio,
  cristaux: Gem,
  cristaux_bleus: Gem,
  disque_marees: Compass,
  empreintes_crique: Footprints,
  entree_secrete: DoorOpen,
  epave: Ship,
  fil_bleu: Shirt,
  foulard_bleu: Shirt,
  fresque: ImageIcon,
  inscription_veilleur: ScrollText,
  inscriptions: ScrollText,
  journal_bord: BookOpen,
  journal_comptoir: BookOpen,
  lanterne_crique: Flame,
  lanterne_lagune: Flame,
  lanternes_maree: Flame,
  lentille_phare: Sparkles,
  pierre_souvenir: Gem,
  porte_noyee: DoorOpen,
  puits: Waves,
  registre_veilleurs: BookOpen,
  table_cartographe: Map,
  taverne: Beer,
  telescope_cabane: Telescope,
  telescope_etoiles: Telescope,
  traces_phare: Footprints,
  vieil_homme: UserRound,
}

const KEYWORDS: Array<[RegExp, LucideIcon]> = [
  [/journal|registre|carnet|livre/i, BookOpen],
  [/carte|plan/i, Map],
  [/lanterne|bougie|flamme/i, Flame],
  [/cristal|pierre|gemme/i, Gem],
  [/coffre|caisse|objet/i, Package],
  [/ancre/i, Anchor],
  [/trace|empreinte|pas/i, Footprints],
  [/telescope|longue-vue/i, Telescope],
  [/radio|console/i, Radio],
  [/cloche/i, Bell],
  [/porte|entree|passage/i, DoorOpen],
  [/arbre/i, TreePine],
  [/ermite|homme|femme/i, UserRound],
]

export function getHotspotIcon(hotspot: Hotspot): LucideIcon {
  if (ICONS[hotspot.id]) return ICONS[hotspot.id]
  for (const [pattern, icon] of KEYWORDS) {
    if (pattern.test(hotspot.name)) return icon
  }
  return Search
}

interface HotspotMarkerProps {
  hotspot: Hotspot
  anchor: { x: number; y: number }
  interacted: boolean
  needsItem: boolean
  hovered: boolean
  onHover: (id: string | null) => void
  onActivate: (hotspot: Hotspot) => void
}

export function HotspotMarker({
  hotspot,
  anchor,
  interacted,
  needsItem,
  hovered,
  onHover,
  onActivate,
}: HotspotMarkerProps) {
  const Icon = getHotspotIcon(hotspot)
  const showBelow = anchor.y < 24
  const stateLabel = interacted ? "Déjà exploré" : needsItem ? "Objet requis" : null

  return (
    <>
      <button
        type="button"
        onClick={() => onActivate(hotspot)}
        onMouseEnter={() => onHover(hotspot.id)}
        onMouseLeave={() => onHover(null)}
        onFocus={() => onHover(hotspot.id)}
        onBlur={() => onHover(null)}
        data-hotspot-id={hotspot.id}
        className={`group absolute z-10 flex h-12 w-12 touch-manipulation items-center justify-center rounded-full focus-visible:outline-none ${
          interacted ? "opacity-65 hover:opacity-100 focus-visible:opacity-100" : ""
        }`}
        style={{
          left: `clamp(24px, ${anchor.x}%, calc(100% - 24px))`,
          top: `clamp(24px, ${anchor.y}%, calc(100% - 24px))`,
          transform: "translate(-50%, -50%)",
        }}
        aria-label={`${hotspot.name}${interacted ? " (exploré)" : ""}${needsItem ? " (objet requis)" : ""}`}
        aria-pressed={interacted}
      >
        <span
          aria-hidden="true"
          className={`absolute inset-0 rounded-full border transition-transform duration-200 group-hover:scale-110 group-focus-visible:scale-110 ${
            needsItem && !interacted
              ? "border-destructive/55 bg-destructive/10 shadow-[0_0_18px_rgba(180,60,50,0.35)]"
              : interacted
                ? "border-primary/25 bg-accent/55"
                : "animate-glow-pulse border-primary/55 bg-accent/45"
          }`}
        />
        <span
          aria-hidden="true"
          className="absolute inset-[5px] rounded-full border border-primary/25 bg-accent/90 shadow-[inset_0_1px_6px_rgba(0,0,0,0.55)] backdrop-blur-[2px]"
        />
        <Icon
          size={19}
          strokeWidth={1.8}
          className={`relative transition-colors ${
            needsItem && !interacted ? "text-destructive/80" : interacted ? "text-primary/55" : "text-primary"
          }`}
          aria-hidden="true"
        />

        {interacted && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-primary/40 bg-accent text-primary" aria-hidden="true">
            <Check size={9} strokeWidth={3} />
          </span>
        )}
        {needsItem && !interacted && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-destructive/50 bg-accent text-destructive-foreground" aria-hidden="true">
            <Lock size={8} strokeWidth={2.5} />
          </span>
        )}
      </button>

      {hovered && (
        <div
          className="pointer-events-none absolute z-20 w-max max-w-[11rem] animate-fade-in rounded-lg border border-primary/35 bg-accent/97 px-3 py-2 text-center shadow-xl backdrop-blur-sm"
          style={{
            left: `clamp(5.5rem, ${anchor.x}%, calc(100% - 5.5rem))`,
            top: showBelow ? `calc(${anchor.y}% + 2.7rem)` : `calc(${anchor.y}% - 2.7rem)`,
            transform: showBelow ? "translate(-50%, 0)" : "translate(-50%, -100%)",
          }}
          role="tooltip"
        >
          <p className="font-serif text-xs font-bold leading-snug text-primary">{hotspot.name}</p>
          {stateLabel && <p className={`mt-0.5 text-[10px] ${needsItem && !interacted ? "text-destructive/85" : "text-primary/50"}`}>{stateLabel}</p>}
        </div>
      )}
    </>
  )
}
