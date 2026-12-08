// =============================================
// Calques de la carte : tracé d'origine,
// corrections d'Étienne, corrections de Marie.
// Les tracés sont dessinés en SVG dans un espace
// normalisé 0..100 pour rester nets à toute taille.
// =============================================

export type MapLayerId = "origine" | "etienne" | "marie"

export interface MapLayer {
  id: MapLayerId
  label: string
  clueId: string
  color: string
  description: string
  path: string
  secondaryPaths?: string[]
  dashArray: string
  strokeWidth: number
}

export const mapLayers: readonly MapLayer[] = [
  {
    id: "origine",
    label: "Tracé d'origine",
    clueId: "fragment_trace_origine",
    color: "#7a4f2a",
    description:
      "Le tracé côtier copié avant les corrections. Il longe l'ouest, passe par le sanctuaire et rejoint la chapelle des Mémoires puis le village.",
    path: "M 18 72 C 13 67 14 58 19 52 C 23 47 22 44 24 48 C 27 53 27 57 29 62 C 38 61 48 59 56 57 L 68 55",
    dashArray: "1",
    strokeWidth: 1.6,
  },
  {
    id: "etienne",
    label: "Corrections d'Étienne",
    clueId: "fragment_corrections_etienne",
    color: "#a63a24",
    description:
      "Une main attribuée à Étienne barre le raccourci du village et rouvre la route de l'observatoire. L'attribution vient de la comparaison avec son journal, pas d'une signature.",
    path: "M 61 38 C 55 33 48 28 40 22 C 44 20 47 17 50 15",
    secondaryPaths: ["M 42 55 L 50 61", "M 50 55 L 42 61"],
    dashArray: "0.02 0.012",
    strokeWidth: 1.8,
  },
  {
    id: "marie",
    label: "Corrections de Marie",
    clueId: "fragment_corrections_marie",
    color: "#2d6f8f",
    description:
      "Une main attribuée à Marie ajoute une descente sous la chapelle des Mémoires. La comparaison avec la lettre de 1963 reste une ressemblance, pas une preuve. Ce calque ouvre la route alternative vers la chapelle basse.",
    path: "M 29 62 C 30 65 31 67 33 69",
    secondaryPaths: ["M 31 70 C 32 71 34 71 35 70"],
    dashArray: "0.02 0.014",
    strokeWidth: 1.8,
  },
]

/** Un calque n'apparaît qu'après la découverte de son fragment. */
export function getUnlockedMapLayers(cluesFound: readonly string[]): MapLayer[] {
  const found = new Set(cluesFound)
  return mapLayers.filter((layer) => found.has(layer.clueId))
}
