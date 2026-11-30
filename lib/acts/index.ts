import { CHAPTER_IDS, type ChapterId } from "../game-identifiers"

export interface ChapterObjective {
  title: string
  steps: string[]
  /** Identifiants de contenu qui prouvent la progression de chaque étape. */
  signals: string[]
}

/** Contrat éditorial de progression : chaque étape doit être prouvée par un signal observable. */
export const chapterObjectives: Record<ChapterId, ChapterObjective> = {
  [CHAPTER_IDS.ARRIVEE]: { title: "Trouver la première piste", steps: ["Explorer l'épave", "Lire le message de la bouteille", "Récupérer le fragment de carte"], signals: ["interieur_epave", "message_bouteille_lu", "carte_montagne_lue"] },
  traces: { title: "Suivre les traces d'Étienne", steps: ["Entrer dans la forêt", "Observer l'arbre gravé", "Parler à l'ermite"], signals: ["foret", "initiales_dechiffrees", "confiance_ermite"] },
  coeur: { title: "Réveiller le cœur de l'île", steps: ["Atteindre la clairière", "Observer la fresque", "Déchiffrer le passage des pierres"], signals: ["clairiere", "fresque_observee", "constellation_lue"] },
  verite: { title: "Affronter la vérité", steps: ["Rassembler les preuves", "Traverser le village", "Atteindre la montagne"], signals: ["preuve_crique", "village", "montagne"] },
  consequences: { title: "Choisir ce que vous emportez", steps: ["Relire les indices", "Assumer votre choix", "Inscrire votre fin dans le journal"], signals: ["verite_complete", "choix_final_connu", "choix_revelation"] },

}

export const chapterIds = Object.keys(chapterObjectives) as ChapterId[]

export type { ChapterId } from "../game-data"
