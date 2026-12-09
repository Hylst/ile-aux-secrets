// =============================================
// Textes de fin : badges, libellés et épilogues personnalisés.
// Séparé de l'écran pour être testable sans rendu React.
// =============================================

import { getHypothesisEpilogue, type HypothesisLinks } from "./hypotheses"
import { getDerniereMareeEpilogue } from "./derniere-maree"

export const ENDING_BADGES: Record<string, { emoji: string; label: string; color: string }> = {
  explorateur_complet: { emoji: "★", label: "Explorateur Accompli", color: "text-primary" },
  tresor_trouve: { emoji: "◆", label: "Trésor Découvert", color: "text-primary" },
  depart_sans_tresor: { emoji: "◈", label: "Premier Pas", color: "text-accent-foreground/50" },
  la_passeuse: { emoji: "✧", label: "La Passeuse", color: "text-primary" },
  le_dernier_veilleur: { emoji: "✦", label: "Le Dernier Veilleur", color: "text-primary" },
}

export function formatEndingLabel(endingId: string) {
  return {
    explorateur_complet: "Explorateur accompli",
    tresor_trouve: "Trésor découvert",
    depart_sans_tresor: "Départ sans trésor",
    la_passeuse: "La Passeuse",
    le_dernier_veilleur: "Le Dernier Veilleur",
  }[endingId] ?? endingId.replaceAll("_", " ")
}

interface EndingCopyState {
  endingId: string | null
  motivation: string | null
  flags: string[]
  hypotheses?: HypothesisLinks
  playerName?: string
}

function emileChoiceSentence(flags: string[]): string {
  if (flags.includes("emile_registres")) {
    return " Vous avez montré les registres à Émile : la transmission continue par les preuves et leurs incertitudes."
  }
  if (flags.includes("emile_version_apaisee")) {
    return " Vous avez raconté à Émile une version apaisée : la protection n'efface pas les faits, elle choisit ce qui peut être porté."
  }
  if (flags.includes("emile_sans_voir")) {
    return " Vous êtes reparti sans voir Émile : ce silence reste une décision, pas un oubli."
  }
  return ""
}

function playerNameSentence(state: EndingCopyState): string {
  const name = state.playerName?.trim()
  if (!name) return ""
  if (state.flags.includes("emile_rencontre")) {
    return ` Émile vous a appelé par votre prénom, ${name}.`
  }
  if (state.flags.includes("registre_veilleurs")) {
    return ` Dans le registre, votre nom, ${name}, voisine avec ceux d'Étienne et de Marie.`
  }
  return ""
}

function transmissionSentence(flags: string[]): string {
  if (flags.includes("choix_protection")) {
    return " Vous avez choisi de protéger le pacte : les noms et les registres restent à l'abri, et cette retenue fait partie de ce que vous emportez."
  }
  if (flags.includes("choix_revelation")) {
    return " Vous avez choisi de préparer la transmission : les noms et les preuves pourront être lus hors de l'île, avec leurs incertitudes et leurs responsabilités."
  }
  return ""
}

export function getEndingRationale(state: EndingCopyState) {
  if (state.endingId === "le_dernier_veilleur") {
    return "Vous avez recoupé les dates, l'ordre des cachets et l'acte de notoriété, puis vous avez refusé les trois verdicts pour tenir la salle ouverte. Cette cinquième fin ne remplace pas La Passeuse : elle ajoute un rôle public à la transmission privée."
  }
  if (state.endingId === "la_passeuse") {
    return "Vous avez relié le livre de bord de 1782, les deux serments et l'horloge des marées. Cette quatrième fin ne remplace pas les trois autres : elle ajoute ce que vous avez choisi de transmettre."
  }
  if (state.endingId === "explorateur_complet") {
    return `Vous avez réuni les preuves principales et recoupé les traces de l'île, sans prétendre dissiper tous ses silences.${transmissionSentence(state.flags)}`
  }
  if (state.endingId === "tresor_trouve") {
    return `Les preuves de la fresque et des initiales ont convergé. Vous avez pu ouvrir le passage parce que votre parcours reliait les indices plutôt que de suivre une seule piste.${transmissionSentence(state.flags)}`
  }
  if (state.flags.includes("choix_compassion")) {
    return "Vous avez privilégié la transmission et la retenue. Le jeu reconnaît ce choix comme une résolution, pas comme un échec de progression."
  }
  if (state.flags.includes("fresque_observee") && state.flags.includes("initiales_dechiffrees")) {
    return "Vous avez réuni les preuves de la fresque et des initiales, puis choisi de repartir sans franchir le passage. Cette retenue prend acte de ce que vous avez compris sans transformer le secret en trophée."
  }
  return "Vous avez choisi de repartir avant que les preuves ne convergent. Cette issue reste une trace de votre parcours et laisse d'autres routes à découvrir."
}

export function getPersonalizedEndingText(text: string, state: EndingCopyState) {
  const base = buildPersonalizedEndingText(text, state)
  const lastTide = getDerniereMareeEpilogue(state.endingId, state.flags)
  return lastTide ? `${base}\n\n${lastTide}` : base
}

function buildPersonalizedEndingText(text: string, state: EndingCopyState) {
  const secretText = state.flags.includes("secret_montagne")
    ? " L'inscription sous la mousse vous revient : certains secrets se mesurent à ce que vous choisissez de ne pas prendre."
    : ""
  const transmissionText = transmissionSentence(state.flags)
  const emileText = state.flags.includes("acte_naissance_emile")
    ? " La page d'état civil relie Émile à Marie; sans nommer le père, elle donne à votre histoire un contour plus précis."
    : ""
  const emileChoiceText = emileChoiceSentence(state.flags)
  const nameText = playerNameSentence(state)
  const hypothesisText = getHypothesisEpilogue(state.hypotheses)

  if (state.endingId === "la_passeuse") {
    const marginText = state.flags.includes("page_marge_1782")
      ? " La note en marge vous revient : le sang n'est pas une pureté, c'est le nom de ceux qui acceptent de porter ce qui reste."
      : ""
    return `${text}

Vous ne tranchez pas entre protéger et transmettre : vous choisissez ce qui peut être confié sans être possédé.${marginText}${emileText}${emileChoiceText}${nameText}${hypothesisText ? ` ${hypothesisText}` : ""}`
  }
  if (state.endingId === "depart_sans_tresor" && state.flags.includes("choix_compassion")) {
    return `${text}\n\nVous ne partez pas les mains vides : vous avez choisi de ne pas transformer le secret en trophée. Le médaillon reste auprès de la montagne, et cette décision vous accompagnera longtemps.${emileText}${emileChoiceText}${nameText}${transmissionText}${secretText}${hypothesisText ? ` ${hypothesisText}` : ""}`
  }
  if (state.endingId === "depart_sans_tresor" && secretText) return `${text}\n\n${secretText.trim()}${emileText}${emileChoiceText}${nameText}${transmissionText}${hypothesisText ? ` ${hypothesisText}` : ""}`
  if (state.endingId !== "tresor_trouve" && state.endingId !== "explorateur_complet") {
    const details = `${emileChoiceText}${nameText}${hypothesisText ? ` ${hypothesisText}` : ""}`.trim()
    return details ? `${text}\n\n${details}` : text
  }

  const motivation = state.motivation ?? "aventure"
  const motivationText = {
    verite: "Vous n'êtes pas venu pour posséder le secret, mais pour le comprendre. La vérité a désormais un visage, des noms et une responsabilité.",
    heritage: "Vous êtes venu chercher une part de votre famille. Vous repartez avec davantage : une histoire à porter, et la liberté de choisir ce qu'elle deviendra.",
    aventure: "Vous êtes venu pour l'horizon et l'inconnu. L'île vous a offert une aventure, mais aussi une question qui continuera de vous suivre bien après le large.",
  }[motivation] ?? "Vous repartez avec la certitude que cette île ne se résume pas à ce qu'elle cache, mais à ce qu'elle vous demande de préserver."

  const relationText = state.flags.includes("anselmo_confronte")
    ? " La confrontation avec Anselmo vous a appris que la vérité ne se gagne pas sans friction."
    : state.flags.includes("anselmo_prudent")
      ? " La prudence envers Anselmo vous a rappelé que certaines alliances se construisent sans bruit."
      : ""

  const marieText = state.flags.includes("trace_marie") || state.flags.includes("foulard_marie")
    ? " La trace bleue de Marie vous rappelle que cette histoire appartient aussi au présent : ce que vous avez compris devra être transmis, pas seulement gardé."
    : ""

  return `${text}\n\n${motivationText}${relationText}${marieText}${emileText}${emileChoiceText}${nameText}${transmissionText}${secretText}${hypothesisText ? ` ${hypothesisText}` : ""}`
}
