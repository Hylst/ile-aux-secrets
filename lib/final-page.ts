// =============================================
// Page finale du journal : ce que la traversée laisse à lire.
// Texte construit hors du rendu pour être testé et exporté.
// =============================================

import { formatEndingLabel } from "./ending-copy"
import { getDerniereMareeEpilogue, getFinalDecision, getFinalDecisionLabel, getFinalDecisionSentence } from "./derniere-maree"
import { gameMap, narrativeFlags } from "./game-data"

export interface FinalPageJournalEntry {
  id: string
  text: string
  category?: string
}

export interface FinalPageInput {
  playerName: string | null
  completedEndingId: string | null
  endingHistory: string[]
  flags: string[]
  inventory: string[]
  discoveredZones: string[]
  cluesFound: string[]
  journalEntries: FinalPageJournalEntry[]
  playtimeSeconds: number
  totalMoves: number
  exportedAt: Date
}

export interface FinalPageSection {
  title: string
  paragraphs: string[]
}

export interface FinalPage {
  title: string
  subtitle: string
  meta: string[]
  stats: string[]
  sections: FinalPageSection[]
  plainText: string
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
}

function formatDuration(seconds: number): string {
  const minutes = Math.max(0, Math.round(seconds / 60))
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} h ${String(rest).padStart(2, "0")}` : `${hours} h`
}

export function finalPageFilename(exportedAt: Date): string {
  const date = [
    exportedAt.getFullYear(),
    String(exportedAt.getMonth() + 1).padStart(2, "0"),
    String(exportedAt.getDate()).padStart(2, "0"),
  ].join("-")
  return `ile-aux-secrets-page-finale-${date}.txt`
}

export function buildFinalPage(input: FinalPageInput): FinalPage {
  const decision = getFinalDecision(input.flags)
  const epilogue = getDerniereMareeEpilogue(input.completedEndingId, input.flags)
  const decisionEntry = input.journalEntries.find((entry) => entry.id === "choice_derniere_maree")
  const knownClues = new Set([...input.flags, ...input.cluesFound])
  const clueCount = narrativeFlags.filter((flag) => knownClues.has(flag.id)).length
  const mapZones = gameMap.zones.filter((zone) => (zone.coords.width ?? 0) > 0)
  const visitedMapZones = mapZones.filter((zone) => input.discoveredZones.includes(zone.id)).length
  const collectedItems = gameMap.items.filter((item) => input.inventory.includes(item.id)).length
  const endingLabels = input.endingHistory.map((endingId) => formatEndingLabel(endingId))

  const meta = [
    input.playerName ? `Carnet de ${input.playerName}` : "Carnet sans nom",
    formatDate(input.exportedAt),
    `Dernière fin : ${input.completedEndingId ? formatEndingLabel(input.completedEndingId) : "aucune"}`,
    `Décision : ${getFinalDecisionLabel(decision)}`,
  ]

  const stats = [
    `Zones de carte : ${visitedMapZones} / ${mapZones.length}`,
    `Objets : ${collectedItems} / ${gameMap.items.length}`,
    `Indices : ${clueCount}`,
    `Fins : ${input.endingHistory.length} / ${gameMap.endings.length}`,
    `Durée : ${formatDuration(input.playtimeSeconds)}`,
    `Déplacements : ${input.totalMoves}`,
  ]

  const sections: FinalPageSection[] = []
  if (epilogue) sections.push({ title: "Épilogue", paragraphs: [epilogue] })
  if (decision) {
    sections.push({
      title: "Ce que je choisis de raconter",
      paragraphs: [decisionEntry?.text ?? getFinalDecisionSentence(decision)],
    })
  }
  if (endingLabels.length) {
    sections.push({ title: "Fins découvertes", paragraphs: endingLabels.map((label) => `- ${label}`) })
  }
  sections.push({
    title: "Ce qui reste ouvert",
    paragraphs: [
      "Le sort d'Étienne reste ouvert : les documents expliquent sa radiation, pas sa destination.",
      "Cette page ne prouve rien de plus que le journal. Elle garde ce qui a été vu, ce qui a été choisi et ce qui reste à demander.",
    ],
  })

  const plainText = [
    "L'Île aux Secrets",
    "Journal de la dernière marée",
    "",
    ...meta,
    "",
    "PARCOURS",
    ...stats.map((line) => `- ${line}`),
    ...sections.flatMap((section) => ["", section.title.toUpperCase(), ...section.paragraphs]),
    "",
    "Page écrite sur l'île, exportée en texte local.",
  ].join("\n")

  return {
    title: "La dernière marée",
    subtitle: "Page finale du journal",
    meta,
    stats,
    sections,
    plainText,
  }
}
