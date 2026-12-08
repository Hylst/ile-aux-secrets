// =============================================
// Hypothèses d'enquête : questions ouvertes, preuves reliées
// Le carnet ne tranche pas; il montre ce que les indices soutiennent.
// =============================================

export type EvidenceStance = "soutient" | "contredit" | "nuance"

export interface HypothesisEvidence {
  clueId: string
  stance: EvidenceStance
  note: string
}

export interface HypothesisOption {
  id: string
  label: string
  summary: string
  /** Nombre minimum d'indices à relier avant de retenir l'hypothèse. */
  minimumClues: number
  evidence: HypothesisEvidence[]
  /** Phrase ajoutée à l'épilogue quand l'hypothèse est retenue. */
  epilogue: string
}

export interface HypothesisQuestion {
  id: string
  question: string
  intro: string
  /** Indices qui doivent être découverts pour que la question apparaisse. */
  requires_clues?: string[]
  options: HypothesisOption[]
}

export interface HypothesisLink {
  optionId: string
  clueIds: string[]
}

export type HypothesisLinks = Record<string, HypothesisLink>

export const MAX_LINKED_CLUES = 3

export const hypothesisQuestions: HypothesisQuestion[] = [
  {
    id: "paternite_emile",
    question: "Étienne est-il le père d'Émile ?",
    intro: "L'acte de naissance nomme Marie, pas le père. Les autres traces rapprochent les noms sans remplacer l'acte manquant.",
    options: [
      {
        id: "paternite_plausible",
        label: "La paternité d'Étienne est plausible",
        summary: "Les dates et les noms se répondent, sans document qui nomme le père.",
        minimumClues: 2,
        epilogue: "Vous avez retenu la piste d'une paternité possible : le journal la consigne comme une hypothèse, jamais comme un fait.",
        evidence: [
          {
            clueId: "initiales_dechiffrees",
            stance: "soutient",
            note: "É.M. et M.L. gravés en 1961 placent une relation entre Étienne et Marie un an avant la naissance d'Émile.",
          },
          {
            clueId: "lettre_marie",
            stance: "soutient",
            note: "La lettre signée Marie parle d'Étienne et de la famille sans nommer le père d'Émile.",
          },
          {
            clueId: "acte_naissance_emile",
            stance: "nuance",
            note: "L'acte établit la mère et la date; il ne confirme ni n'infirme la paternité d'Étienne.",
          },
          {
            clueId: "foulard_marie",
            stance: "soutient",
            note: "Le foulard attribué à Marie relie les deux noms par un objet, pas par un document d'état civil.",
          },
          {
            clueId: "lettre_marie_emile",
            stance: "nuance",
            note: "La lettre de 1963 est signée Marie et s'adresse à Émile; elle ne nomme aucun père, même quand elle parle de la famille.",
          },
          {
            clueId: "lettre_emile_marie",
            stance: "nuance",
            note: "La lettre de 1987 répond à celle de 1963 sans nommer le père; elle montre qu'Émile a grandi avec la question ouverte.",
          },
          {
            clueId: "emile_rencontre",
            stance: "nuance",
            note: "Émile refuse de nommer son père; son silence ne confirme ni ne contredit Étienne.",
          },
        ],
      },
      {
        id: "paternite_non_prouvee",
        label: "Les documents ne permettent pas de conclure",
        summary: "La prudence reste la seule position compatible avec l'acte de naissance.",
        minimumClues: 2,
        epilogue: "Vous avez refusé de conclure sur la paternité : l'acte de naissance laisse la question ouverte, et votre journal aussi.",
        evidence: [
          {
            clueId: "acte_naissance_emile",
            stance: "soutient",
            note: "Le nom du père n'est pas inscrit; c'est l'absence la plus solide du dossier.",
          },
          {
            clueId: "lettre_observatoire",
            stance: "soutient",
            note: "Le carnet demande de montrer la chapelle au petit-enfant sans nommer le père ni confirmer la filiation.",
          },
          {
            clueId: "trace_marie",
            stance: "nuance",
            note: "La photographie réunit Marie et Émile; elle ne dit rien du père.",
          },
          {
            clueId: "registre_veilleurs",
            stance: "nuance",
            note: "Le registre rassemble des générations de gardiens; il ne se lit pas comme un arbre généalogique.",
          },
          {
            clueId: "lettre_marie_emile",
            stance: "soutient",
            note: "La lettre de 1963 ne nomme pas le père, même dans une lettre intime adressée à l'enfant.",
          },
          {
            clueId: "lettre_emile_marie",
            stance: "soutient",
            note: "La lettre de 1987 ne nomme pas le père; Émile écrit à Marie sans obtenir la réponse.",
          },
          {
            clueId: "emile_rencontre",
            stance: "soutient",
            note: "Émile dit qu'il ne peut pas donner un nom qu'il n'a pas; son refus confirme l'absence de réponse familiale.",
          },
        ],
      },
    ],
  },
  {
    id: "autre_nom_marie",
    question: "Marie a-t-elle pris un autre nom ?",
    intro: "Une note anonyme l'affirme; les signatures et l'état civil donnent un nom différent. Aucune pièce ne montre le visage derrière la silhouette.",
    options: [
      {
        id: "autre_nom_possible",
        label: "Un autre nom est possible",
        summary: "La silhouette, le foulard et la note anonyme vont dans ce sens, sans identification formelle.",
        minimumClues: 2,
        epilogue: "Vous avez gardé ouverte la piste d'un autre nom pour Marie : la note anonyme et la silhouette restent des indices, pas une identité.",
        evidence: [
          {
            clueId: "trace_marie",
            stance: "soutient",
            note: "Le fil bleu et la photographie rapprochent Marie d'Émile sans expliquer les années de silence.",
          },
          {
            clueId: "marie_veille",
            stance: "soutient",
            note: "La note anonyme affirme que Marie aurait pris un autre nom et qu'une silhouette veille encore.",
          },
          {
            clueId: "foulard_marie",
            stance: "soutient",
            note: "Le foulard bleu rapproche la silhouette de la femme photographiée, par ressemblance seulement.",
          },
          {
            clueId: "acte_naissance_emile",
            stance: "soutient",
            note: "L'acte porte le nom Lefèvre, différent du nom Moreau associé à Étienne; il documente un changement de nom au moins pour Émile.",
          },
          {
            clueId: "lettre_marie_emile",
            stance: "nuance",
            note: "La lettre signée Marie en 1963 montre que le nom était encore utilisé à cette date; elle ne dit rien des années suivantes.",
          },
          {
            clueId: "lettre_emile_marie",
            stance: "nuance",
            note: "Émile écrit à Marie en 1987; il ne sait pas si elle a pris un autre nom.",
          },
          {
            clueId: "emile_rencontre",
            stance: "nuance",
            note: "Émile parle de Marie sans indiquer qu'elle aurait changé de nom.",
          },
        ],
      },
      {
        id: "identite_incertaine",
        label: "L'identité reste incertaine",
        summary: "Les pièces signées Marie ne prouvent pas qu'elle a changé de nom après 1962.",
        minimumClues: 2,
        epilogue: "Vous avez refusé d'attribuer un autre nom à Marie : les signatures et l'acte de naissance ne permettent pas de conclure.",
        evidence: [
          {
            clueId: "lettre_marie",
            stance: "soutient",
            note: "La lettre est signée Marie; elle montre au moins un usage du nom à une date non précisée.",
          },
          {
            clueId: "acte_naissance_emile",
            stance: "soutient",
            note: "L'acte nomme Marie Lefèvre, sans indiquer qu'il s'agit d'un nom d'emprunt.",
          },
          {
            clueId: "marie_veille",
            stance: "contredit",
            note: "La note anonyme affirme le contraire, mais elle n'est ni signée ni datée.",
          },
          {
            clueId: "confession_marie",
            stance: "nuance",
            note: "La note signée Marie décrit un choix commun de protection; elle ne mentionne aucun autre nom.",
          },
          {
            clueId: "lettre_marie_emile",
            stance: "soutient",
            note: "La signature Marie de 1963 est la seule trace signée de ce nom; elle ne prouve pas un changement ultérieur.",
          },
          {
            clueId: "lettre_emile_marie",
            stance: "soutient",
            note: "La lettre de 1987 s'adresse à Marie sans confirmer qu'elle portait encore ce nom à la réception.",
          },
          {
            clueId: "emile_rencontre",
            stance: "soutient",
            note: "Émile nomme Marie sans indiquer d'autre nom; son récit ne confirme pas la note anonyme.",
          },
        ],
      },
    ],
  },
  {
    id: "gardien_choix",
    question: "Le gardien est-il prisonnier ou volontaire ?",
    intro: "Le message radio et l'inscription de la lagune parlent d'un refus. Le pacte de la crique parle d'une règle. Les deux versions peuvent coexister.",
    options: [
      {
        id: "gardien_volontaire",
        label: "Le gardien choisit de rester",
        summary: "Les voix et les inscriptions insistent sur le refus, pas sur une captivité.",
        minimumClues: 2,
        epilogue: "Vous avez retenu un gardien volontaire : les voix et les inscriptions décrivent un choix, sans prouver qui parle.",
        evidence: [
          {
            clueId: "message_radio",
            stance: "soutient",
            note: "La voix demande de ne pas délivrer le gardien contre son gré.",
          },
          {
            clueId: "voix_etienne",
            stance: "soutient",
            note: "L'inscription sous la porte noyée dit que le gardien n'est pas prisonnier.",
          },
          {
            clueId: "confession_marie",
            stance: "soutient",
            note: "La note signée Marie décrit une porte gardée ensemble, comme un choix partagé.",
          },
          {
            clueId: "pacte_etienne",
            stance: "nuance",
            note: "L'inscription de la crique parle de celui qui reste et de celui qui revient, sans dire s'il reste libre.",
          },
        ],
      },
      {
        id: "gardien_contraint",
        label: "Le gardien peut être retenu",
        summary: "Le pacte et la porte fermée laissent ouverte l'idée d'une contrainte ancienne.",
        minimumClues: 2,
        epilogue: "Vous n'avez pas écarté l'idée d'un gardien retenu : le pacte et la porte fermée empêchent de conclure à un choix libre.",
        evidence: [
          {
            clueId: "pacte_etienne",
            stance: "soutient",
            note: "La règle de la crique distingue celui qui reste et celui qui revient; elle ne dit pas que rester est libre.",
          },
          {
            clueId: "appel_chapelle",
            stance: "soutient",
            note: "La cloche immergée et la voix sous la montagne suggèrent une présence qui attend une réponse.",
          },
          {
            clueId: "message_radio",
            stance: "contredit",
            note: "La voix demande explicitement de ne pas délivrer le gardien contre son gré.",
          },
          {
            clueId: "voix_etienne",
            stance: "contredit",
            note: "L'inscription affirme que le gardien n'est pas prisonnier; elle contredit la contrainte directe.",
          },
        ],
      },
    ],
  },
  {
    id: "tresor_usage",
    question: "Le trésor doit-il être transmis ou protégé ?",
    intro: "La chapelle ne choisit pas à votre place. Les indices montrent le coût des deux gestes; aucun ne rend l'autre faux.",
    options: [
      {
        id: "tresor_transmettre",
        label: "Transmettre les traces",
        summary: "Les registres et le serment parlent d'une mémoire partagée, avec ses responsabilités.",
        minimumClues: 2,
        epilogue: "Vous avez retenu la transmission : les noms et les preuves pourront être lus hors de l'île, avec leurs incertitudes.",
        evidence: [
          {
            clueId: "serment_chapelle",
            stance: "soutient",
            note: "La plaque rappelle qu'un secret partagé devient une responsabilité; le choix reste ouvert.",
          },
          {
            clueId: "registre_veilleurs",
            stance: "soutient",
            note: "Le registre demande de choisir entre rendre l'île publique et protéger ses informations.",
          },
          {
            clueId: "revelation_montagne",
            stance: "soutient",
            note: "Le trésor est présenté comme une mémoire à transmettre, pas comme une fortune à posséder.",
          },
          {
            clueId: "confession_marie",
            stance: "nuance",
            note: "La note signée Marie décrit la protection comme un choix commun; elle ne dit pas que tout doit rester secret.",
          },
        ],
      },
      {
        id: "tresor_proteger",
        label: "Protéger les traces",
        summary: "La retenue protège des personnes et des lieux que les documents ne suffisent pas à innocenter.",
        minimumClues: 2,
        epilogue: "Vous avez retenu la protection : les traces restent à l'abri, et cette retenue fait partie de ce que vous emportez.",
        evidence: [
          {
            clueId: "serment_chapelle",
            stance: "soutient",
            note: "La plaque rappelle qu'un secret gardé devient une promesse; la retenue a aussi un coût.",
          },
          {
            clueId: "pacte_etienne",
            stance: "soutient",
            note: "L'inscription de la crique décrit une règle de garde, sans promettre que la publicité répare tout.",
          },
          {
            clueId: "voix_etienne",
            stance: "soutient",
            note: "La voix sous la lagune demande de respecter le refus du gardien.",
          },
          {
            clueId: "revelation_montagne",
            stance: "nuance",
            note: "La révélation du sommet fait du trésor une responsabilité; elle ne dit pas qui doit le lire.",
          },
        ],
      },
    ],
  },
  {
    id: "raconter_emile",
    question: "Que faut-il raconter à Émile ?",
    intro: "La cuisine ne demande pas un verdict. Les registres, les deux lettres et le refus d'Émile de nommer son père laissent deux gestes possibles, avec leurs coûts.",
    requires_clues: ["lettre_marie_emile"],
    options: [
      {
        id: "raconter_registres",
        label: "Montrer les registres",
        summary: "Transmettre les preuves, y compris les incertitudes et les pages manquantes.",
        minimumClues: 2,
        epilogue: "Vous avez choisi de montrer les registres à Émile : la transmission passe par les preuves, avec leurs incertitudes.",
        evidence: [
          {
            clueId: "emile_rencontre",
            stance: "soutient",
            note: "Émile demande ce que vous ferez de ce que vous savez, sans exiger une version consolante.",
          },
          {
            clueId: "registre_veilleurs",
            stance: "soutient",
            note: "Le registre rassemble les noms et les annotations; il se prête à une lecture partagée.",
          },
          {
            clueId: "lettre_emile_marie",
            stance: "nuance",
            note: "La lettre de 1987 montre qu'Émile a déjà cherché une réponse dans les documents.",
          },
          {
            clueId: "serment_chapelle",
            stance: "nuance",
            note: "Le serment rappelle qu'un secret partagé devient une responsabilité, pas une preuve.",
          },
        ],
      },
      {
        id: "raconter_apaisee",
        label: "Raconter une version apaisée",
        summary: "Protéger Émile d'une version qui ne changerait rien aux faits, sans effacer les questions.",
        minimumClues: 2,
        epilogue: "Vous avez choisi une version apaisée pour Émile : la protection n'efface pas les faits, elle choisit ce qui peut être porté.",
        evidence: [
          {
            clueId: "emile_rencontre",
            stance: "soutient",
            note: "Émile ne demande pas de verdict et laisse la question du père ouverte.",
          },
          {
            clueId: "lettre_marie_emile",
            stance: "soutient",
            note: "La lettre de 1963 confie une boîte de cartes et une promesse, pas un dossier complet.",
          },
          {
            clueId: "deux_serments",
            stance: "nuance",
            note: "Les deux serments montrent que protéger et transmettre ont coexisté sans se départager.",
          },
          {
            clueId: "confession_marie",
            stance: "nuance",
            note: "La note signée Marie décrit un choix de protection partagé, avec son coût.",
          },
        ],
      },
    ],
  },
]

export const hypothesisQuestionIds = hypothesisQuestions.map((question) => question.id)

/** Une question n'apparaît qu'une fois ses indices d'ouverture découverts. */
export function getVisibleHypothesisQuestions(discoveredIds: ReadonlySet<string>): HypothesisQuestion[] {
  return hypothesisQuestions.filter((question) =>
    (question.requires_clues ?? []).every((clueId) => discoveredIds.has(clueId)),
  )
}

export function getHypothesisQuestion(questionId: string): HypothesisQuestion | undefined {
  return hypothesisQuestions.find((question) => question.id === questionId)
}

export function getHypothesisOption(questionId: string, optionId: string): HypothesisOption | undefined {
  return getHypothesisQuestion(questionId)?.options.find((option) => option.id === optionId)
}

/** Tous les indices cités par au moins une hypothèse, pour la validation du contenu. */
export const hypothesisClueIds = [
  ...new Set(hypothesisQuestions.flatMap((question) => question.options.flatMap((option) => option.evidence.map((evidence) => evidence.clueId)))),
]

function uniqueKnownClues(option: HypothesisOption, clueIds: string[], discoveredIds: ReadonlySet<string>): string[] {
  const allowed = new Set(option.evidence.map((evidence) => evidence.clueId))
  return [...new Set(clueIds)].filter((clueId) => allowed.has(clueId) && discoveredIds.has(clueId)).slice(0, MAX_LINKED_CLUES)
}

export function normalizeHypothesisClues(
  option: HypothesisOption,
  clueIds: string[],
  discoveredIds: ReadonlySet<string>,
): string[] {
  return uniqueKnownClues(option, clueIds, discoveredIds)
}

export function canCommitHypothesis(
  option: HypothesisOption,
  clueIds: string[],
  discoveredIds: ReadonlySet<string>,
): boolean {
  const validClues = uniqueKnownClues(option, clueIds, discoveredIds)
  if (validClues.length < option.minimumClues) return false
  return option.evidence.some((evidence) => evidence.stance === "soutient" && validClues.includes(evidence.clueId))
}

/** Nettoie une sauvegarde : identifiants connus, indices découverts, nombre borné. */
export function sanitizeHypothesisLinks(raw: unknown, discoveredIds: ReadonlySet<string>): HypothesisLinks {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {}
  const links: HypothesisLinks = {}
  for (const [questionId, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== "object" || Array.isArray(value)) continue
    const optionId = (value as { optionId?: unknown }).optionId
    const clueIds = (value as { clueIds?: unknown }).clueIds
    if (typeof optionId !== "string" || !Array.isArray(clueIds)) continue
    const option = getHypothesisOption(questionId, optionId)
    if (!option) continue
    const stringClues = clueIds.filter((clueId): clueId is string => typeof clueId === "string")
    if (!canCommitHypothesis(option, stringClues, discoveredIds)) continue
    links[questionId] = { optionId, clueIds: uniqueKnownClues(option, stringClues, discoveredIds) }
  }
  return links
}

export interface HypothesisEvaluation {
  selected: HypothesisEvidence[]
  supporting: HypothesisEvidence[]
  contradicting: HypothesisEvidence[]
  nuanced: HypothesisEvidence[]
  status: "vide" | "insuffisant" | "sans_appui" | "fragile" | "compatible" | "contradictoire"
  verdict: string
}

export function evaluateHypothesis(
  option: HypothesisOption | undefined,
  clueIds: string[],
  discoveredIds: ReadonlySet<string>,
): HypothesisEvaluation {
  if (!option || clueIds.length === 0) {
    return { selected: [], supporting: [], contradicting: [], nuanced: [], status: "vide", verdict: "Reliez des indices pour éprouver cette hypothèse." }
  }
  const valid = uniqueKnownClues(option, clueIds, discoveredIds)
  const selected = option.evidence.filter((evidence) => valid.includes(evidence.clueId))
  const supporting = selected.filter((evidence) => evidence.stance === "soutient")
  const contradicting = selected.filter((evidence) => evidence.stance === "contredit")
  const nuanced = selected.filter((evidence) => evidence.stance === "nuance")
  if (valid.length < option.minimumClues) {
    return { selected, supporting, contradicting, nuanced, status: "insuffisant", verdict: `Reliez encore ${option.minimumClues - valid.length} indice(s) : le carnet refuse de conclure sur si peu.` }
  }
  if (supporting.length === 0) {
    return { selected, supporting, contradicting, nuanced, status: "sans_appui", verdict: "Aucun des indices reliés ne soutient cette hypothèse. Elle reste une intuition, pas une piste documentée." }
  }
  if (contradicting.length > 0) {
    return {
      selected,
      supporting,
      contradicting,
      nuanced,
      status: "contradictoire",
      verdict: `Compatible avec ${supporting.length} indice(s), mais ${contradicting.length} le contredisent. Le carnet garde la contradiction visible.`,
    }
  }
  if (supporting.length === 1) {
    return { selected, supporting, contradicting, nuanced, status: "fragile", verdict: "Un seul indice soutient cette lecture. Elle reste fragile et ne prouve rien." }
  }
  return {
    selected,
    supporting,
    contradicting,
    nuanced,
    status: "compatible",
    verdict: `Compatible avec ${supporting.length} indices reliés. Cela ne prouve pas l'hypothèse; les documents ne disent pas tout.`,
  }
}

export function countLinkedClues(links: HypothesisLinks): number {
  return Object.values(links).reduce((total, link) => total + link.clueIds.length, 0)
}

export function linkedClueIds(links: HypothesisLinks): string[] {
  return [...new Set(Object.values(links).flatMap((link) => link.clueIds))]
}

/** Une hypothèse retenue n'est jamais une réponse validée; la phrase le rappelle. */
export function getHypothesisEpilogue(links: HypothesisLinks | undefined): string {
  if (!links) return ""
  return hypothesisQuestions
    .flatMap((question) => {
      const link = links[question.id]
      const option = link ? question.options.find((candidate) => candidate.id === link.optionId) : undefined
      return option ? [option.epilogue] : []
    })
    .join(" ")
}

export const hypothesisStatusLabels: Record<HypothesisEvaluation["status"], string> = {
  vide: "À éprouver",
  insuffisant: "Indices insuffisants",
  sans_appui: "Sans appui",
  fragile: "Fragile",
  compatible: "Compatible",
  contradictoire: "Contradictoire",
}
