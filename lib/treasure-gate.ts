// =============================================
// Porte du sommet : conditions de preuve avant la fin trésor.
// Le médaillon ouvre la fissure seulement si le parcours a relié
// les traces matérielles de l'île. Sinon, la porte reste fermée
// et le joueur peut encore compléter son enquête.
// =============================================

export interface TreasureGateState {
  inventory: string[]
  discoveredZones: string[]
  flags: string[]
  currentZoneId?: string | null
}

const REQUIRED_ITEMS: Array<{ id: string; label: string }> = [
  { id: "medaillon", label: "le médaillon familial" },
  { id: "carte_montagne", label: "le fragment de carte de la montagne" },
]

const REQUIRED_ZONES: Array<{ id: string; label: string }> = [
  { id: "plage", label: "la Plage du Naufrage" },
  { id: "foret", label: "la Forêt Maudite" },
  { id: "clairiere", label: "la Clairière Ancienne" },
  { id: "grotte", label: "la Grotte des Murmures" },
  { id: "village", label: "le Village Abandonné" },
  { id: "montagne", label: "la Montagne du Crâne" },
]

const REQUIRED_FLAGS: Array<{ id: string; label: string }> = [
  { id: "fresque_observee", label: "la fresque de la Grotte" },
  { id: "initiales_dechiffrees", label: "les initiales de la Forêt" },
]

export function getTreasureGateMissing(state: TreasureGateState): string[] {
  const missing: string[] = []
  const inventory = new Set(state.inventory)
  const discovered = new Set(state.discoveredZones)
  const flags = new Set(state.flags)

  for (const item of REQUIRED_ITEMS) {
    if (!inventory.has(item.id)) missing.push(item.label)
  }
  for (const zone of REQUIRED_ZONES) {
    if (!discovered.has(zone.id) && state.currentZoneId !== zone.id) missing.push(zone.label)
  }
  for (const flag of REQUIRED_FLAGS) {
    if (!flags.has(flag.id)) missing.push(flag.label)
  }
  return missing
}

export function formatMissingEvidence(missing: string[]): string {
  if (missing.length === 0) return ""
  if (missing.length === 1) return missing[0]
  return `${missing.slice(0, -1).join(", ")} et ${missing[missing.length - 1]}`
}
