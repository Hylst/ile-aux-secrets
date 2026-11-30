// =============================================
// Icone specifique selon la zone de la carte
// Rendu visuel unique pour chaque endroit
// =============================================

interface ZoneIconProps {
  zoneId: string
  unlocked: boolean
  discovered: boolean
}

/**
 * Retourne une icone adaptee au type de zone.
 * - Zone verrouillee : cadenas
 * - Zone montagne (tresor) : croix rouge (X)
 * - Autres zones decouvertes : icone thematique en couleur estompee
 * - Autres zones non decouvertes : icone thematique qui flotte
 */
export function ZoneIcon({ zoneId, unlocked, discovered }: ZoneIconProps) {
  // Zone verrouillee
  if (!unlocked) {
    return (
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="text-secondary-foreground/50"
        aria-hidden="true"
      >
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0110 0v4" />
      </svg>
    )
  }

  // Marqueur du tresor (montagne)
  if (zoneId === "montagne") {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        className={`text-destructive ${discovered ? "opacity-60" : "animate-float"}`}
        aria-hidden="true"
      >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    )
  }

  // Commun
  const color = discovered ? "text-primary/60" : "text-primary"
  const anim = discovered ? "" : "animate-float"
  const size = 16

  // Icones thematiques
  const commonProps = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2 as const,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: `${color} ${anim}`,
    "aria-hidden": true,
  }

  switch (zoneId) {
    case "plage":
      // Vague
      return (
        <svg {...commonProps}>
          <path d="M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0 4 3 2 2" />
          <path d="M2 17c2-3 4-3 6 0s4 3 6 0 4-3 6 0 4 3 2 2" />
        </svg>
      )
    case "foret":
      // Arbre
      return (
        <svg {...commonProps}>
          <path d="M12 2L7 10h3L6 18h5v4h2v-4h5l-4-8h3z" />
        </svg>
      )
    case "clairiere":
      // Soleil/clairiere
      return (
        <svg {...commonProps}>
          <circle cx="12" cy="12" r="4" />
          <line x1="12" y1="2" x2="12" y2="5" />
          <line x1="12" y1="19" x2="12" y2="22" />
          <line x1="2" y1="12" x2="5" y2="12" />
          <line x1="19" y1="12" x2="22" y2="12" />
        </svg>
      )
    case "grotte":
      // Grotte / triangle renverse
      return (
        <svg {...commonProps}>
          <path d="M4 20c0-8 4-14 8-14s8 6 8 14" />
          <path d="M9 20v-6" />
          <path d="M15 20v-6" />
        </svg>
      )
    case "village":
      // Maison / cabane
      return (
        <svg {...commonProps}>
          <path d="M3 11l9-7 9 7v10a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" />
        </svg>
      )
    default:
      // Fallback : petit cercle
      return (
        <svg {...commonProps} fill="currentColor" stroke="none">
          <circle cx="12" cy="12" r="3" />
        </svg>
      )
  }
}
