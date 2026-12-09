import { CHAPTER_IDS, type ChapterId } from "../game-identifiers"

export interface ChapterObjective {
  title: string
  steps: string[]
  /** Identifiants de contenu qui prouvent la progression de chaque étape. */
  signals: string[]
}

export interface PostGameObjective extends ChapterObjective {
  id: string
}

/** Contrat éditorial de progression : chaque étape doit être prouvée par un signal observable. */
export const chapterObjectives: Record<ChapterId, ChapterObjective> = {
  [CHAPTER_IDS.ARRIVEE]: { title: "Trouver la première piste", steps: ["Explorer l'épave", "Lire le message de la bouteille", "Récupérer le fragment de carte"], signals: ["interieur_epave", "message_bouteille_lu", "carte_montagne_lue"] },
  traces: { title: "Suivre les traces d'Étienne", steps: ["Entrer dans la forêt", "Observer l'arbre gravé", "Parler à l'ermite"], signals: ["foret", "initiales_dechiffrees", "ermite_rencontre"] },
  coeur: { title: "Réveiller le cœur de l'île", steps: ["Atteindre la clairière", "Observer la fresque", "Lire le disque des marées"], signals: ["clairiere", "fresque_observee", "constellation_lue"] },
  verite: { title: "Affronter la vérité", steps: ["Rassembler les preuves", "Traverser le village", "Atteindre la montagne"], signals: ["pacte_etienne", "village", "montagne"] },
  consequences: { title: "Choisir ce que vous emportez", steps: ["Atteindre une fin", "Inscrire votre fin dans le journal"], signals: ["partie_terminee", "fin_inscrite"] },
}

/**
 * Pistes ouvertes après la première fin. Elles ne conditionnent aucune fin et
 * ne doivent jamais être cochées par le seul fait d'avoir terminé le jeu.
 */
export const postGameObjectives: PostGameObjective[] = [
  {
    id: "maison_emile",
    title: "La maison derrière la taverne",
    steps: ["Retrouver le seuil", "Lire la lettre de Marie à Émile", "Entrer dans la cuisine avec l'acte de naissance"],
    signals: ["maison_emile_seuil", "lettre_marie_emile", "emile_rencontre"],
  },
  {
    id: "raconter_emile",
    title: "Ce que je choisis de raconter",
    steps: ["Poser les registres sur la table", "Raconter une version apaisée", "Repartir sans le voir"],
    signals: ["emile_registres", "emile_version_apaisee", "emile_sans_voir"],
  },
  {
    id: "passeuse",
    title: "La Passeuse",
    steps: ["Relier le livre de bord, les deux serments et l'horloge des marées"],
    signals: ["la_passeuse"],
  },
  {
    id: "maison_marees",
    title: "La maison des marées",
    steps: [
      "Monter à l'atelier de cartographie",
      "Lire le carnet de marées",
      "Décider ce que deviennent les cartes",
    ],
    signals: ["atelier_emile", "carnet_marees_emile", "transmission_choisie"],
  },
  {
    id: "registre_absents",
    title: "Le registre des absents",
    steps: [
      "Ouvrir le greffe maritime",
      "Lire la radiation de 1986",
      "Décider ce que devient la radiation",
    ],
    signals: ["greffe_maritime", "registre_radiation_lu", "radiation_choisie"],
  },
  {
    id: "proces_cartes",
    title: "Le procès des cartes",
    steps: [
      "Entrer dans les archives publiques",
      "Entendre la conservatrice",
      "Trancher sur les copies",
    ],
    signals: ["archives_publiques", "conservatrice_rencontree", "verdict_choisi"],
  },
  {
    id: "derniere_maree",
    title: "La dernière marée",
    steps: [
      "Suivre la marée jusqu'à la chapelle",
      "Prendre la plume et sceller la page",
      "Décider ce que devient la page",
    ],
    signals: ["plage_aube", "sceau_veilleurs_pris", "derniere_maree_choisie"],
  },
  {
    id: "cartes_corrigees",
    title: "Les cartes corrigées",
    steps: [
      "Retrouver le tracé d'origine aux archives",
      "Lire les corrections d'Étienne à l'observatoire",
      "Retrouver le calque de Marie au phare",
    ],
    signals: [
      "fragment_trace_origine",
      "fragment_corrections_etienne",
      "fragment_corrections_marie",
    ],
  },
]

export const chapterIds = Object.keys(chapterObjectives) as ChapterId[]

export type { ChapterId } from "../game-data"
