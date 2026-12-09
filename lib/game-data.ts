// =============================================
// Données de jeu : "L'Île aux Secrets"
// Assemblage rétrocompatible des modules de contenu.
// =============================================

import { chapterObjectives } from "./acts"
import { narrativeFlags } from "./flags"
import type { ChapterId } from "./game-identifiers"

export type { ChapterId } from "./game-identifiers"

export { chapterObjectives } from "./acts"
export { narrativeFlags } from "./flags"

export interface Coords {
  x: number
  y: number
  width?: number
  height?: number
}

export interface NarrativeFlag {
  id: string
  label: string
  description: string
  observation: string
  interpretation: string
  conclusion: string
  nextStep: string
  /** Illustration locale facultative affichée dans la fiche d'indice. */
  image?: string
  imageAlt?: string
  /** Voix locale facultative, résolue par lib/voice-catalog.ts. */
  voiceId?: string
}

export interface JournalCharacterVariant {
  requires_flags: string[]
  known?: string
  unknowns?: string
}

export interface JournalCharacter {
  id: string
  name: string
  known: string
  unknowns: string
  clueIds: string[]
  /** Portrait local affiché dans la fiche du personnage, quand il existe. */
  portrait?: string
  /** Variantes de texte révélées par des découvertes précises, de la plus spécifique à la plus générale. */
  variants?: JournalCharacterVariant[]
}

export const journalCharacters: JournalCharacter[] = [
  {
    id: "etienne",
    name: "Étienne Moreau",
    known: "La carte, le carnet et plusieurs témoignages relient son nom aux traces de l'île; chaque source doit être évaluée selon son auteur et sa date.",
    unknowns: "Les documents ne fixent ni la date de tous ces écrits ni sa situation actuelle.",
    clueIds: ["initiales_dechiffrees", "ermite_rencontre", "lettre_marie", "pacte_etienne", "message_radio", "lettre_observatoire"],
    portrait: "./assets/images/characters/etienne_portrait.webp",
  },
  {
    id: "marie",
    name: "Marie",
    known: "Son nom apparaît sur une lettre signée et au dos d'une photographie; une autre note lui attribue un rôle auprès du gardien.",
    unknowns: "Le lien exact avec Émile et sa situation après les traces retrouvées restent inconnus.",
    clueIds: ["lettre_marie", "trace_marie", "confession_marie", "foulard_marie", "acte_naissance_emile"],
    portrait: "./assets/images/characters/marie_portrait.webp",
    variants: [
      {
        requires_flags: ["acte_naissance_emile"],
        known: "Une page d'état civil la présente comme la mère d'Émile Lefèvre, né le 3 mars 1962. La lettre du phare et la note du sanctuaire la décrivent comme une veilleuse.",
        unknowns: "Le nom du père n'est pas inscrit; la date et les circonstances exactes de son départ restent à établir.",
      },
      {
        requires_flags: ["foulard_marie"],
        known: "Un foulard bleu lui est attribué par ressemblance; il porte un fragment de carte avec trois étoiles et le mot observatoire.",
        unknowns: "La ressemblance ne prouve pas que le tissu lui appartienne; le lien avec Émile reste à confirmer.",
      },
    ],
  },
  {
    id: "anselmo",
    name: "Anselmo",
    known: "Il dit avoir connu Étienne et se souvenir de ses cartes. La relation évolue selon la manière dont vous l'abordez.",
    unknowns: "Ses souvenirs ne sont pas confirmés par une source indépendante.",
    clueIds: ["ermite_rencontre", "confiance_ermite"],
    portrait: "./assets/images/characters/anselmo_portrait.webp",
  },
  {
    id: "emile",
    name: "Émile",
    known: "Son prénom apparaît au dos d'une photographie avec Marie. Une page d'état civil le présente comme le fils de Marie, né en 1962; le nom du père n'est pas inscrit.",
    unknowns: "La page ne nomme pas le père et ne permet pas d'affirmer qu'Étienne soit le sien. Le lien exact avec le narrateur reste une hypothèse.",
    clueIds: ["trace_marie", "acte_naissance_emile", "emile_rencontre", "lettre_emile_marie", "lettre_marie_emile"],
    portrait: "./assets/images/characters/emile_portrait.webp",
    variants: [
      {
        requires_flags: ["emile_rencontre"],
        known: "Vous l'avez rencontré dans la maison de famille, après votre première traversée. Il vit au village et garde la boîte de cartes de Marie.",
        unknowns: "Il n'a pas nommé son père et n'a pas confirmé son lien exact avec vous; les deux lettres ne tranchent pas la question.",
      },
    ],
  },
  {
    id: "jeanne_vasseur",
    name: "Jeanne Vasseur",
    known: "Greffière du port, elle reconnaît avoir signé la radiation d'Étienne en 1986 sur un ordre téléphonique de la capitainerie. Elle conserve une copie de la note de service, pas l'ordre oral.",
    unknowns: "Elle ne sait pas ce qu'Étienne est devenu et ne peut pas nommer la personne qui a donné l'ordre. Son témoignage est daté par les registres, pas par une déposition.",
    clueIds: ["registre_radiation", "note_service_1986", "cachet_capitainerie"],
  },
  {
    id: "helene_vautier",
    name: "Hélène Vautier",
    known: "Conservatrice du fonds cartographique, elle veut stabiliser, numériser et encadrer l'accès des cartes. Elle ne les revendique pas pour elle-même et reconnaît que la famille en est héritière.",
    unknowns: "Son argument sur la conservation est vérifiable; il ne dit pas si le service d'archives a bien traité les demandes de la famille. Elle n'a pas signé le refus de 2004.",
    clueIds: ["inventaire_fonds_moreau", "refus_famille_2004", "acte_notoriete"],
  },
  {
    id: "premier_veilleur",
    name: "Yves Le Goff",
    known: "Le livre de bord de 1782 le nomme premier veilleur des archives de l'île. Il commandait un navire chargé de cartes et de registres, pas d'or.",
    unknowns: "Aucun acte ne prouve qu'il soit l'ancêtre d'Étienne Moreau. La note en marge vient d'une autre main et n'est pas datée.",
    clueIds: ["page_route_1782", "page_cargaison_1782", "page_marge_1782"],
  },
]

export interface HotspotAction {
  type: "scene" | "give_item" | "unlock_zone" | "dialog" | "ending"
  target?: string
  item?: string
  text?: string
  sets_flags?: string[]
  clears_flags?: string[]
  clueId?: string
  journalText?: string
  confirm?: boolean
  }

export interface Hotspot {
  id: string
  name: string
  coords: Coords
  required_item?: string
  on_click?: HotspotAction
  on_first_click?: HotspotAction
  on_repeat_click?: HotspotAction
  on_use?: HotspotAction
  sets_flags?: string[]
  journalText?: string
  consequenceText?: string
}

export interface Choice {
  id?: string
  text: string
  action: "goto_scene" | "goto_zone" | "goto_map" | "ending"
  target?: string
  requires_item?: string
  hint?: string
  requires_flags?: string[]
  sets_flags?: string[]
  clears_flags?: string[]
  removes_items?: string[]
  consequenceText?: string
  journalText?: string
  clueId?: string
  once?: boolean
  /** Route de post-jeu, révélée seulement après une première fin. */
  requires_completed_game?: boolean
  /** Masque le choix tant que ses préconditions ne sont pas remplies. */
  hideUntilAvailable?: boolean
  /** Drapeaux qui doivent être présents pour que le choix soit visible, même sur une route de post-jeu. */
  hideUntilFlags?: string[]
}

export type SceneTone = "mystere" | "tension" | "decouverte" | "revelation" | "repos"
export type SceneRevealLevel = "setup" | "clue" | "revelation" | "climax"
export type ScenePointOfView = "deuxieme_personne" | "premiere_personne" | "lettre" | "discours_rapporte" | "sensoriel"
export type SceneTense = "present" | "passe_compose" | "imparfait"
export type SceneTension = "calme" | "moderee" | "croissante" | "forte" | "climax"

/** Métadonnées historiques tolérées pendant la migration éditoriale vers la version 2. */
export interface LegacySceneMetadata {
  schemaVersion: 1
  objective?: string
  tone?: SceneTone
  exitHint?: string
  character?: string
  revealLevel?: SceneRevealLevel
}

/** Contrat éditorial normalisé. Ces champs décrivent la scène, jamais l'état sauvegardé. */
export interface NormalizedSceneMetadata {
  schemaVersion: 2
  intention: string
  pointOfView: ScenePointOfView
  tense: SceneTense
  tone: SceneTone
  tension: SceneTension
  objective: string
  revealLevel: SceneRevealLevel
  entryContext: string
  expectedEvolution: string
  exitHint: string
  character: string
}

export type SceneMetadata = LegacySceneMetadata | NormalizedSceneMetadata

export interface SceneRevisitDescription {
  text: string
  requires_flags?: string[]
  requires_items?: string[]
}

export interface Scene {
  background: string
  text: string
  /** Enrichissement descriptif facultatif, consulté à la demande dans la scène. */
  detailText?: string
  /** Texte alternatif déterministe réservé aux revisites après un indice ou un choix. */
  revisitDescriptions?: SceneRevisitDescription[]
  music?: string
  sfx?: string
  hotspots?: Hotspot[]
  choices: Choice[]
  items_found?: string[]
  /** Contrat éditorial vérifiable indépendamment du rendu UI. */
  metadata?: SceneMetadata
}

export interface Zone {
  id: string
  name: string
  coords: Coords
  unlocked: boolean
  visited: boolean
  scene: Scene
  requires_item?: string
  description?: string
  hints?: string[]
  journal_entry?: string
  relatedClueIds?: string[]
}

export interface GameItem {
  id: string
  name: string
  icon: string
  description: string
  lore?: string
  usable_in?: string[]
  relatedClueIds?: string[]
}

export interface Ending {
  id: string
  condition: {
    has_items: string[]
    visited_zones?: string[]
    not_has_items?: string[]
    requires_flags?: string[]
  }
  scene: {
    background: string
    text: string
    title: string
    subtitle?: string
  }
}

export interface AudioTrack {
  id: string
  url: string
  loop: boolean
  volume_modifier: number
  zone_id?: string
}

export interface IntroSlide {
  text: string
  emphasis?: string
  image: string
}

export interface GameMap {
  id: string
  name: string
  background: string
  initial_zone: string
  zones: Zone[]
  items: GameItem[]
  endings: Ending[]
  audio_tracks: AudioTrack[]
}

export interface GameConfig {
  game_title: string
  subtitle: string
  version: string
  default_volume: number
  initial_view: "title" | "map" | "intro"
  synopsis: string
  accroche: string
  intro_slides: IntroSlide[]
}

/** Version du contrat éditorial, indépendante de la version du jeu et des sauvegardes. */
export const GAME_CONTENT_SCHEMA_VERSION = 2 as const

export interface GameContentPackage {
  contentSchemaVersion: typeof GAME_CONTENT_SCHEMA_VERSION
  config: GameConfig
  map: GameMap
}

// =============================================
// Configuration du jeu
// =============================================
export function calculateChapter(state: {
  discoveredZones: string[]
  inventory: string[]
  flags: string[]
  gameCompleted?: boolean
}): ChapterId {
  if (state.gameCompleted) return "consequences"
  const discovered = new Set(state.discoveredZones)
  const flags = new Set(state.flags)
  const hasTrace = discovered.has("foret") || discovered.has("clairiere") ||
    flags.has("initiales_dechiffrees") || flags.has("ermite_rencontre")
  const hasCore = discovered.has("grotte") || flags.has("fresque_observee") || flags.has("constellation_lue")
  const hasVillageKey = state.inventory.includes("journal_pirate") || flags.has("pacte_etienne")

  // Le journal du village peut être trouvé tôt; il ne suffit pas à ouvrir l'acte IV.
  // L'acte de la vérité exige le village après une preuve du cœur de l'île.
  if (discovered.has("montagne")) return "verite"
  if (discovered.has("village") && hasCore && hasVillageKey) return "verite"
  if (hasCore) return "coeur"
  if (hasTrace) return "traces"
  return "arrivee"
}

export const gameConfig: GameConfig = {
  game_title: "L'Île aux Secrets",
  subtitle: "La Carte du Vieux Pirate",
  version: "3.0.0",
  default_volume: 0.7,
  initial_view: "intro",
  accroche: "Une carte héritée. Une date manquante. Une île absente des cartes officielles.",
  synopsis:
    "Vous héritez d'une carte annotée par votre grand-père, l'explorateur Étienne Moreau. À partir du 12 novembre 1986, son nom ne figure plus dans les registres du port. La carte montre une île que les cartes officielles ne répertorient pas; elle ne dit ni ce qu'il y cherchait, ni ce qu'il est devenu depuis.",
  intro_slides: [
    {
      text: "À partir du 12 novembre 1986, les registres du port ne portent plus le nom d'Étienne Moreau. Ils ne précisent ni sa destination ni ce qui lui est arrivé.",
      emphasis: "Le registre s'arrête là.",
      image: "./assets/images/onboarding/intro_departure.webp",
    },
    {
      text: "Dans une boîte de papiers familiaux, vous trouvez une carte ancienne. Son tracé est précis; les corrections dans la marge ressemblent à l'écriture d'Étienne.",
      image: "./assets/images/onboarding/intro_letter.webp",
    },
    {
      text: "Au dos, une phrase à l'encre de Chine : « Si tu suis cette carte, note ce que tu vois avant de décider ce que cela signifie. »",
      emphasis: "Étienne Moreau",
      image: "./assets/images/onboarding/intro_island.webp",
    },
    {
      text: "La côte apparaît sous la brume. Vous avez une carte, une date et plusieurs questions; rien ne garantit que l'île y répondra.",
      image: "./assets/images/onboarding/intro_arrival.webp",
    },
  ],
}

// =============================================
// Données de la carte complète
// =============================================
export const gameMap: GameMap = {
  id: "ile_aux_secrets",
  name: "L'Île aux Secrets",
  background: "./assets/images/map/carte_principale.webp",
  initial_zone: "plage",

  // Catalogue local des pistes MP3; AudioService gère les préférences et les transitions.
  audio_tracks: [
    { id: "ambiance_plage", url: "./audio/music/shoreline.mp3", loop: true, volume_modifier: 0.8, zone_id: "plage" },
    { id: "ambiance_epave", url: "./audio/music/epave.mp3", loop: true, volume_modifier: 0.7, zone_id: "interieur_epave" },
    { id: "ambiance_foret", url: "./audio/music/woodland.mp3", loop: true, volume_modifier: 0.7, zone_id: "foret" },
    { id: "ambiance_clairiere", url: "./audio/music/glade.mp3", loop: true, volume_modifier: 0.6, zone_id: "clairiere" },
    { id: "ambiance_grotte", url: "./audio/music/cavern.mp3", loop: true, volume_modifier: 0.7, zone_id: "grotte" },
    { id: "ambiance_village", url: "./audio/music/ruins.mp3", loop: true, volume_modifier: 0.6, zone_id: "village" },
    { id: "ambiance_montagne", url: "./audio/music/highlands.mp3", loop: true, volume_modifier: 0.9, zone_id: "montagne" },
    { id: "ambiance_montagne_climax", url: "./audio/music/montagne-climax.mp3", loop: true, volume_modifier: 0.85, zone_id: "montagne" },
    { id: "ambiance_crique", url: "./audio/music/cove.mp3", loop: true, volume_modifier: 0.7, zone_id: "crique_lanternes" },
    { id: "ambiance_ancres", url: "./audio/music/ancres.mp3", loop: true, volume_modifier: 0.7, zone_id: "ancres" },
    { id: "ambiance_phare", url: "./audio/music/phare.mp3", loop: true, volume_modifier: 0.7, zone_id: "phare" },
    { id: "ambiance_sanctuaire", url: "./audio/music/sanctuaire.mp3", loop: true, volume_modifier: 0.7, zone_id: "sanctuaire" },
    { id: "ambiance_cabane", url: "./audio/music/cabane.mp3", loop: true, volume_modifier: 0.65, zone_id: "cabane_cartographe" },
    { id: "ambiance_lagune", url: "./audio/music/lagune.mp3", loop: true, volume_modifier: 0.7, zone_id: "lagune_echo" },
    { id: "ambiance_jardin", url: "./audio/music/jardin.mp3", loop: true, volume_modifier: 0.65, zone_id: "jardin_lucioles" },
    { id: "ambiance_radio", url: "./audio/music/radio.mp3", loop: true, volume_modifier: 0.65, zone_id: "station_radio" },
    { id: "ambiance_observatoire_jour", url: "./audio/music/observatoire-jour.mp3", loop: true, volume_modifier: 0.7, zone_id: "observatoire" },
    { id: "ambiance_archives", url: "./audio/music/archives.mp3", loop: true, volume_modifier: 0.7, zone_id: "archives_maritimes" },
    { id: "ambiance_observatoire", url: "./audio/music/observatory.mp3", loop: true, volume_modifier: 0.7, zone_id: "observatoire_nuit" },
    { id: "ambiance_chapelle", url: "./audio/music/chapel.mp3", loop: true, volume_modifier: 0.7, zone_id: "chapelle_memoires" },
    { id: "ambiance_cale_1782", url: "./audio/music/cale-1782.mp3", loop: true, volume_modifier: 0.62, zone_id: "epave_1782" },
    { id: "ambiance_carre_capitaine", url: "./audio/music/carre-capitaine.mp3", loop: true, volume_modifier: 0.6, zone_id: "carre_capitaine" },
    { id: "ambiance_chambre_cartes", url: "./audio/music/chambre-cartes.mp3", loop: true, volume_modifier: 0.72, zone_id: "chambre_cartes" },
    { id: "ambiance_chapelle_basse", url: "./audio/music/chapelle-basse.mp3", loop: true, volume_modifier: 0.6, zone_id: "chapelle_basse" },
    { id: "ambiance_maison", url: "./audio/music/maison-emile.mp3", loop: true, volume_modifier: 0.6, zone_id: "maison_emile" },
    { id: "ambiance_greffe", url: "./audio/music/greffe.mp3", loop: true, volume_modifier: 0.65, zone_id: "greffe_maritime" },
    { id: "ambiance_quai", url: "./audio/music/quai.mp3", loop: true, volume_modifier: 0.65, zone_id: "quai_lettres" },
    { id: "ambiance_atelier", url: "./audio/music/maison-atelier.mp3", loop: true, volume_modifier: 0.62, zone_id: "atelier_emile" },
    { id: "ambiance_archives_publiques", url: "./audio/music/archives-publiques.mp3", loop: true, volume_modifier: 0.6, zone_id: "archives_publiques" },
    { id: "ambiance_audience", url: "./audio/music/audience.mp3", loop: true, volume_modifier: 0.62, zone_id: "salle_audience" },
    { id: "ambiance_derniere_maree", url: "./audio/music/derniere-maree.mp3", loop: true, volume_modifier: 0.62, zone_id: "plage_aube" },
    { id: "ambiance_quai_final", url: "./audio/music/quai-final.mp3", loop: true, volume_modifier: 0.6, zone_id: "quai_derniere_maree" },
    { id: "theme_titre", url: "./audio/music/title-theme.mp3", loop: true, volume_modifier: 0.5 },
    { id: "onboarding-voyage", url: "./audio/music/onboarding-voyage.mp3", loop: true, volume_modifier: 0.5 },
    { id: "ambiance_epilogue_tresor", url: "./audio/music/epilogue-tresor.mp3", loop: true, volume_modifier: 0.55 },
    { id: "ambiance_epilogue_secret", url: "./audio/music/epilogue-secret.mp3", loop: true, volume_modifier: 0.55 },
    { id: "ambiance_epilogue_depart", url: "./audio/music/epilogue-depart.mp3", loop: true, volume_modifier: 0.5 },
    { id: "ambiance_epilogue_passeuse", url: "./audio/music/epilogue-passeuse.mp3", loop: true, volume_modifier: 0.55 },
    { id: "stinger_tresor", url: "./audio/sfx/victory-chime.mp3", loop: false, volume_modifier: 1.0 },
  ],

  zones: [
    // ------------------------------------------
    // PLAGE DU NAUFRAGE
    // ------------------------------------------
    {
      id: "plage",
      name: "Plage du Naufrage",
      description: "Une plage déserte jonchée d'épaves rouillées",
      coords: { x: 18, y: 72, width: 8, height: 8 },
      unlocked: true,
      visited: false,
      journal_entry:
        "La marée a laissé une ligne d'algues sombres au pied des rochers. Une coque brisée dépasse du sable; la brume masque encore l'intérieur de l'île.",
      relatedClueIds: ["message_bouteille_lu", "trace_crane"],
      hints: [
        "L'épave sur la côte recèle peut-être quelque chose d'utile : approchez-vous.",
        "Pour déterrer le coffre enfoui dans le sable, il vous faudra un outil adapté.",
        "Utilisez la pelle sur le coffre à demi enterré près de la coque rouillée.",
      ],
      scene: {
        background: "./assets/images/scenes/plage_scene.webp",
        music: "ambiance_plage",
        text: "Le ressac roule des éclats de bois sur le sable. Dans la brume, la coque échouée grince; une odeur de sel et de varech colle aux lèvres. Le continent a disparu derrière vous.",
        detailText: "La laisse de mer forme une bande sombre entre les rochers et le sable. Une bouteille au bouchon scellé repose près d'une caisse à moitié ensevelie; plus loin, la coque porte une brèche assez large pour y entrer. Aucun de ces objets ne révèle encore qui les a laissés là.",
        revisitDescriptions: [
          { requires_flags: ["message_bouteille_lu"], text: "Le sceau rouge est brisé; l'initiale A ne dit pas qui a écrit la note. Le sentier vers l'arbre creux reste à vérifier." },
        ],
        hotspots: [
          {
            id: "epave",
            name: "Épave du navire",
            coords: { x: 55, y: 35, width: 20, height: 25 },
            on_click: {
              type: "scene",
              target: "interieur_epave",
            },
            on_repeat_click: {
              type: "dialog",
              text: "La coque ne bouge pas. Vous avez déjà fouillé l'épave : il reste à comprendre le message de la bouteille et le coffre sous le sable.",
              sets_flags: ["piste_veilleur"],
              journalText: "L'épave ne livrera rien de plus pour l'instant. La bouteille et le coffre indiquent deux directions complémentaires : la forêt et le crâne.",
            },
          },
          {
            id: "coffre_sable",
            name: "Coffre enfoui dans le sable",
            coords: { x: 75, y: 70, width: 12, height: 12 },
            required_item: "pelle",
            on_use: {
              type: "give_item",
              item: "carte_montagne",
  text: "Vos bras brûlent après dix minutes de creusage, mais le métal résonne sous la pelle. Vous dégagez un coffre de bois cerclé de fer, à demi pourri. À l'intérieur, protégé par une toile cirée, repose un fragment de carte : le tracé d'un sentier grimpant vers un sommet en forme de crâne. En bas, d'une écriture que vous reconnaissez aussitôt : « Mon enfant, suis le crâne. »",
    sets_flags: ["carte_montagne_lue"],
    clueId: "trace_crane",
    journalText: "Le fragment de carte confirme une piste vers le sommet en forme de crâne.",
  },
          },
          {
            id: "bouteille",
            name: "Bouteille échouée",
            coords: { x: 20, y: 58, width: 10, height: 10 },
            on_click: {
              type: "dialog",
              text: "Une bouteille de verre épais, bouchée à la cire rouge. Vous brisez le sceau contre une pierre. À l'intérieur, enroulé sur lui-même, un court message à l'encre de Chine : « Méfie-toi du silence de la forêt. Ce qu'elle cache ne veut pas être trouvé, sauf par toi. L'arbre creux sait. » En bas, une seule initiale : A. Le « toi » peut s'adresser à n'importe quel lecteur; rien ne prouve que l'auteur savait qui découvrirait la bouteille.",
              sets_flags: ["message_bouteille_lu"],
              clueId: "message_bouteille_lu",
              journalText: "La note porte une mise en garde à la deuxième personne et l'initiale A. Elle ne précise ni sa date ni l'identité de l'auteur.",
            },
          },
          {
            id: "coquillage_poli",
            name: "Coquillage poli",
            coords: { x: 35, y: 82, width: 9, height: 9 },
            on_click: {
              type: "dialog",
              text: "Un coquillage poli tourne dans une flaque entre deux pierres. À l'intérieur, un grain de sable dessine un cercle presque régulier; la vague suivante l'efface.",
              journalText: "Une flaque près du rivage dessine un cercle dans le sable; la marée l'efface.",
            },
            on_repeat_click: {
              type: "dialog",
              text: "La flaque s'est vidée. Le coquillage a roulé quelques centimètres plus bas.",
            },
          },
          {
            id: "pelle_rouillee",
            name: "Pelle rouillée",
            coords: { x: 8, y: 88, width: 8, height: 8 },
            on_click: {
              type: "give_item",
              item: "pelle",
              text: "Une pelle rouillée dépasse d'un tas de varech. Le manche en frêne a gonflé, mais la lame tient encore. Personne ne peut dire depuis quand elle attend là.",
            },
            on_repeat_click: {
              type: "dialog",
              text: "La pelle est dans votre inventaire; le tas de varech ne cache rien d'autre.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Donner un point de départ concret sans expliquer les traces à la place du joueur.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "decouverte",
          tension: "moderee",
          objective: "Comprendre le signal et trouver un outil",
          revealLevel: "setup",
          entryContext: "Vous venez d'atteindre la côte avec une carte annotée d'Étienne.",
          expectedEvolution: "L'arrivée devient une première enquête; aucune piste ne confirme encore le sort d'Étienne.",
          exitHint: "Explorez l'épave, lisez la bouteille ou consultez la carte.",
          character: "Étienne",
        },
        choices: [
          {
            text: "Explorer l'épave de plus près",
            action: "goto_scene",
            target: "interieur_epave",
          },
          {
            text: "Longer la côte vers la forêt",
            action: "goto_zone",
            target: "foret",
          },
          {
            text: "Descendre dans la cale révélée par la marée",
            action: "goto_zone",
            target: "epave_1782",
            requires_completed_game: true,
            hideUntilAvailable: true,
            hint: "Cette cale ne s'ouvre qu'après une première fin.",
            journalText: "La marée basse a découvert une cale plus ancienne sous l'épave.",
          },
          {
            text: "Suivre la dernière marée",
            action: "goto_zone",
            target: "plage_aube",
            requires_completed_game: true,
            hideUntilAvailable: true,
            hint: "Cette route ne s'ouvre qu'après une première fin.",
            journalText: "La marée s'est retirée plus loin que d'habitude, découvrant une ligne de pierres et une boîte de laiton.",
          },
          {
            text: "Consulter la carte de l'île",
            action: "goto_map",
          },
        ],
      },
    },

    // ------------------------------------------
    // INTÉRIEUR DE L'ÉPAVE
    // ------------------------------------------
    {
      id: "interieur_epave",
      name: "Ventre de l'Épave",
      description: "Les entrailles obscures d'un vieux galion",
      coords: { x: 18, y: 72, width: 0, height: 0 },
      unlocked: true,
      visited: false,
      journal_entry:
        "À l'intérieur de la coque, le bois travaille à chaque vague. Une caisse tient encore près d'un registre gonflé d'eau; la lumière du jour s'arrête à la brèche.",
      hints: [
        "La caisse de bois dans le coin semble intacte : elle pourrait contenir quelque chose.",
        "Le journal de bord sur l'étagère recèle des informations précieuses.",
      ],
      scene: {
        background: "./assets/images/scenes/epave_interieur.webp",
        music: "ambiance_epave",
        text: "L'eau frappe la coque au rythme des vagues. Le sel a blanchi les cloisons; vos yeux s'habituent peu à peu. Une caisse et un registre sont restés à l'abri de la brèche.",
        detailText: "Les membrures gémissent au-dessus de vous. L'odeur de varech se mêle au fer mouillé et au papier détrempé. La lumière atteint la caisse, pas le fond de la cale; chaque mouvement du navire fait trembler les pages du registre.",
        revisitDescriptions: [
          { requires_items: ["cle_rouillee"], text: "La caisse est vide et la clé a quitté son écrin. Le registre reste trop abîmé pour compléter ce qu'il affirme sur le trésor." },
        ],
        hotspots: [
          {
            id: "caisse",
            name: "Caisse en bois",
            coords: { x: 30, y: 55, width: 18, height: 15 },
            on_click: {
              type: "give_item",
              item: "cle_rouillee",
              text: "La caisse résiste, puis cède dans un craquement sourd. Sous le velours détrempé repose une clé de fer, lourde et piquée de rouille. Un motif végétal court sur la tige; sur l'anneau, trois mots restent lisibles : « Clavis veritatis ».",
              journalText: "La clé pourrait ouvrir la cache du vieil arbre dans la forêt.",
            },
          },
          {
            id: "journal_bord",
            name: "Journal de bord",
            coords: { x: 65, y: 30, width: 15, height: 12 },
            on_click: {
              type: "dialog",
              text: "La plupart des pages se défont sous vos doigts. Une entrée datée du 15 mars 1782 qualifie l'île de « maudite » et mentionne un trésor gardé par… La suite a disparu dans l'eau. En marge, quelqu'un a ajouté : « Ne faites confiance qu'au sang. » C'est une mise en garde, pas une preuve.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire émerger une piste utile à partir d'objets matériels et d'un témoignage incomplet.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "mystere",
          tension: "croissante",
          objective: "Récupérer la clé et comprendre la première mise en garde",
          revealLevel: "clue",
          entryContext: "Vous entrez dans l'épave après avoir exploré la plage.",
          expectedEvolution: "La clé permet de fouiller l'arbre creux; le registre reste une source historique partielle.",
          exitHint: "Revenez sur la plage pour poursuivre l'exploration de la côte.",
          character: "Le journal de bord",
        },
        choices: [
          {
            text: "Retourner sur la plage",
            action: "goto_zone",
            target: "plage",
          },
        ],
      },
    },

    // ------------------------------------------
    // FORÊT MAUDITE
    // ------------------------------------------
    {
      id: "foret",
      name: "Forêt Maudite",
      description: "Une jungle dense traversée de bruits inexpliqués",
      coords: { x: 40, y: 45, width: 8, height: 8 },
      unlocked: true,
      visited: false,
      journal_entry:
        "Le sentier se divise sous les fougères. La brume reste basse entre les troncs; une lanterne de cuivre repose près d'une racine, et le sous-bois craque derrière moi.",
      relatedClueIds: ["initiales_dechiffrees", "lanterne_allumee"],
      hints: [
        "Les deux sentiers méritent d'être explorés : chacun cache quelque chose d'unique.",
        "Un arbre creux se distingue des autres par la forme de ses racines.",
        "La clé rouillée trouvée dans l'épave s'adapte à la serrure cachée dans l'arbre creux.",
      ],
      scene: {
        background: "./assets/images/scenes/foret_scene.webp",
        music: "ambiance_foret",
        text: "La brume s'accroche aux fougères. Deux sentiers se séparent : l'un monte vers une trouée claire, l'autre s'enfonce sous les arbres. Une lanterne de cuivre repose dans la boue; un craquement répond au vôtre.",
        detailText: "Des gouttes perlent au bout des feuilles et tombent quand vous frôlez les fougères. Une branche ploie au-dessus du sentier, sans vent. Sur la lanterne, une trace sombre marque le réservoir; l'huile sent encore le métal et la fumée froide, mais rien n'indique quand elle a été remplie.",
        revisitDescriptions: [
          { requires_flags: ["initiales_dechiffrees"], text: "Les initiales É.M. et M.L. restent gravées; la date de 1961 relie l'arbre au médaillon sans révéler le lien entre ces noms." },
        ],
        hotspots: [
          {
            id: "arbre_creux",
            name: "Arbre creux",
            coords: { x: 40, y: 40, width: 15, height: 20 },
            required_item: "cle_rouillee",
            on_use: {
              type: "give_item",
              item: "medaillon",
              text: "La clé tourne dans une fente sous l'écorce. Un petit compartiment s'ouvre dans le tronc; sur la mousse sèche repose un médaillon d'or. Le portrait montre une femme inconnue. Au revers, vous lisez : « Pour Marie, avec tout mon amour. 1961. »",
              journalText: "Le médaillon caché dans l'arbre porte le nom de Marie et la date de 1961. Le portrait ne vous permet pas encore de savoir qui elle était.",
            },
          },
          {
            id: "arbre_grave",
            name: "Arbre aux initiales gravées",
            coords: { x: 68, y: 55, width: 12, height: 18 },
            on_click: {
              type: "dialog",
              text: "Sur l'écorce d'un vieux fromager, deux paires d'initiales sont gravées dans le bois vif, entourées d'un cœur maladroit : « É.M. + M.L., 1961 ». La date est ancienne, mais les entailles restent nettes. Qui est M.L. ? Vous pensez au médaillon et au prénom Marie; la netteté peut indiquer une reprise récente, sans en révéler l'auteur.",
              sets_flags: ["initiales_dechiffrees"],
              journalText: "L'inscription associe Étienne et Marie à 1961. Les entailles sont plus nettes que le bois voisin, ce qui peut indiquer une reprise; son auteur reste inconnu.",
            },
          },
          {
            id: "lanterne_boue",
            name: "Lanterne dans la boue",
            coords: { x: 20, y: 68, width: 12, height: 10 },
            on_click: {
              type: "give_item",
              item: "lanterne",
              sets_flags: ["lanterne_allumee"],
              clueId: "lanterne_allumee",
              text: "La lanterne de cuivre sort de la boue avec un bruit de succion. Le verre est intact; le réservoir contient encore assez d'huile pour une nuit. Sur le laiton, deux initiales : É.M.",
            },
            on_repeat_click: {
              type: "dialog",
              text: "La lanterne est dans votre inventaire; le creux de boue ne cache rien d'autre.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Installer une inquiétude concrète sans attribuer chaque bruit à une présence surnaturelle.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "tension",
          tension: "croissante",
          objective: "Suivre les traces laissées par Étienne",
          revealLevel: "clue",
          entryContext: "Vous avez quitté la plage et trouvé la lanterne au bord d'un sentier.",
          expectedEvolution: "La clé et les initiales relient l'épave, la forêt et Marie sans établir son rôle.",
          exitHint: "Observez l'arbre gravé ou choisissez un sentier.",
          character: "Étienne et Marie, traces matérielles",
        },
        choices: [
          {
            text: "Prendre le sentier de gauche vers la clairière",
            action: "goto_zone",
            target: "clairiere",
            journalText: "Le sentier de gauche débouche sur la clairière aux menhirs.",
          },
          {
            text: "Prendre le sentier de droite, vers les profondeurs",
            action: "goto_zone",
            target: "grotte",
          },
          {
            text: "Retourner sur la plage",
            action: "goto_zone",
            target: "plage",
          },
          {
            text: "Consulter la carte de l'île",
            action: "goto_map",
          },
        ],
      },
    },

    // ------------------------------------------
    // CLAIRIÈRE ANCIENNE
    // ------------------------------------------
    {
      id: "clairiere",
      name: "Clairière Ancienne",
      description: "Un cercle de menhirs et un ermite aux yeux clairs",
      coords: { x: 32, y: 35, width: 7, height: 7 },
      unlocked: true,
      visited: false,
      journal_entry:
        "Des menhirs forment un cercle autour d'un puits couvert de lianes. Un homme nommé Anselmo est assis sur un rocher; il prononce le nom d'Étienne comme s'il l'avait connu.",
      relatedClueIds: ["ermite_rencontre", "confiance_ermite"],
      hints: [
        "Le vieil ermite connaît cette île mieux que quiconque. Parlez-lui.",
        "Le puits central recèle peut-être quelque chose si vous avez de quoi y descendre.",
        "La corde trouvée près des pierres permet d'atteindre le fond du puits.",
      ],
      scene: {
        background: "./assets/images/scenes/clairiere_scene.webp",
        music: "ambiance_clairiere",
        text: "Une trouée claire coupe la canopée. Des menhirs encerclent un puits couvert de lianes; un homme âgé quitte son siège de pierre et vous regarde sans vous appeler.",
        detailText: "La lumière tient au centre du cercle, tandis que les fougères restent dans l'ombre. Les lianes du puits ont été écartées par endroits; sur un menhir, une corde râpée porte des traces de terre fraîche. Anselmo attend sans interrompre votre examen.",
        revisitDescriptions: [
          { requires_flags: ["anselmo_confronte"], text: "Après la confrontation, Anselmo ne vous retient pas. Il vous a orienté vers le village; son souvenir reste à comparer au carnet." },
          { requires_flags: ["anselmo_prudent"], text: "Vous repassez sans presser Anselmo. Il vous laisse examiner les menhirs et le puits à votre rythme." },
        ],
        hotspots: [
          {
            id: "puits",
            name: "Puits ancien",
            coords: { x: 45, y: 50, width: 15, height: 18 },
            required_item: "corde",
            on_use: {
              type: "give_item",
              item: "boussole",
              text: "Vous attachez la corde à l'un des menhirs et descendez dans le puits sombre. L'air y est froid et immobile. Vos doigts rencontrent une niche creusée dans la paroi, et à l'intérieur, enveloppée dans une peau de chamois, une boussole de laiton parfaitement conservée. L'aiguille oscille, puis se fixe... pas vers le nord. Elle pointe résolument vers le sommet de la montagne.",
            },
          },
          {
            id: "vieil_homme",
            name: "Vieil ermite Anselmo",
            coords: { x: 20, y: 45, width: 12, height: 20 },
            on_click: {
              type: "dialog",
              text: "Tu portes le nom de Moreau ? Étienne venait parfois s'asseoir près de ces pierres. Il parlait peu de ses projets; je me rappelle surtout ses cartes, couvertes de corrections. Je ne sais pas ce qu'il est devenu. Si tu veux comprendre sa piste, distingue ce que tu as vu de ce que les gens racontent.",
              sets_flags: ["ermite_rencontre"],
              journalText: "Anselmo dit avoir connu Étienne et se souvenir de ses cartes. Il ne sait pas ce qu'il est devenu; son récit reste un témoignage, à confronter aux traces matérielles.",
            },
          },
          {
            id: "corde_menhir",
            name: "Corde au pied d'un menhir",
            coords: { x: 70, y: 65, width: 10, height: 12 },
            on_click: {
              type: "give_item",
              item: "corde",
              text: "Une corde de chanvre est enroulée au pied d'un menhir, à demi recouverte de mousse. Les nœuds sont encore serrés; elle pourrait tenir le poids d'une personne jusqu'au fond du puits.",
            },
            on_repeat_click: {
              type: "dialog",
              text: "La corde est dans votre inventaire; le pied du menhir est nu.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Présenter Anselmo comme un témoin partiel dont les souvenirs doivent être recoupés.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "decouverte",
          tension: "moderee",
          objective: "Parler à l'ermite et comprendre le pacte",
          revealLevel: "clue",
          entryContext: "Vous atteignez la clairière en suivant le sentier forestier.",
          expectedEvolution: "La rencontre ouvre deux attitudes viables; aucune ne force la progression immédiate.",
          exitHint: "Écoutez Anselmo puis repartez vers la forêt ou le village.",
          character: "Anselmo",
        },
        choices: [
          {
            text: "Le confronter sur le pacte de grand-père",
            action: "goto_zone",
            target: "village",
            requires_flags: ["ermite_rencontre", "initiales_dechiffrees"],
            sets_flags: ["anselmo_confronte", "confiance_ermite"],
            journalText: "Vous avez confronté Anselmo au sujet du pacte d'Étienne. Il vous oriente vers le village, où d'autres traces peuvent être comparées à son témoignage.",
            consequenceText: "Anselmo serre les lèvres. « Tu as lu les initiales. Va écouter au village, mais ne décide pas à ma place ce qu'elles prouvent. »",
            once: true,
          },
          {
            text: "Prendre note et rester prudent",
            action: "goto_zone",
            target: "foret",
            requires_flags: ["ermite_rencontre"],
            sets_flags: ["anselmo_prudent", "confiance_ermite"],
            journalText: "Vous avez choisi de ne pas presser Anselmo. Son souvenir reste un témoignage à confronter aux traces du village.",
            consequenceText: "Vous retenez vos questions. Anselmo vous indique le sentier, sans commenter davantage.",
            once: true,
          },
          {
            text: "Retourner dans la forêt",
            action: "goto_zone",
            target: "foret",
          },
          {
            text: "Se diriger vers le village abandonné",
            action: "goto_zone",
            target: "village",
          },
          {
            text: "Consulter la carte de l'île",
            action: "goto_map",
          },
        ],
      },
    },

    // ------------------------------------------
    // GROTTE DES MURMURES
    // ------------------------------------------
    {
      id: "grotte",
      name: "Grotte des Murmures",
      description: "Une caverne souterraine aux parois de cristaux",
      coords: { x: 55, y: 30, width: 7, height: 7 },
      unlocked: true,
      visited: false,
      requires_item: "lanterne",
      journal_entry:
        "Un courant d'air fait vaciller la lanterne dans la grotte. Des cristaux pâles strient la roche; près de l'entrée, des traits au charbon recouvrent des rainures plus anciennes.",
      relatedClueIds: ["fresque_observee"],
      hints: [
        "Cette grotte est trop sombre sans éclairage. Trouvez une lanterne d'abord.",
        "Les inscriptions sur les parois semblent importantes : lisez-les attentivement.",
        "Effleurer les cristaux au fond de la grotte révèle quelque chose d'inattendu.",
      ],
      scene: {
        background: "./assets/images/scenes/grotte_scene.webp",
        music: "ambiance_grotte",
        text: "Les cristaux projettent une lueur froide sur la roche. Un courant d'air fait trembler la lanterne; des marques anciennes côtoient une écriture que vous reconnaissez. Quelqu'un est venu après vous.",
        detailText: "L'humidité perle sur les parois et transforme les cristaux en éclats mouvants. À chaque respiration, la flamme s'incline vers un couloir pourtant invisible depuis l'entrée. Les traits au charbon sont récents; sous eux, la pierre porte des rainures si usées qu'elles semblent avoir été polies par des générations de mains.",
        revisitDescriptions: [
          { requires_flags: ["fresque_observee"], text: "La fresque donne le trajet jusqu'au village; ses marques ne répondent toujours pas à la question de l'identité du gardien." },
        ],
        hotspots: [
          {
            id: "inscriptions",
            name: "Inscriptions murales",
            coords: { x: 25, y: 35, width: 20, height: 15 },
            on_click: {
              type: "dialog",
              text: "Vous approchez la lanterne des mots gravés dans la roche. Les plus anciennes sont en latin : « Veritas non quaeritur, sed merita. La vérité ne se cherche pas, elle se mérite. » Plus bas, tracées au charbon avec hâte, dans l'écriture de votre enfance : « Celui qui possède le médaillon et la carte verra s'ouvrir le chemin du sommet. Je t'attendrai là-haut. » En dessous, une signature : Grand-père.",
            },
          },
          {
            id: "cristaux",
            name: "Cristaux lumineux",
            coords: { x: 60, y: 25, width: 15, height: 15 },
            on_click: {
              type: "dialog",
              text: "En effleurant les cristaux, vous sentez une vibration remonter dans votre bras. Leur éclat augmente un instant, puis retombe. La marée fait vibrer la roche, peut-être; vous ne trouvez pas de cause certaine.",
            },
          },
          {
            id: "fresque",
            name: "Fresque rupestre",
            coords: { x: 11, y: 55, width: 16, height: 18 },
            on_click: {
              type: "dialog",
              text: "Une silhouette porte un médaillon au sommet. Les repères rouges suivent la plage, la forêt, la clairière, la grotte, le village, puis le crâne. Sous la silhouette, quatre signes se succèdent : une spirale, une lune, un œil et un soleil. Le trait indique un trajet; il ne dit pas ce qui attend au bout.",
              sets_flags: ["fresque_observee"],
              clueId: "fresque_observee",
              journalText: "La fresque donne le trajet : plage, forêt, clairière, grotte, village, puis le crâne. Quatre signes y sont gravés dans l'ordre : spirale, lune, œil, soleil. Le village est l'étape suivante; le sommet garde son secret.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire distinguer les traces observables de la lecture qu'en propose la fresque.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "tension",
          tension: "forte",
          objective: "Suivre la piste du veilleur sous la forêt",
          revealLevel: "clue",
          entryContext: "Vous avez trouvé une lanterne et descendez dans la grotte avec de la lumière.",
          expectedEvolution: "Les marques orientent vers le village; l'identité du veilleur reste à établir.",
          exitHint: "Relisez la fresque avant de suivre le chemin indiqué vers le village.",
          character: "Étienne, inscription attribuée, non confirmée",
        },
        choices: [
          {
            text: "Suivre les ombres vers le village",
            action: "goto_zone",
            target: "village",
            sets_flags: ["fausse_piste_grotte"],
            journalText: "Vous avez suivi les ombres de la fresque. Le chemin vous ramène au village, mais quelque chose ne concorde pas.",
            consequenceText: "La piste s'interrompt dans les ruines. Relisez les cinq points de la fresque avant de monter davantage.",
          },
          {
            text: "Suivre le chemin des cinq points vers le village",
            action: "goto_zone",
            target: "village",
            requires_flags: ["fresque_observee"],
            journalText: "J'ai reconnu l'ordre de la fresque et laissé derrière moi la piste des ombres.",
            consequenceText: "Le village est la prochaine étape; le crâne attendra que ses traces soient comprises.",
          },
          {
            text: "Retourner dans la forêt",
            action: "goto_zone",
            target: "foret",
          },
          {
            text: "Consulter la carte de l'île",
            action: "goto_map",
          },
        ],
      },
    },

    // ------------------------------------------
    // VILLAGE ABANDONNÉ
    // ------------------------------------------
    {
      id: "village",
      name: "Village Abandonné",
      description: "Des bâtiments de bois et de pierre repris par la végétation",
      coords: { x: 68, y: 55, width: 8, height: 8 },
      unlocked: true,
      visited: false,
      journal_entry:
        "La place est couverte de boue et de feuilles. Quelques empreintes traversent le sol devant une porte; près de la taverne, les cendres d'un foyer ont gardé leur forme.",
      relatedClueIds: ["trace_marie"],
      hints: [
        "Ce village a été habité récemment. Cherchez des indices sous les décombres.",
        "La taverne est le bâtiment le mieux préservé : explorez-la en détail.",
        "Le journal de bord caché sous les décombres contient un message de votre grand-père.",
      ],
      scene: {
        background: "./assets/images/scenes/village_scene.webp",
        music: "ambiance_village",
        text: "L'enseigne de la taverne grince au-dessus de la place. La pluie a creusé la boue, où des empreintes traversent les feuilles; près d'un foyer, les cendres sont tassées en cercle.",
        detailText: "Une marmite cabossée repose près du foyer, avec deux bols dépareillés sur une étagère. La porte de la taverne a été dégagée des ronces; ailleurs, les herbes montent jusqu'aux fenêtres. Ces traces montrent des gestes récents, sans révéler qui les a faits. Derrière la taverne, une maison basse garde une fenêtre éteinte; sa boîte aux lettres porte un prénom à demi effacé.",
        revisitDescriptions: [
          { requires_flags: ["trace_marie"], text: "Le fil bleu et la photographie restent près des ronces; leurs annotations ne datent pas le passage et ne précisent pas le lien entre Marie et Émile." },
        ],
        hotspots: [
          {
            id: "taverne",
            name: "Taverne « Au Perroquet Noir »",
            coords: { x: 35, y: 30, width: 20, height: 25 },
            on_click: {
              type: "dialog",
              text: "Sous le comptoir fendu, une phrase n'a pas de signature : « Le vieux Moreau est monté là-haut et n'est jamais redescendu. » Une date de l'année passée est gravée dessous. Le texte pourrait parler d'Étienne; rien ne prouve que son auteur l'ait vu ni quand il l'aurait écrit.",
            },
          },
          {
            id: "fil_bleu",
            name: "Fil bleu dans les ronces",
            coords: { x: 18, y: 68, width: 18, height: 12 },
            on_click: {
              type: "dialog",
              text: "Un fil bleu est pris dans une écharde. À côté, une photographie porte les noms « Émile » et « Marie » au dos, sans autre indication. Le tissu ressemble au foulard de la personne photographiée; ni la date ni le lien entre ces noms ne sont précisés.",
              sets_flags: ["trace_marie"],
              clueId: "trace_marie",
              journalText: "Le fil bleu ressemble au tissu de la photographie annotée « Émile » et « Marie ». La photo ne précise ni leur lien ni quand elle a été prise.",
            },
          },
          {
            id: "journal_comptoir",
            name: "Journal sous les décombres",
            coords: { x: 60, y: 55, width: 15, height: 14 },
            on_click: {
              type: "give_item",
              item: "journal_pirate",
              text: "Une toile cirée protège un carnet au cuir brun. Sur la garde, « Étienne Moreau » est tracé d'une main qui ressemble à celle de la carte. Une page adressée à « mon enfant » parle du médaillon et du sommet; elle conseille de ne pas confondre les ombres de la grotte avec des preuves. Rien n'indique quand ces lignes ont été écrites.",
            },
          },
          {
            id: "banc_deplace",
            name: "Banc sous l'auvent",
            coords: { x: 12, y: 30, width: 10, height: 10 },
            on_click: {
              type: "dialog",
              text: "Un banc a été tiré sous l'auvent pour le protéger de la pluie. Sous un pied, une tache de peinture verte a marqué la pierre; elle ne permet pas d'identifier qui l'a déplacé.",
              journalText: "Un banc est déplacé sous l'auvent; la marque de peinture ne permet pas d'identifier qui s'y est assis.",
            },
            on_repeat_click: {
              type: "dialog",
              text: "Le banc n'a pas bougé. La pluie a commencé à délaver la tache verte sous son pied.",
            },
          },
          {
            id: "maison_famille",
            name: "Maison derrière la taverne",
            coords: { x: 78, y: 62, width: 14, height: 14 },
            on_click: {
              type: "dialog",
              text: "Derrière la taverne, une maison basse garde un toit de tuiles moussues et une fenêtre éteinte. La boîte aux lettres porte un prénom à demi effacé. La porte ne s'ouvre pas encore; la maison semble attendre la fin d'une première traversée.",
              sets_flags: ["piste_maison_emile"],
              journalText: "Une maison de famille se tient derrière la taverne. Elle reste fermée avant la première traversée; une lumière s'y allumera peut-être ensuite.",
            },
            on_repeat_click: {
              type: "dialog",
              text: "La maison est toujours là. Après une première traversée, une lampe s'allume parfois à la cuisine.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Confronter un témoignage anonyme aux traces matérielles sans décider qui les a laissées.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "mystere",
          tension: "moderee",
          objective: "Confronter l'inscription de la taverne, les traces récentes et le carnet",
          revealLevel: "clue",
          entryContext: "Vous arrivez dans un village dont les bâtiments sont vides mais portent des signes d'usage.",
          expectedEvolution: "Les sources ouvrent des pistes sur Étienne et Marie; aucune ne confirme à elle seule leur sort actuel.",
          exitHint: "Comparez les traces puis choisissez une piste vers la cabane, la clairière ou la montagne.",
          character: "Étienne et Marie, traces; auteur de la taverne inconnu",
        },
        choices: [
          {
            text: "Se diriger vers la montagne du crâne",
            action: "goto_zone",
            target: "montagne",
            requires_item: "medaillon",
            hint: "Il vous faudra le médaillon familial.",
          },
          {
            text: "Suivre les cartes vers la cabane du cartographe",
            action: "goto_zone",
            target: "cabane_cartographe",
            requires_item: "journal_pirate",
            requires_flags: ["piste_veilleur"],
            hint: "Le journal et la piste du phare doivent être confrontés ensemble.",
            sets_flags: ["piste_cartographe"],
            journalText: "Le journal de Grand-Père et les traces du phare désignent une cabane oubliée, absente de toutes les cartes.",
          },
          {
            text: "Retourner à la clairière",
            action: "goto_zone",
            target: "clairiere",
          },
          {
            text: "Monter jusqu'à la maison d'Émile",
            action: "goto_zone",
            target: "maison_emile_seuil",
            requires_completed_game: true,
            hideUntilAvailable: true,
            consequenceText: "La lumière de la cuisine éclaire le sentier derrière la taverne.",
            journalText: "Après la première traversée, une lampe brûle encore dans la maison de famille, derrière la taverne.",
          },
          {
            text: "Consulter la carte de l'île",
            action: "goto_map",
          },
        ],
      },
    },

    // ------------------------------------------
    // PHARE DES VEILLEURS
    // ------------------------------------------
    {
      id: "phare",
      name: "Phare des Veilleurs",
      description: "Une tour oubliée où une lumière s'allume encore la nuit",
      coords: { x: 82, y: 27, width: 8, height: 8 },
      unlocked: false,
      visited: false,
      requires_item: "lanterne",
      journal_entry: "Une mèche récente et une tasse encore tiède se trouvent près de l'escalier. Le symbole gravé dans la lentille ressemble à celui du médaillon; je ne sais pas qui a entretenu le phare.",
      relatedClueIds: ["lettre_marie"],
      hints: [
        "Une lumière clignote au nord-est quand la nuit tombe.",
        "La lanterne trouvée dans la forêt vous permettra d'entrer sans vous perdre.",
        "Cherchez une trace de cire près de la lentille du phare.",
      ],
      scene: {
        background: "./assets/images/scenes/phare_scene.webp",
        music: "ambiance_phare",
        text: "Le phare domine le vide; une lumière tourne encore derrière les vitres brisées. Des pas frais montent les marches jusqu'à la lentille. Quelqu'un entretient cette tour, ou vient de le faire.",
        detailText: "Le sel a blanchi la rampe, mais une bande nette traverse la poussière jusqu'à l'escalier. La lentille accroche la lumière par éclats; près du mur, une goutte de cire souple contraste avec les joints secs. Rien ne date ces traces.",
        revisitDescriptions: [
          { requires_flags: ["lettre_marie"], text: "La lettre signée Marie reste sans date. Les pas près de la lentille et son témoignage se répondent, sans établir qui a rallumé le phare." },
        ],
        hotspots: [
          {
            id: "lentille_phare",
            name: "Lentille du phare",
            coords: { x: 61, y: 25, width: 18, height: 25 },
            on_click: {
              type: "dialog",
              text: "Sous la lentille, une enveloppe cirée porte une note signée « Marie » : « Étienne n'a pas disparu. Il a choisi de rester quand la mer a demandé son prix. Ne confondez pas son silence avec un abandon. » La cire est souple; la lettre ne précise pas sa date ni où se trouve Étienne.",
              sets_flags: ["lettre_marie"],
              clueId: "lettre_marie",
            },
          },
          {
            id: "traces_phare",
            name: "Traces de pas fraîches",
            coords: { x: 28, y: 68, width: 22, height: 14 },
            on_click: {
              type: "dialog",
              text: "Les traces s'arrêtent devant un mur aveugle. Quelqu'un a attendu ici, puis est reparti vers le village. Sur la poussière : le même motif en spirale que sur le médaillon.",
              clueId: "veilleur_phare",
            },
          },
          {
            id: "calque_marie",
            name: "Calque corrigé de Marie",
            coords: { x: 14, y: 20, width: 18, height: 14 },
            on_click: {
              type: "dialog",
              text: "Derrière la rampe, un calque plié porte des corrections à l'encre bleue. Une ligne pointillée descend de la chapelle des Mémoires vers une porte sous la falaise. La main ressemble à celle de la lettre de 1963; la lettre ne signe pas le calque et ne dit pas qui a dessiné la descente.",
              sets_flags: ["fragment_corrections_marie"],
              clueId: "fragment_corrections_marie",
              journalText: "Un calque plié trouvé au phare ajoute une descente sous la chapelle des Mémoires. L'écriture ressemble à celle de la lettre de 1963; l'attribution reste une ressemblance.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire d'une lettre une piste à confronter, pas une preuve de ce qu'est devenu Étienne.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "decouverte",
          tension: "croissante",
          objective: "Relier le signal du phare aux traces de la disparition administrative",
          revealLevel: "clue",
          entryContext: "Vous atteignez la tour après avoir repéré une lumière ou des traces sur la côte.",
          expectedEvolution: "La lettre signée Marie ouvre une hypothèse; la date et le sort d'Étienne restent incertains.",
          exitHint: "Comparez la lettre aux autres traces puis retournez au village.",
          character: "Marie, lettre signée, date inconnue",
        },
        choices: [
          { text: "Suivre les traces vers le village", action: "goto_zone", target: "village", sets_flags: ["piste_veilleur"], journalText: "Les traces du phare repartent vers le village." },
          { text: "Retourner à la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // CIMETIÈRE DES ANCRES
    // ------------------------------------------
    {
      id: "ancres",
      name: "Cimetière des Ancres",
      description: "Une crique secrète où les navires viennent finir leur voyage",
      coords: { x: 74, y: 76, width: 8, height: 8 },
      unlocked: false,
      visited: false,
      requires_item: "corde",
      journal_entry: "La corde descend jusqu'à une crique étroite. Des ancres rouillées percent le sable; près des chaînes, une lanterne reste chaude sous le verre.",
      relatedClueIds: ["pacte_etienne"],
      hints: [
        "La côte sud cache un passage au-delà des racines.",
        "Une corde solide vous aidera à descendre jusqu'à la crique.",
        "L'ancre sans date porte une inscription sous la rouille.",
      ],
      scene: {
        background: "./assets/images/scenes/ancres_scene.webp",
        music: "ambiance_ancres",
        text: "La corde vous dépose dans une crique absente de la carte. Des ancres percent le sable; près des chaînes, une lanterne fume encore. La marée monte contre la roche et recouvre peu à peu les traces.",
        detailText: "Les chaînes disparaissent sous une pellicule d'eau à chaque vague. Le sable autour des anneaux est tassé, puis rayé par un passage récent; la lanterne protège une flamme minuscule derrière son verre. L'inscription sous la rouille demande de s'approcher avant que la marée remonte.",
        revisitDescriptions: [
          { requires_flags: ["pacte_etienne"], text: "Les mots gravés ne nomment pas celui qui a effacé la seconde ligne. La marée a déjà repris une partie des traces autour des ancres." },
        ],
        hotspots: [
          {
            id: "ancre_etienne",
            name: "Ancre gravée É. Moreau",
            coords: { x: 43, y: 48, width: 20, height: 30 },
            on_click: {
              type: "dialog",
              text: "Sous la rouille, vous déchiffrez : « Celui qui reste garde la porte. Celui qui revient doit choisir. » Une seconde ligne a été grattée; les marques ne disent ni qui l'a effacée ni pourquoi.",
              sets_flags: ["pacte_etienne"],
              clueId: "pacte_etienne",
            },
          },
          {
            id: "lanterne_crique",
            name: "Lanterne encore chaude",
            coords: { x: 71, y: 63, width: 12, height: 15 },
            on_click: {
              type: "dialog",
              text: "La lanterne est chaude. À l'intérieur, une mèche neuve et un morceau de tissu bleu, la couleur du foulard visible sur les dernières photos de Marie.",
              sets_flags: ["veilleur_vivant"],
              clueId: "veilleur_vivant",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire du pacte une inscription à interpréter et d'une lanterne un indice de passage récent.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "revelation",
          tension: "forte",
          objective: "Découvrir ce que les veilleurs ont protégé",
          revealLevel: "revelation",
          entryContext: "Vous descendez sous les falaises avec une corde et découvrez les ancres à marée montante.",
          expectedEvolution: "L'inscription propose une règle de choix; les traces ne révèlent pas l'identité du gardien.",
          exitHint: "Choisissez de préserver la crique ou d'emporter ses indices au village.",
          character: "Les veilleurs, inscription sans signature",
        },
        choices: [
          { text: "Conserver le secret de la crique", action: "goto_zone", target: "clairiere", sets_flags: ["secret_preserve"], consequenceText: "Vous refermez la crique derrière vous." },
          { text: "Retourner au village avec l'inscription", action: "goto_zone", target: "village", sets_flags: ["preuve_crique"], consequenceText: "L'inscription ajoute un lieu à comparer aux autres traces; son auteur reste inconnu." }
        ],
      },
    },

    // ------------------------------------------
    // OBSERVATOIRE DES MARÉES
    // ------------------------------------------
    {
      id: "observatoire",
      name: "Observatoire des Marées",
      description: "Un observatoire oublié au-dessus des nuages",
      coords: { x: 33, y: 17, width: 8, height: 8 },
      unlocked: false,
      visited: false,
      requires_item: "boussole",
      journal_entry: "Au-dessus de la canopée, le dôme laisse passer la pluie. Un disque de laiton est marqué de sel et la boussole dévie près de ses anneaux.",
      relatedClueIds: ["constellation_lue"],
      hints: [
        "La boussole réagit à un ancien mécanisme au nord.",
        "Suivez l'aiguille quand elle cesse de pointer vers la montagne.",
        "La constellation du Serpent indique un chemin plus sûr vers le sommet.",
      ],
      scene: {
        background: "./assets/images/scenes/observatoire_scene.webp",
        music: "ambiance_observatoire_jour",
        text: "L'observatoire domine la canopée. Sous le dôme brisé, un disque de laiton bouge avec la marée; votre boussole dévie vers un serpent gravé dans la pierre, la queue entre les dents.",
        detailText: "La pluie a creusé une ligne sombre dans le sol du dôme. Les anneaux du disque sont piqués de sel; ils bougent à peine, mais l'aiguille de la boussole tressaute chaque fois qu'ils se croisent. Une trappe affleure sous la poussière.",
        revisitDescriptions: [
          { requires_flags: ["constellation_lue"], text: "Le texte découvert sous le disque reste attribué par ressemblance, non signé. La boussole revient vers le nord quand les anneaux s'immobilisent." },
        ],
        hotspots: [
          {
            id: "disque_marees",
            name: "Disque astronomique",
            coords: { x: 38, y: 43, width: 27, height: 25 },
            on_click: {
              type: "dialog",
              text: "Les trois anneaux s'alignent et libèrent une trappe. Une phrase, dans une écriture proche de celle du journal, y est gravée : « Le trésor n'est pas ce qui dort sous la montagne. C'est la personne qui saura y renoncer. » L'attribution reste à vérifier.",
              sets_flags: ["constellation_lue"],
              clueId: "constellation_lue",
              journalText: "Le disque astronomique désigne la constellation du Serpent. Le sommet est une épreuve, pas un trésor à prendre.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Transformer les mouvements de marée et de boussole en indices observables.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "mystere",
          tension: "moderee",
          objective: "Lire les signes qui orientent la montagne",
          revealLevel: "clue",
          entryContext: "La boussole vous a conduit vers le disque de laiton au-dessus de la canopée.",
          expectedEvolution: "L'alignement révèle un texte attribué à Étienne et confirme le chemin du sommet, sans certifier l'auteur.",
          exitHint: "Alignez les trois anneaux puis choisissez votre prochaine destination.",
          character: "Étienne, attribution par comparaison d'écriture",
        },
        choices: [
          { text: "Inscrire la constellation dans le journal", action: "goto_map", requires_flags: ["constellation_lue"], journalText: "La constellation du Serpent confirme le chemin du sommet.", once: true },
          { text: "Descendre vers la montagne", action: "goto_zone", target: "montagne", requires_item: "carte_montagne", requires_flags: ["constellation_lue"], hint: "Le disque doit être aligné avant de suivre ce chemin." },
        ],
      },
    },

    // ------------------------------------------
    // SANCTUAIRE DES MARÉES
    // ------------------------------------------
    {
      id: "sanctuaire",
      name: "Sanctuaire des Marées",
      description: "Un autel volcanique que la mer découvre à marée basse",
      coords: { x: 24, y: 48, width: 8, height: 8 },
      unlocked: false,
      visited: false,
      requires_item: "boussole",
      journal_entry:
        "Les arches de basalte émergent avec la marée basse. Sur l'autel, des traces interrompent la croûte de sel; l'eau remonte déjà entre les pierres.",
      relatedClueIds: ["confession_marie", "foulard_marie"],
      hints: [
        "La boussole ne pointe pas toujours vers la montagne. Suivez-la quand la marée descend.",
        "Le passage sous les arches volcaniques est au sud-ouest de la carte.",
        "Observez l'autel : le flacon scellé contient la preuve qui relie Marie au gardien.",
      ],
      scene: {
        background: "./assets/images/scenes/sanctuaire_scene.webp",
        music: "ambiance_sanctuaire",
        text: "À marée basse, les arches de basalte émergent. Sur l'autel, une fiole et un foulard bleu reposent près d'un motif gravé. La mer remonte déjà; vous avez peu de temps pour examiner les objets avant que l'eau ne les recouvre.",
        detailText: "Le sel craque sous vos semelles. Une ligne de varech marque le niveau atteint à la marée précédente; autour de l'autel, une zone sèche protège la fiole et le tissu. Les arches résonnent par intermittence, mais aucun son ne permet d'en trouver la source.",
        revisitDescriptions: [
          { requires_flags: ["confession_marie"], text: "La note attribuée à Marie reste à recouper; la date du flacon ne précise pas s'il marque un départ ou un retour. L'eau efface peu à peu le contour de l'autel." },
        ],
        hotspots: [
          {
            id: "autel_maree",
            name: "Autel couvert de sel",
            coords: { x: 38, y: 42, width: 25, height: 28 },
            on_click: {
              type: "dialog",
              text: "Le verre contient une mèche de cheveux et une note signée « Marie » : « Je n'ai pas abandonné Étienne. Je garde la porte avec lui. Si notre petit-enfant arrive, qu'il sache que le silence était notre protection, pas notre honte. » Une date figure sur le flacon, sans préciser s'il s'agit d'un départ ou d'un retour.",
              sets_flags: ["confession_marie", "sanctuaire_visite"],
              clueId: "confession_marie",
              journalText: "Une note signée Marie affirme qu'elle et Étienne gardaient ensemble une porte. Sa date et les circonstances restent à recouper."
            },
          },
          {
            id: "foulard_bleu",
            name: "Foulard bleu de Marie",
            coords: { x: 67, y: 56, width: 16, height: 18 },
            on_click: {
              type: "dialog",
              text: "Le tissu est humide, mais il n'a pas été oublié. Une épingle retient un minuscule morceau de carte où l'on distingue trois étoiles et le mot « observatoire ».",
              sets_flags: ["foulard_marie"],
              clueId: "foulard_marie",
              journalText: "Le foulard porte un fragment de carte avec trois étoiles et le mot observatoire. La ressemblance avec le tissu de la photographie ne prouve pas qu'il appartienne à Marie.",
            },
            on_repeat_click: {
              type: "dialog",
              text: "Le foulard est toujours humide sur la pierre. Le fragment de carte indique les trois étoiles et le mot observatoire; rien n'a bougé depuis votre dernière visite.",
              sets_flags: ["foulard_marie"],
              clueId: "foulard_marie",
              journalText: "Le foulard porte un fragment de carte avec trois étoiles et le mot observatoire. La ressemblance avec le tissu de la photographie ne prouve pas qu'il appartienne à Marie.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Présenter la note de Marie comme un témoignage daté de façon incomplète, à recouper.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "repos",
          tension: "moderee",
          objective: "Comprendre la trace laissée par Marie",
          revealLevel: "revelation",
          entryContext: "Vous atteignez les arches à marée basse avec votre boussole.",
          expectedEvolution: "La note attribuée à Marie éclaire le pacte; la fiole ne précise pas quand elle a été déposée.",
          exitHint: "Comparez le message et le foulard, puis choisissez où porter vos indices.",
          character: "Marie, note signée, témoignage à recouper",
        },
        choices: [
          {
            text: "Porter la confession à l'observatoire",
            action: "goto_zone",
            target: "observatoire",
            requires_flags: ["confession_marie"],
            hint: "L'autel doit être observé avant de comprendre le morceau de carte.",
            sets_flags: ["piste_marie"],
            journalText: "La confession de Marie relie le sanctuaire à l'observatoire.",
          },
          {
            text: "Retourner au village avec le foulard",
            action: "goto_zone",
            target: "village",
            requires_flags: ["foulard_marie"],
            hint: "Cherchez d'abord la trace laissée par Marie près de l'autel.",
            sets_flags: ["preuve_marie"],
            consequenceText: "Le foulard devient une preuve, pas seulement un souvenir.",
          },
          { text: "Revenir à la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // CABANE DU CARTOGRAPHE
    // ------------------------------------------
    {
      id: "cabane_cartographe",
      name: "Cabane du Cartographe",
      description: "Un atelier oublié où quelqu'un corrige encore les cartes",
      coords: { x: 61, y: 38, width: 8, height: 8 },
      unlocked: false,
      visited: false,
      requires_item: "journal_pirate",
      journal_entry: "La cabane est basse et sèche sous les lianes. Des cartes couvrent les murs; une longue-vue fendue pointe vers le phare et la poussière garde des traces de doigts.",
      relatedClueIds: ["lettre_marie", "pacte_etienne"],
      hints: [
        "Le village conserve peut-être un journal capable de lire les cartes invisibles.",
        "La piste du phare doit être suivie avec le journal de Grand-Père.",
        "Approchez la grande table : une carte récente révèle un passage sous la lagune.",
      ],
      scene: {
        background: "./assets/images/scenes/cabane_cartographe_scene.webp",
        music: "ambiance_cabane",
        text: "Sous les lianes, une cabane garde ses cartes à l'abri de la pluie. Le journal d'Étienne est ouvert sur la table; une longue-vue fendue, tournée vers le phare, porte des empreintes dans la poussière.",
        detailText: "L'air y sent le papier sec et le bois gonflé. Des lignes de crayon se superposent sur les cartes murales; certaines s'arrêtent au bord de zones arrachées. Une chaise est tournée vers la longue-vue, dont le verre fendu capte encore un point de lumière du phare.",
        revisitDescriptions: [
          { requires_flags: ["carte_cachee"], text: "Le tracé vers la lagune demeure lisible, mais l'annotation qui l'accompagne n'est pas signée. Les empreintes sur la longue-vue ne permettent pas d'identifier le cartographe." },
        ],
        hotspots: [
          {
            id: "table_cartographe",
            name: "Table des cartes",
            coords: { x: 34, y: 46, width: 32, height: 22 },
            on_click: {
              type: "dialog",
              text: "En posant le journal sur la carte, vous distinguez une phrase à l'encre pâle, dans une écriture proche de celle d'Étienne : « Marie garde le phare. Étienne garde la porte. Si notre petit-enfant revient, qu'il ne cherche pas à nous sauver : qu'il choisisse ce que l'île mérite de conserver. » Un tracé mène à une lagune cachée; la page n'est pas signée.",
              sets_flags: ["carte_cachee", "pacte_compris"],
              clueId: "carte_cachee",
              journalText: "La carte cachée contient une phrase non signée qui attribue la garde de la porte à Étienne et Marie. L'écriture ressemble à celle d'Étienne, sans prouver qui l'a tracée."
            },
          },
          {
            id: "telescope_cabane",
            name: "Longue-vue fendue",
            coords: { x: 72, y: 27, width: 14, height: 22 },
            on_click: {
              type: "dialog",
              text: "Dans la longue-vue, le phare apparaît éteint. Une silhouette s'en éloigne vers les arches volcaniques. Elle porte un foulard bleu.",
              sets_flags: ["marie_en_route"],
              clueId: "marie_en_route",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire converger le journal et la carte sans rendre certaine l'identité de chaque annotation.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "decouverte",
          tension: "moderee",
          objective: "Suivre la carte cachée jusqu’à la lagune",
          revealLevel: "clue",
          entryContext: "Le journal d'Étienne et une piste du phare vous ont mené à cette cabane.",
          expectedEvolution: "Le tracé mène à la lagune; les notes sur Marie et Étienne restent des sources attribuées.",
          exitHint: "Examinez la table des cartes puis suivez le tracé si vous le souhaitez.",
          character: "Le cartographe, auteur non identifié",
        },
        choices: [
          {
            text: "Suivre le tracé jusqu'à la lagune",
            action: "goto_zone",
            target: "lagune_echo",
            requires_item: "corde",
            requires_flags: ["carte_cachee"],
            hint: "La table doit être inspectée avant de comprendre le tracé.",
            sets_flags: ["piste_lagune"],
          },
          { text: "Retourner au village", action: "goto_zone", target: "village" },
          { text: "Revenir à la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // LAGUNE DES ÉCHOS
    // ------------------------------------------
    {
      id: "lagune_echo",
      name: "Lagune des Échos",
      description: "Une porte noyée où la voix des absents revient avec la marée",
      coords: { x: 87, y: 48, width: 8, height: 8 },
      unlocked: false,
      visited: false,
      requires_item: "corde",
      journal_entry: "La porte de pierre affleure sous l'eau calme. Une corde permet d'approcher du seuil; le courant tire vers les arches et emporte les mots prononcés trop bas.",
      relatedClueIds: ["voix_etienne"],
      hints: [
        "La carte cachée mène aux arches à l'est, mais il faudra descendre prudemment.",
        "La corde permet d'atteindre la porte noyée sans se laisser emporter par la marée.",
        "Lisez l'inscription sous la porte : elle rappelle que le gardien peut refuser d'ouvrir.",
      ],
      scene: {
        background: "./assets/images/scenes/lagune_echo_scene.webp",
        music: "ambiance_lagune",
        text: "Une porte de pierre affleure sous l'eau. À chaque vague, des mots remontent des arches avec un timbre qui vous semble familier; ils demandent d'abord de comprendre. La corde vous maintient au bord, hors du courant.",
        detailText: "Les algues s'écartent puis se rabattent sur les lettres gravées au seuil. La corde tendue vibre sous votre paume à chaque retour du courant; plus loin, une lanterne dérive sans franchir les arches. L'eau déforme les sons avant qu'ils atteignent la rive.",
        revisitDescriptions: [
          { requires_flags: ["porte_refusee"], text: "L'inscription dit que le gardien peut refuser d'ouvrir. Le timbre de l'écho vous paraît familier, mais la réverbération ne confirme aucun nom." },
        ],
        hotspots: [
          {
            id: "porte_noyee",
            name: "Porte noyée",
            coords: { x: 42, y: 48, width: 28, height: 25 },
            required_item: "corde",
            on_use: {
              type: "dialog",
              text: "La corde vous maintient au bord de l'eau. Sous la pierre, vous trouvez une dernière inscription : « Le gardien n'est pas prisonnier. Il est celui qui dit non. » La porte reste fermée, mais la peur, elle, s'est ouverte.",
              sets_flags: ["porte_refusee", "voix_etienne"],
              clueId: "voix_etienne",
              journalText: "L'inscription affirme que le gardien peut refuser d'ouvrir la porte. Le timbre évoque Étienne, mais l'écho ne permet pas d'identifier la voix.",
            },
          },
          {
            id: "lanterne_lagune",
            name: "Lanterne à la dérive",
            coords: { x: 72, y: 28, width: 15, height: 18 },
            on_click: {
              type: "dialog",
              text: "La lanterne porte le sceau du phare. À l'intérieur, une clé a été remplacée par un petit morceau de miroir. Marie vous a laissé un choix, pas une solution.",
              sets_flags: ["choix_marie"],
              clueId: "choix_marie",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire éprouver l'incertitude d'une voix réverbérée et laisser la porte fermée.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "tension",
          tension: "forte",
          objective: "Écouter la mémoire de l’île sans la forcer",
          revealLevel: "clue",
          entryContext: "Vous suivez un tracé jusqu'à une porte de pierre au bord d'une lagune.",
          expectedEvolution: "L'inscription invite à respecter le refus; le timbre ne suffit pas à identifier la voix.",
          exitHint: "Lisez l'inscription puis repartez vers la montagne ou le sanctuaire.",
          character: "Le gardien, voix non identifiée",
        },
        choices: [
          {
            text: "Respecter la porte et préparer le sommet",
            action: "goto_zone",
            target: "montagne",
            requires_item: "carte_montagne",
            requires_flags: ["porte_refusee"],
            hint: "La porte ne s'ouvre pas avec une clé. Écoutez d'abord la voix.",
            sets_flags: ["respect_gardien"],
            consequenceText: "Vous choisissez de comprendre avant de prendre.",
          },
          { text: "Retourner au sanctuaire", action: "goto_zone", target: "sanctuaire" },
          { text: "Revenir à la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // JARDIN DES LUCIOLES
    // ------------------------------------------
    {
      id: "jardin_lucioles",
      name: "Jardin des Lucioles",
      description: "Un jardin souterrain où les souvenirs brillent dans la mousse",
      coords: { x: 16, y: 29, width: 8, height: 8 },
      unlocked: false,
      visited: false,
      requires_item: "boussole",
      journal_entry:
        "Sous les racines, un bassin de pierre recueille l'eau qui filtre du plafond. Les lucioles bleues se regroupent dans la mousse, puis se dispersent au moindre mouvement.",
      relatedClueIds: ["preuve_trois_cercles"],
      hints: [
        "La boussole quitte le nord près des racines au nord-ouest.",
        "Cherchez une clairière sous les lianes, là où les lucioles ne s'éteignent jamais.",
        "Les trois bassins portent les mêmes symboles que le médaillon.",
      ],
      scene: {
        background: "./assets/images/scenes/jardin_lucioles_scene.webp",
        music: "ambiance_jardin",
        text: "Derrière les racines, un jardin souterrain s'ouvre autour d'un bassin de pierre. Les lucioles bleues dessinent un visage, puis se figent quand la boussole cesse de trembler. Une voix d'enfant semble venir de la mousse.",
        detailText: "L'eau du bassin est si calme qu'elle reflète les racines comme un plafond inversé. Trois cercles pâles marquent la margelle; la mousse les recouvre par endroits, et les lucioles s'y regroupent quand vous approchez le médaillon. Leur mouvement ne révèle pas qui les attire.",
        revisitDescriptions: [
          { requires_flags: ["jardin_lu"], text: "Les trois cercles ont donné une piste, pas une explication de la voix. La date trouvée sous la pierre reste à comparer aux registres du port." },
        ],
        hotspots: [
          {
            id: "bassin_lucioles",
            name: "Bassin aux lucioles",
            coords: { x: 35, y: 44, width: 28, height: 24 },
            on_click: {
              type: "dialog",
              text: "Lorsque vous approchez le médaillon, les lucioles s'alignent en trois cercles. Le premier représente la mer, le deuxième la montagne, le troisième une porte fermée. Un message apparaît dans la mousse : « Ne rassemble pas les preuves pour posséder. Rassemble-les pour choisir. »",
              sets_flags: ["jardin_lu", "preuve_trois_cercles"],
              clueId: "preuve_trois_cercles",
              journalText: "Le jardin révèle le principe du pacte : les indices ne servent pas à forcer la porte, mais à décider s'il faut l'ouvrir.",
            },
          },
          {
            id: "pierre_souvenir",
            name: "Pierre de souvenir",
            coords: { x: 69, y: 28, width: 16, height: 20 },
            on_click: {
              type: "dialog",
              text: "Sous la pierre, une date : 12 novembre 1986, jour où le nom d'Étienne cesse d'apparaître dans les registres du port. Au dos, une initiale : M. Elle pourrait désigner Marie, sans le prouver.",
              sets_flags: ["date_disparition"],
              clueId: "date_disparition",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire relier les motifs et la date tout en gardant l'attribution ouverte.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "decouverte",
          tension: "moderee",
          objective: "Déchiffrer le signal des trois cercles",
          revealLevel: "clue",
          entryContext: "La boussole dévie près des racines et vous conduit sous terre.",
          expectedEvolution: "Les cercles et la date donnent une piste vers la radio, sans identifier la main qui a laissé les marques.",
          exitHint: "Observez le bassin puis suivez les lucioles si vous le souhaitez.",
          character: "Marie, initiale et date, attribution incertaine",
        },
        choices: [
          {
            text: "Suivre les lucioles vers la station radio",
            action: "goto_zone",
            target: "station_radio",
            requires_item: "journal_pirate",
            requires_flags: ["jardin_lu"],
            hint: "Le bassin doit être observé avant de suivre la nouvelle piste.",
            sets_flags: ["piste_radio"],
            consequenceText: "Les lucioles s'élèvent vers le nord-est et vous montrent un ancien relais.",
          },
          { text: "Retourner à la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // STATION RADIO DES VEILLEURS
    // ------------------------------------------
    {
      id: "station_radio",
      name: "Station Radio des Veilleurs",
      description: "Un relais oublié qui capte encore les voix de l'île",
      coords: { x: 73, y: 22, width: 8, height: 8 },
      unlocked: false,
      visited: false,
      requires_item: "journal_pirate",
      journal_entry:
        "La station relayait les messages du large. Une date apparaît sur la console, mais aucun registre n'indique quand le signal a été reçu ni qui l'a réglée.",
      relatedClueIds: ["message_radio"],
      hints: [
        "Le journal permet de comprendre les fréquences gravées sur la console.",
        "La piste des lucioles mène à une tour basse près du phare.",
        "Le journal permet de comprendre les fréquences de la console; la date du jardin aide à interpréter le message.",
      ],
      scene: {
        background: "./assets/images/scenes/station_radio_scene.webp",
        music: "ambiance_radio",
        text: "La station sent la poussière, l'huile et l'orage. Une lampe reste allumée; le foulard bleu de Marie est épinglé à la carte. Le haut-parleur grésille, mais la voix s'interrompt avant de donner un nom.",
        detailText: "Un cadran oscille entre deux fréquences malgré l'interrupteur abaissé. La poussière a été essuyée autour des commandes; des gouttes d'huile marquent le bord de la table. Le foulard est maintenu par une épingle rouillée, au-dessus d'une carte pliée en trois.",
        revisitDescriptions: [
          { requires_flags: ["message_radio"], text: "Le message attribué à Étienne ne porte pas d'année. La fréquence reste silencieuse; votre réponse et la transmission au phare demeurent des choix distincts." },
        ],
        hotspots: [
          {
            id: "console_radio",
            name: "Console radio",
            coords: { x: 32, y: 48, width: 34, height: 23 },
            on_click: {
              type: "dialog",
              text: "En réglant le bouton sur le 12 novembre, une voix que vous attribuez à Étienne grésille : « Le gardien ne doit pas être sauvé contre son gré. La montagne ouvrira le passage, mais seule la vérité décidera de la sortie. » Le signal coupe après : « Choisis avec soin. » L'année de l'enregistrement reste inconnue.",
              sets_flags: ["message_radio", "voix_confirmee"],
              clueId: "message_radio",
              journalText: "La voix attribuée à Étienne demande qu'on ne le délivre pas contre son gré. L'enregistrement ne permet pas d'établir quand le message a été transmis.",
            },
          },
          {
            id: "carte_station",
            name: "Carte annotée",
            coords: { x: 68, y: 29, width: 18, height: 19 },
            on_click: {
              type: "dialog",
              text: "La carte relie le phare, le sanctuaire et la montagne. Trois traits forment un triangle autour d'une porte. Une note de Marie précise : « La compassion est aussi une clé. »",
              sets_flags: ["triangle_veilleurs", "choix_compassion"],
              clueId: "triangle_veilleurs",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Donner un témoignage sonore fort sans en faire une preuve d'identité ou de date.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "tension",
          tension: "forte",
          objective: "Écouter le message radio et évaluer l'attribution de la voix",
          revealLevel: "revelation",
          entryContext: "Vous entrez dans un ancien relais où le signal grésille encore.",
          expectedEvolution: "La voix attribuée à Étienne exprime une demande; sa date d'enregistrement reste inconnue.",
          exitHint: "Écoutez le message puis choisissez de répondre, le transmettre ou poursuivre les étoiles.",
          character: "Voix attribuée à Étienne, enregistrement non daté",
        },
        choices: [
          {
            text: "Observer les étoiles avant de monter",
            action: "goto_zone",
            target: "observatoire_nuit",
            requires_flags: ["message_radio"],
            sets_flags: ["piste_etoiles"],
            consequenceText: "La fréquence change. Une coupole oubliée s'allume sur la crête ouest.",
          },
          {
            text: "Répondre : je respecterai votre choix",
            action: "goto_zone",
            target: "montagne",
            requires_item: "carte_montagne",
            requires_flags: ["message_radio"],
            hint: "Écoutez le message jusqu'au bout avant de répondre.",
            sets_flags: ["promesse_respect"],
            consequenceText: "La radio se tait. Au loin, la montagne s'illumine d'un mince trait doré.",
          },
          {
            text: "Transmettre le signal au phare",
            action: "goto_zone",
            target: "phare",
            requires_item: "lanterne",
            requires_flags: ["message_radio"],
            sets_flags: ["signal_phare"],
            journalText: "J'ai transmis au phare la voix attribuée à Étienne. Le signal a changé; je ne sais pas qui l'entendra."
          },
          { text: "Revenir à la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // CRIQUE DES LANTERNES : nouvelle intrigue
    // ------------------------------------------
    {
      id: "crique_lanternes",
      name: "Crique des Lanternes",
      description: "Une crique cachée où les veilleurs communiquaient avec le large",
      coords: { x: 86, y: 70, width: 8, height: 8 },
      unlocked: false,
      visited: false,
      requires_item: "boussole",
      journal_entry: "Une arche de racines abrite une rangée de lanternes au-dessus de la jetée. La marée a effacé une partie des marques dans le bois; l'une des lampes garde encore de la chaleur.",
      relatedClueIds: ["ordre_lanternes", "marie_veille"],
      hints: [
        "La boussole dévie près de la côte est, là où les racines plongent dans la mer.",
        "Allumez les lanternes dans l'ordre des marées gravé sur la jetée.",
        "La lanterne bleue ne parle pas du trésor : elle parle de Marie.",
      ],
      scene: {
        background: "./assets/images/scenes/cove_lanternes_scene.webp",
        music: "ambiance_crique",
        text: "La boussole vous conduit sous une arche de racines. Des lanternes bordent une crique noire; l'une d'elles est encore chaude. Des marques couvrent la jetée, comme si quelqu'un avait codé l'ordre des lumières.",
        detailText: "Le bois de la jetée est gonflé par l'eau et strié de lignes à demi effacées. Des mèches de longueurs différentes pendent sous les lanternes; la bleue est froide, les autres portent des traces de suie. La marée fait claquer une chaîne contre les pilotis.",
        revisitDescriptions: [
          { requires_flags: ["marie_veille"], text: "La note qui évoque un autre nom n'est pas signée; la silhouette a disparu dans la brume. Les empreintes s'arrêtent toujours au bord de l'eau." },
        ],
        hotspots: [
          {
            id: "lanternes_maree",
            name: "Rangée de lanternes",
            coords: { x: 34, y: 34, width: 32, height: 28 },
            on_click: {
              type: "dialog",
              text: "Les marques de la jetée suivent le cycle des marées : basse, montante, haute, descendante. Quatre lanternes attendent sur leurs crochets; la bleue est froide au toucher.",
              sets_flags: ["marques_jetee_lues"],
              journalText: "Les marques de la jetée donnent l'ordre des quatre lanternes : basse, montante, haute, descendante.",
            },
            on_use: {
              type: "dialog",
              text: "Vous allumez les quatre lanternes dans l'ordre du cycle. La lumière bleue révèle sous le bois une note sans signature : « Marie n'a pas disparu. Elle a choisi un autre nom pour pouvoir veiller. » Une silhouette bouge de l'autre côté de l'eau, puis s'efface dans la brume.",
              sets_flags: ["ordre_lanternes", "marie_veille"],
              clueId: "marie_veille",
              journalText: "Une note anonyme affirme que Marie aurait pris un autre nom. La silhouette ne permet pas de l'identifier; l'inscription reste à confronter à d'autres traces.",
            },
          },
          {
            id: "empreintes_crique",
            name: "Empreintes dans le sable",
            coords: { x: 68, y: 63, width: 18, height: 16 },
            on_click: {
              type: "dialog",
              text: "Les empreintes sont fraîches. Elles s'arrêtent devant l'eau, là où une petite barque aurait pu repartir. Dans le sable, un bouton de cuivre porte le symbole des veilleurs.",
              sets_flags: ["veilleur_recent"],
              clueId: "veilleur_recent",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire résoudre l'ordre des lanternes et distinguer la note anonyme de la silhouette observée.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "mystere",
          tension: "croissante",
          objective: "Retrouver l’ordre des lanternes",
          revealLevel: "clue",
          entryContext: "La boussole vous mène sous une arche de racines jusqu'à la jetée.",
          expectedEvolution: "La séquence révèle un message non signé et ouvre la piste des archives.",
          exitHint: "Suivez les marques de marée puis comparez la note aux autres traces.",
          character: "Les veilleurs, note anonyme, auteur inconnu",
        },
        choices: [
          {
            text: "Suivre le symbole vers les archives maritimes",
            action: "goto_zone",
            target: "archives_maritimes",
            requires_item: "journal_pirate",
            requires_flags: ["ordre_lanternes"],
            hint: "Les lanternes doivent être allumées dans l'ordre des marées.",
            sets_flags: ["piste_archives"],
            consequenceText: "Une lanterne s'éteint. Au loin, une porte de pierre s'ouvre dans la falaise.",
          },
          { text: "Retourner au village", action: "goto_zone", target: "village" },
          { text: "Revenir à la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // ARCHIVES MARITIMES : nouvelle intrigue
    // ------------------------------------------
    {
      id: "archives_maritimes",
      name: "Archives Maritimes",
      description: "Une chambre d'archives où le pacte des veilleurs est conservé",
      coords: { x: 68, y: 46, width: 8, height: 8 },
      unlocked: false,
      visited: false,
      requires_item: "journal_pirate",
      journal_entry: "Les archives rassemblent des noms, des cartes et des annotations autour du pacte. Plusieurs écritures se côtoient; le registre ne précise pas qui a ajouté chaque note ni à quelle date.",
      relatedClueIds: ["registre_veilleurs", "acte_naissance_emile"],
      hints: [
        "Le journal de Grand-Père permet de lire les annotations marginales.",
        "Cherchez le registre dont la couverture porte le même symbole que le médaillon.",
        "La dernière page indique que la sortie dépendra de votre choix, pas de votre inventaire.",
      ],
      scene: {
        background: "./assets/images/scenes/archive_maritime_scene.webp",
        music: "ambiance_archives",
        text: "La porte donne sur une salle sèche au cœur de la falaise. Des cartes se rejoignent par des fils de cuivre; un registre repose sous une lampe, sa couverture marquée du médaillon. L'écriture d'Étienne apparaît dans la marge.",
        detailText: "L'air est frais et sent la cire, loin de l'humidité des arches. Des fils de cuivre relient des cartes dont plusieurs routes sont barrées; sous la lampe, une poussière fine reste intacte autour du registre. Les écritures changent d'une page à l'autre.",
        revisitDescriptions: [
          { requires_flags: ["registre_veilleurs"], text: "Votre nom figure dans le registre, mais la page ne donne ni date ni signature. Les routes barrées convergent vers le crâne sans expliquer qui a préparé le volume." },
        ],
        hotspots: [
          {
            id: "registre_veilleurs",
            name: "Registre des veilleurs",
            coords: { x: 37, y: 42, width: 28, height: 25 },
            on_click: {
              type: "dialog",
              text: "Le registre porte plusieurs noms (Étienne, Marie, Anselmo), puis le vôtre, à l'encre plus fraîche. Une annotation demande de choisir entre rendre l'île publique et protéger les informations du registre. Rien n'indique qui a écrit cette consigne.",
              sets_flags: ["registre_veilleurs", "choix_final_connu"],
              clueId: "registre_veilleurs",
              journalText: "Mon nom apparaît à l'encre fraîche dans le registre, sans date ni signature. Une annotation pose un choix de transmission; je ne sais pas qui l'a écrite ni si elle m'était destinée.",
            },
          },
          {
            id: "carte_routes",
            name: "Carte des routes effacées",
            coords: { x: 69, y: 24, width: 20, height: 23 },
            on_click: {
              type: "dialog",
              text: "Les routes sont barrées une à une, comme si chaque passage avait été fermé pour protéger quelqu'un. Une seule ligne reste intacte : elle monte vers le crâne.",
              sets_flags: ["route_crane"],
              clueId: "route_crane",
            },
          },
          {
            id: "registre_naissances",
            name: "Registre des naissances",
            coords: { x: 18, y: 68, width: 18, height: 16 },
            on_click: {
              type: "dialog",
              text: "Une liasse de pages d'état civil repose sous un poids de laiton. Une ligne est encore lisible : « Émile, né le 3 mars 1962, fils de Marie Lefèvre. » Le nom du père n'est pas inscrit. En marge, une main plus récente a ajouté : « Ne pas confondre silence et abandon. »",
              sets_flags: ["acte_naissance_emile"],
              clueId: "acte_naissance_emile",
              journalText: "Une page d'état civil présente Émile comme le fils de Marie, né en 1962. Le père n'est pas nommé; le lien avec Étienne reste une hypothèse.",
            },
          },
          {
            id: "calque_portulan",
            name: "Calque du portulan",
            coords: { x: 14, y: 22, width: 16, height: 14 },
            on_click: {
              type: "dialog",
              text: "Sous une pile de cartes, un calque sur papier huilé reprend le trait de côte avant les corrections. Une route longe l'ouest, passe par le sanctuaire et rejoint la chapelle des Mémoires puis le village. Une date au crayon, 1782, a été ajoutée après coup; aucune signature ne l'accompagne.",
              sets_flags: ["fragment_trace_origine"],
              clueId: "fragment_trace_origine",
              journalText: "Un calque du portulan trouvé aux archives reprend le tracé côtier d'origine. La date de 1782 est annotée au crayon; la main du copiste reste inconnue.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Présenter la preuve documentaire finale avec ses limites d'auteur et de datation.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "revelation",
          tension: "forte",
          objective: "Rassembler la preuve finale dans les archives",
          revealLevel: "revelation",
          entryContext: "La porte de la crique mène à une salle sèche couverte de registres et de cartes.",
          expectedEvolution: "Le registre rassemble des noms et pose un choix; son auteur et l'origine de votre nom restent inconnus.",
          exitHint: "Lisez le registre puis décidez si vous montez au crâne ou retournez à la carte.",
          character: "Les veilleurs, écritures multiples",
        },
        choices: [
          {
            id: "archives_ouvrir_greffe",
            text: "Ouvrir la porte du greffe maritime",
            action: "goto_zone",
            target: "greffe_maritime",
            requires_completed_game: true,
            requires_flags: ["registre_veilleurs"],
            hint: "Lisez le registre des veilleurs, puis revenez après une première traversée.",
            consequenceText: "Une porte de service s'ouvre derrière les archives. Le port a gardé ses propres registres.",
          },
          {
            text: "Monter vers le crâne avec la vérité complète",
            action: "goto_zone",
            target: "montagne",
            requires_item: "carte_montagne",
            requires_flags: ["registre_veilleurs"],
            hint: "Lisez le registre des veilleurs avant de partir.",
            sets_flags: ["verite_complete"],
            consequenceText: "Vous refermez le registre. La montagne vous répond par trois coups sourds.",
          },
          { text: "Retourner à la crique", action: "goto_zone", target: "crique_lanternes" },
          { text: "Revenir à la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // OBSERVATOIRE DE NUIT : intrigue des étoiles
    // ------------------------------------------
    {
      id: "observatoire_nuit",
      name: "Observatoire de Nuit",
      description: "Une coupole oubliée où les étoiles révèlent les noms des veilleurs",
      coords: { x: 40, y: 22, width: 8, height: 8 },
      unlocked: true,
      visited: false,
      journal_entry:
        "La coupole fermée laisse passer un filet d'air salé. Trois étoiles bleues restent visibles dans la fente du dôme; le vieux télescope porte une bague de réglage couverte de poussière.",
      relatedClueIds: ["constellation_veilleurs", "lettre_observatoire"],
      hints: [
        "Le message de la station radio donne la date à régler sur le télescope.",
        "Alignez les trois étoiles bleues avec la fente de la coupole.",
        "La constellation révèle une chapelle sous les falaises de l'ouest.",
      ],
      scene: {
        background: "./assets/images/scenes/observatoire_nuit_scene.webp",
        music: "ambiance_observatoire",
        text: "La coupole s'ouvre avec un soupir de métal. Trois étoiles bleues, absentes des atlas, brillent au-dessus du vieux télescope. Dans la poussière, deux initiales : M. et É. Un souvenir de la radio vous revient, sans en révéler davantage.",
        detailText: "Le mécanisme de la coupole laisse une traînée de rouille sur la pierre. La bague du télescope est froide, mais la poussière autour d'elle a été déplacée; à travers le verre, les trois points bleus restent visibles même lorsque les nuages couvrent le ciel.",
        revisitDescriptions: [
          { requires_flags: ["constellation_veilleurs"], text: "La projection indique la chapelle, tandis que le carnet non daté parle d'un choix partagé. Les deux sources ne se confirment pas mutuellement." },
        ],
        hotspots: [
          {
            id: "telescope_etoiles",
            name: "Télescope des veilleurs",
            coords: { x: 38, y: 32, width: 26, height: 29 },
            on_click: {
              type: "dialog",
              text: "Vous tournez la bague sur le 12 novembre, la date que la radio a laissée dans votre mémoire. Les trois étoiles s'alignent et projettent un cercle de lumière sur le sol. Une carte apparaît : la chapelle des mémoires, sous les falaises de l'ouest. Au centre, une phrase : « Ne forcez jamais la porte. Elle s'ouvre à celui qui se souvient. »",
              sets_flags: ["constellation_veilleurs", "chapelle_revelee"],
              clueId: "constellation_veilleurs",
              journalText: "La constellation des veilleurs, réglée sur le 12 novembre, révèle la chapelle des mémoires et rappelle que la dernière porte s'ouvre par la compréhension, non par la force.",
            },
          },
          {
            id: "carnet_observatoire",
            name: "Carnet sous la coupole",
            coords: { x: 68, y: 64, width: 19, height: 18 },
            on_click: {
              type: "dialog",
              text: "Le carnet contient une seule page lisible, dans une écriture proche de celle du journal : « Marie, si notre petit-enfant revient un jour, montre-lui la chapelle. Qu'il sache que nous n'avons pas fui. Nous avons choisi de rester là où le monde ne pouvait pas nous utiliser. » La page n'est ni datée ni signée.",
              sets_flags: ["lettre_observatoire"],
              clueId: "lettre_observatoire",
              journalText: "Un passage non daté, dans une écriture proche de celle du journal, présente la disparition comme un choix de protection partagé par Marie et Étienne. L'attribution reste à vérifier."
            },
          },
          {
            id: "calque_etienne",
            name: "Calque corrigé d'Étienne",
            coords: { x: 14, y: 16, width: 18, height: 14 },
            on_click: {
              type: "dialog",
              text: "Sous le télescope, un calque de travail porte des corrections à l'encre rouge. Le raccourci du village est barré; une ligne nouvelle rejoint l'observatoire et le sentier du crâne. L'écriture ressemble à celle du journal d'Étienne, mais le calque n'est pas signé et ne porte aucune date.",
              sets_flags: ["fragment_corrections_etienne"],
              clueId: "fragment_corrections_etienne",
              journalText: "Un calque corrigé à l'encre rouge a été trouvé à l'observatoire de nuit. L'écriture ressemble à celle d'Étienne; le raccourci du village est barré et la route de l'observatoire rouverte.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire d'un alignement d'étoiles un repère concret et d'un carnet une source à vérifier.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "mystere",
          tension: "moderee",
          objective: "Relier les étoiles à la chapelle",
          revealLevel: "revelation",
          entryContext: "Le signal de la radio vous conduit à une coupole oubliée sur la crête.",
          expectedEvolution: "Le télescope révèle la chapelle; le carnet attribué à Étienne évoque un choix de protection.",
          exitHint: "Alignez les étoiles puis suivez le tracé vers la chapelle.",
          character: "Étienne, écriture attribuée par ressemblance",
        },
        choices: [
          {
            text: "Suivre la carte vers la chapelle des mémoires",
            action: "goto_zone",
            target: "chapelle_memoires",
            requires_flags: ["chapelle_revelee"],
            hint: "Observez le télescope avant de suivre la projection d'étoiles.",
            sets_flags: ["piste_chapelle"],
            consequenceText: "Le cercle de lumière s'étire vers l'ouest. Une cloche sonne sous la falaise.",
          },
          { text: "Retourner à la station radio", action: "goto_zone", target: "station_radio" },
          { text: "Revenir à la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // CHAPELLE DES MÉMOIRES : choix de transmission
    // ------------------------------------------
    {
      id: "chapelle_memoires",
      name: "Chapelle des Mémoires",
      description: "Une chapelle noyée où les veilleurs déposaient leurs serments",
      coords: { x: 29, y: 62, width: 8, height: 8 },
      unlocked: true,
      visited: false,
      journal_entry:
        "L'eau vous arrive aux chevilles. Des bougies brûlent sous leurs coupelles et la dernière flamme vacille près d'une porte de pierre; la cire porte vos initiales.",
      relatedClueIds: ["serment_chapelle", "appel_chapelle"],
      hints: [
        "La constellation mène à une porte cachée sous les falaises.",
        "Approchez-vous de la cloche immergée et écoutez son écho.",
        "La dernière bougie présente un choix : transmettre la vérité ou garder le pacte.",
      ],
      scene: {
        background: "./assets/images/scenes/chapelle_memoires_scene.webp",
        music: "ambiance_chapelle",
        text: "L'eau vous arrive aux chevilles. Des bougies brûlent sous leurs coupelles, chacune portant le nom d'un veilleur. Au fond, une porte de pierre reprend le motif du médaillon; la dernière flamme vacille comme un visage familier.",
        detailText: "L'eau froide déforme les reflets des plaques gravées. Les coupelles de cire sont sèches malgré l'humidité, et la dernière bougie porte une mèche neuve; le courant frôle vos chevilles sans déplacer les flammes. La porte ne présente ni poignée ni serrure.",
        revisitDescriptions: [
          { requires_flags: ["serment_chapelle"], text: "Le serment donne deux issues possibles et ne choisit pas à votre place. Les initiales sur la cire ne prouvent pas qui a préparé cette salle." },
        ],
        hotspots: [
          {
            id: "cloche_immergee",
            name: "Cloche immergée",
            coords: { x: 20, y: 57, width: 24, height: 20 },
            on_click: {
              type: "dialog",
              text: "Vous touchez la cloche. Son tintement traverse l'eau; une seconde sonnerie répond de très loin sous la montagne. Une voix de femme murmure : « Nous t'avons entendu. Maintenant, choisis ce que le monde mérite de savoir. » Vous ne pouvez pas l'identifier.",
              sets_flags: ["appel_chapelle", "voix_marie"],
              clueId: "appel_chapelle",
              journalText: "Une seconde cloche a répondu depuis la montagne, puis une voix de femme a parlé. Je ne peux pas confirmer qu'il s'agissait de Marie.",
            },
          },
          {
            id: "bougie_dernier_veilleur",
            name: "Dernière bougie",
            coords: { x: 70, y: 35, width: 16, height: 26 },
            on_click: {
              type: "dialog",
              text: "La cire porte vos initiales. Sous la bougie, une plaque indique : « Un secret partagé devient une responsabilité. Un secret gardé devient une promesse. » La porte vibre doucement sous votre main.",
              sets_flags: ["serment_chapelle", "choix_transmission"],
              clueId: "serment_chapelle",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Ralentir le parcours avant le choix et rendre visibles ses deux coûts moraux.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "repos",
          tension: "climax",
          objective: "Choisir ce qui doit être transmis",
          revealLevel: "climax",
          entryContext: "Les étoiles vous ont guidé sous les falaises jusqu'à une porte et des bougies gravées.",
          expectedEvolution: "Les preuves préparent le choix de protéger le pacte ou de transmettre l'histoire; aucune voie n'est imposée.",
          exitHint: "Écoutez la cloche et lisez le serment avant de choisir.",
          character: "Marie, voix non identifiée et traces gravées",
        },
        choices: [
          {
            text: "Protéger le pacte des veilleurs",
            action: "goto_zone",
            target: "montagne",
            requires_item: "carte_montagne",
            requires_flags: ["serment_chapelle"],
            hint: "Lisez le serment gravé sous la dernière bougie.",
            sets_flags: ["choix_protection"],
            consequenceText: "La porte s'ouvre sans bruit. Au-delà, un passage rejoint le sentier du crâne.",
            journalText: "J'ai choisi de protéger le pacte avant de rejoindre la montagne.",
          },
          {
            text: "Préparer la vérité pour le monde",
            action: "goto_zone",
            target: "village",
            requires_flags: ["choix_transmission"],
            hint: "La dernière bougie contient la décision que vous devrez assumer.",
            sets_flags: ["choix_revelation"],
            consequenceText: "Vous remontez avec les noms et les preuves. Le village devra entendre toute l'histoire.",
            journalText: "J'ai choisi de préparer une transmission publique de l'histoire des veilleurs.",
          },
          {
            id: "route_calque_marie",
            text: "Descendre par la faille du calque de Marie",
            action: "goto_zone",
            target: "chapelle_basse",
            requires_flags: ["fragment_corrections_marie"],
            requires_completed_game: true,
            hideUntilAvailable: true,
            hideUntilFlags: ["fragment_corrections_marie"],
            hint: "Le calque de Marie indique une descente sous la chapelle; elle ne s'ouvre qu'après une première traversée.",
            sets_flags: ["route_chapelle_basse"],
            consequenceText: "Vous suivez la ligne bleue jusqu'à une faille derrière la dernière bougie. L'escalier descend sous la chapelle.",
            journalText: "J'ai suivi le calque attribué à Marie : une faille derrière la chapelle des Mémoires descend vers la chapelle basse, sans passer par la chambre des cartes.",
          },
          { text: "Retourner à l'observatoire", action: "goto_zone", target: "observatoire_nuit" },
          { text: "Revenir à la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // MONTAGNE DU CRÂNE
    // ------------------------------------------
    {
      id: "montagne",
      name: "Montagne du Crâne",
      description: "Le sommet en forme de crâne qui surplombe toute l'île",
      coords: { x: 50, y: 15, width: 9, height: 9 },
      unlocked: false,
      visited: false,
      requires_item: "carte_montagne",
      journal_entry:
        "Le sentier atteint une paroi en forme de crâne. Une fissure porte le motif du médaillon; des pas vont jusqu'au seuil puis repartent vers le bas. Je ne sais pas qui les a laissés ni ce qui se trouve derrière la roche.",
      relatedClueIds: ["sequence_pierres", "revelation_montagne"],
      hints: [
        "Il vous manque la carte indiquant le chemin vers ce sommet.",
        "Un coffre enfoui sur la plage contient le fragment de carte.",
        "Avec le fragment de carte et le médaillon, l'entrée secrète s'ouvrira.",
      ],
      scene: {
        background: "./assets/images/scenes/montagne_scene.webp",
        music: "ambiance_montagne",
        text: "Le sentier s'achève devant une paroi en forme de crâne. Entre les orbites de pierre, une fissure cache une entrée taillée dans la roche. Le vent qui s'en échappe semble porter une voix.",
        detailText: "Derrière vous, la côte se découpe en criques minuscules et le village n'est plus qu'une poignée de toits sous la brume. Ici, le vent siffle dans les cavités du roc avec une régularité presque humaine. La poussière devant la fissure porte des pas dans les deux sens : quelqu'un est venu jusqu'au seuil, puis a choisi de repartir.",
        revisitDescriptions: [
          { requires_flags: ["sequence_pierres"], text: "La séquence des pierres répond aux cristaux de la fissure : le passage semble moins hostile, sans révéler ce qui l'attend. Vous pouvez encore repartir sans l'ouvrir." },
          { requires_flags: ["revelation_montagne"], text: "Le motif des cristaux rejoint celui de la fresque, mais la fissure ne révèle pas ce qu'il y a derrière la paroi. Vous pouvez encore repartir sans l'ouvrir." },
        ],
        hotspots: [
          {
            id: "approche_crane",
            name: "Sentier du crâne",
            coords: { x: 18, y: 68, width: 22, height: 16 },
            on_click: {
              type: "dialog",
              text: "Vous vous arrêtez avant le dernier virage. Les traces dans la poussière sont récentes, mais elles repartent vers le village. L'approche ne révèle pas encore qui vous attend derrière la porte.",
              sets_flags: ["approche_montagne"],
              clueId: "approche_montagne",
              journalText: "L'approche du crâne révèle des traces récentes : quelqu'un peut encore repartir de la porte.",
            },
          },
          {
            id: "cristaux_bleus",
            name: "Cristaux dans la fissure",
            coords: { x: 64, y: 30, width: 20, height: 18 },
            on_click: {
              type: "dialog",
              text: "Les cristaux bleus reprennent le motif de la fresque de la grotte. Leur ligne rejoint les fissures autour de l'entrée; vous pouvez y voir un plan, mais rien ne prouve ce qui est conservé derrière la paroi.",
              sets_flags: ["revelation_montagne"],
              clueId: "revelation_montagne",
              journalText: "La révélation du sommet relie la fresque, le pacte et la porte : le trésor est une responsabilité.",
            },
          },
          {
            id: "inscription_veilleur",
            name: "Inscription sous la mousse",
            coords: { x: 22, y: 19, width: 18, height: 12 },
            on_click: {
              type: "dialog",
              text: "Sous la mousse, une inscription presque effacée remercie ceux qui passent sans prendre. Elle ne change pas le mécanisme, mais elle change le poids de votre décision.",
              sets_flags: ["secret_montagne"],
              clueId: "secret_montagne",
              journalText: "Une inscription optionnelle rappelle que le passage récompense la retenue, pas la possession.",
            },
          },
          {
            id: "entree_secrete",
            name: "Entrée secrète dans la roche",
            coords: { x: 45, y: 40, width: 15, height: 20 },
            required_item: "medaillon",
            on_use: {
              type: "ending",
              target: "tresor_trouve",
              confirm: true,
              text: "Vous posez le médaillon contre la roche. Un son grave et profond résonne dans toute la montagne, une vibration qui remonte dans vos os. Les pierres glissent, s'écartent en silence. Un couloir s'ouvre, éclairé par les mêmes cristaux bleus que dans la grotte. Vous entrez.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire converger les motifs et les témoignages avant une décision qui reste au joueur.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "revelation",
          tension: "climax",
          objective: "Atteindre le crâne et choisir quoi faire de la vérité",
          revealLevel: "climax",
          entryContext: "Vous atteignez le sommet avec le fragment de carte et les indices recueillis sur l'île.",
          expectedEvolution: "Les traces éclairent le pacte sans établir le sort actuel d'Étienne; l'entrée reste facultative.",
          exitHint: "Examinez la fissure et choisissez d'entrer, de repartir ou de poursuivre l'enquête.",
          character: "Étienne, traces, inscriptions et voix attribuées",
        },
        choices: [
          {
            text: "Laisser le médaillon en offrande et repartir",
            action: "ending",
            target: "depart_sans_tresor",
            sets_flags: ["choix_compassion"],
            removes_items: ["medaillon"],
            journalText: "Vous laissez le médaillon auprès de la porte. La vérité n'est pas un trophée : elle restera avec ceux qui veillent encore sur l'île.",
            consequenceText: "Le mécanisme reste fermé, mais le silence de la montagne ressemble moins à un refus qu'à une réponse.",
          },
          {
            text: "Repartir sans percer le mystère",
            action: "ending",
            target: "depart_sans_tresor",
          },
          {
            text: "Redescendre au village",
            action: "goto_zone",
            target: "village",
          },
        ],
      },
    },

    // ------------------------------------------
    // ÉPAVE DE 1782, CALE BASSE
    // ------------------------------------------
    {
      id: "epave_1782",
      name: "Cale de 1782",
      description: "La cale basse de l'épave, découverte par la marée",
      coords: { x: 18, y: 72, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "Sous la coque, la marée basse a découvert une trappe. Une échelle descend vers une cale plus ancienne, où le sel a gardé des caisses, des pages de livre de bord et, plus haut, un compas mural.",
      relatedClueIds: ["page_route_1782"],
      hints: [
        "La cale basse n'est accessible qu'après une première fin.",
        "Lisez la page de route avant de monter dans le carré du capitaine.",
      ],
      scene: {
        background: "./assets/images/scenes/cale_1782_scene.webp",
        music: "ambiance_cale_1782",
        text: "Sous la coque, la marée basse a découvert une trappe. Une échelle descend dans une cale plus ancienne, où le sel a gardé des caisses, des pages de livre de bord et, plus haut, un compas mural. L'air sent le cuir froid et le fer.",
        detailText: "L'eau suinte entre les membrures et forme des flaques immobiles. Les caisses portent des marques de douane effacées; une page de livre de bord repose sur un lutrin de bois noirci, ouverte à la première ligne lisible. Plus haut, le compas du capitaine attend sous une vitre fendue.",
        revisitDescriptions: [
          { requires_flags: ["page_route_1782"], text: "La page de route est lue; le compas du carré peut être réglé sur la marée indiquée. La cale reste froide, mais elle ne cache plus son point de départ." },
        ],
        hotspots: [
          {
            id: "livre_route_1782",
            name: "Livre de bord, page de route",
            coords: { x: 22, y: 38, width: 16, height: 14 },
            on_click: {
              type: "dialog",
              text: "La première page encore lisible est datée du 14 mars 1782. Le navire transportait des cartes, des registres et des noms, et l'ordre était de ne pas porter l'île sur les cartes du roi. Une main plus récente a ajouté : « Ce que nous cachons n'est pas un trésor. C'est une dette. »",
              sets_flags: ["page_route_1782"],
              clueId: "page_route_1782",
              journalText: "La page de route de 1782 décrit une île volontairement absente des cartes et une cargaison d'archives, pas d'or.",
            },
          },
          {
            id: "caisses_sel_1782",
            name: "Caisses marquées par le sel",
            coords: { x: 62, y: 52, width: 14, height: 12 },
            on_click: {
              type: "dialog",
              text: "Les caisses sont vides. Le sel a mangé les étiquettes, mais une marque de douane répète le même triangle qu'au registre du village. La cale servait à stocker des documents, pas des marchandises.",
              journalText: "Les caisses de la cale basse portent le triangle des veilleurs. Elles ont contenu des documents, pas des marchandises.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Ouvrir le passé lointain par un document de bord, sans transformer la découverte en révélation surnaturelle.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "mystere",
          tension: "croissante",
          objective: "Retrouver la première page du livre de bord",
          revealLevel: "clue",
          entryContext: "Après une première fin, la marée basse découvre une trappe sous l'épave.",
          expectedEvolution: "La page de route établit une cargaison d'archives et une dissimulation organisée; le premier veilleur reste à identifier.",
          exitHint: "Lisez la page de route, puis montez dans le carré du capitaine.",
          character: "Yves Le Goff, par le livre de bord",
        },
        choices: [
          {
            text: "Monter dans le carré du capitaine",
            action: "goto_zone",
            target: "carre_capitaine",
            requires_flags: ["page_route_1782"],
            hint: "Lisez d'abord la page de route.",
          },
          {
            text: "Remonter sur la plage",
            action: "goto_zone",
            target: "plage",
          },
          {
            text: "Consulter la carte",
            action: "goto_map",
          },
        ],
      },
    },

    // ------------------------------------------
    // CARRÉ DU CAPITAINE
    // ------------------------------------------
    {
      id: "carre_capitaine",
      name: "Carré du Capitaine",
      description: "La cabine du maître, envahie par le sel",
      coords: { x: 18, y: 72, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "Le carré du capitaine tient encore autour d'une table fixée au sol. Un compas de laiton est vissé au mur; des pages sèches reposent sous une vitre. Par la cloison, la mer compte les secondes.",
      relatedClueIds: ["page_cargaison_1782"],
      hints: [
        "La page de cargaison nomme le premier veilleur.",
        "Le compas mural attend une heure de marée précise.",
      ],
      scene: {
        background: "./assets/images/scenes/carre_capitaine_scene.webp",
        music: "ambiance_carre_capitaine",
        items_found: ["livre_bord_1782"],
        text: "Le carré du capitaine tient encore autour d'une table fixée au sol. Un compas de laiton est vissé au mur; des pages sèches reposent sous une vitre. Par la cloison, la mer compte les secondes.",
        detailText: "Une couchette étroite occupe le fond, sous une étagère vide. Le compas mural garde son aiguille inclinée vers l'ouest; un cadran de cuivre porte des heures de marée plutôt que des points cardinaux. La page de cargaison est protégée par une vitre fendue, comme si quelqu'un avait voulu la relire souvent.",
        revisitDescriptions: [
          { requires_flags: ["compas_marees_resolu"], text: "Le compas est réglé. L'aiguille pointe vers la cloison du fond, là où la chambre des cartes attend derrière une porte basse." },
        ],
        hotspots: [
          {
            id: "page_cargaison_1782",
            name: "Page de cargaison",
            coords: { x: 18, y: 35, width: 16, height: 12 },
            on_click: {
              type: "dialog",
              text: "Le 15 mars 1782, le livre de bord liste des coffres de cartes, des registres de noms et un dépôt confié à Yves Le Goff, premier veilleur. Une ligne plus bas précise que la cargaison ne doit jamais être vendue, seulement recopiée et confiée.",
              sets_flags: ["page_cargaison_1782"],
              clueId: "page_cargaison_1782",
              journalText: "La page de cargaison nomme Yves Le Goff premier veilleur et confie les archives à sa garde, sans établir de lien avec les Moreau.",
            },
          },
          {
            id: "compas_mural",
            name: "Compas mural",
            coords: { x: 48, y: 30, width: 16, height: 14 },
            on_click: {
              type: "dialog",
              text: "Le compas ne marque pas le nord : son cadran est gradué en heures de marée. L'aiguille reste bloquée sur un cran, comme si le mécanisme attendait une date. Le livre de bord donne cette date; la page de cargaison donne le nom du gardien.",
              journalText: "Le compas mural est gradué en heures de marée. Il attend la date du livre de bord, pas une simple rotation.",
            },
          },
          {
            id: "cadre_capitaine",
            name: "Cadre du capitaine",
            coords: { x: 68, y: 58, width: 14, height: 12 },
            on_click: {
              type: "dialog",
              text: "Le cadre est vide. Une poussière plus claire dessine un rectangle et une phrase grattée au couteau : « Le nom reste, la route change. » Rien n'indique qui a gratté le portrait.",
              journalText: "Un cadre vide dans le carré du capitaine porte une phrase grattée : « Le nom reste, la route change. »",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire de la cargaison et du compas deux preuves complémentaires, sans résoudre la parenté.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "decouverte",
          tension: "moderee",
          objective: "Identifier le premier veilleur et régler le compas",
          revealLevel: "clue",
          entryContext: "La page de route vous a conduit dans la cabine du capitaine.",
          expectedEvolution: "Le premier veilleur est nommé; son lien avec Étienne reste une hypothèse.",
          exitHint: "Lisez la page de cargaison, puis réglez le compas sur la marée de 1782.",
          character: "Yves Le Goff, premier veilleur",
        },
        choices: [
          {
            text: "Régler le compas sur la marée de 1782",
            action: "goto_zone",
            target: "chambre_cartes",
            requires_flags: ["page_route_1782", "page_cargaison_1782"],
            hint: "Il vous faut la date de la page de route et le nom de la page de cargaison.",
            sets_flags: ["compas_marees_resolu"],
            consequenceText: "L'aiguille se débloque et pointe vers une porte basse. Derrière, un escalier descend vers la chambre des cartes.",
            journalText: "En croisant la date de 1782 et le nom du premier veilleur, le compas mural ouvre la chambre des cartes.",
          },
          {
            text: "Redescendre dans la cale",
            action: "goto_zone",
            target: "epave_1782",
          },
          {
            text: "Remonter sur la plage",
            action: "goto_zone",
            target: "plage",
          },
        ],
      },
    },

    // ------------------------------------------
    // CHAMBRE DES CARTES
    // ------------------------------------------
    {
      id: "chambre_cartes",
      name: "Chambre des Cartes",
      description: "La pièce où les routes de l'île étaient corrigées",
      coords: { x: 18, y: 72, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "La chambre des cartes est plus basse que la cale. Des rouleaux pendent à des cordes et une carte de l'île porte deux écritures différentes. Une trappe de service descend vers la chapelle basse.",
      relatedClueIds: ["page_marge_1782"],
      hints: [
        "La note en marge explique la formule familiale.",
        "Le passage vers la chapelle basse s'ouvre après la lecture de la marge.",
      ],
      scene: {
        background: "./assets/images/scenes/chambre_cartes_scene.webp",
        music: "ambiance_chambre_cartes",
        text: "La chambre des cartes est plus basse que la cale. Des rouleaux pendent à des cordes et une carte de l'île porte deux écritures différentes. Une trappe de service descend vers la chapelle basse.",
        detailText: "Les cartes sont suspendues comme du linge, loin du sol humide. Certaines portent le tracé d'origine, d'autres des corrections à l'encre rouge. La page de marge du livre de bord est posée sur une table, sous une pierre plate; l'écriture n'est pas celle du capitaine.",
        revisitDescriptions: [
          { requires_flags: ["page_marge_1782"], text: "La note en marge est lue. La trappe de service rejoint la chapelle basse, mais la dernière porte demande encore un serment." },
        ],
        hotspots: [
          {
            id: "page_marge_1782",
            name: "Note en marge",
            coords: { x: 25, y: 40, width: 16, height: 14 },
            on_click: {
              type: "dialog",
              text: "La note n'est pas de la même main que le livre. Elle raconte qu'un étranger a livré une partie des archives et que la formule « Ne faites confiance qu'au sang » est devenue une règle de famille. Elle ajoute : « Le sang n'est pas une pureté. C'est le nom de ceux qui acceptent de porter ce qui reste. »",
              sets_flags: ["page_marge_1782"],
              clueId: "page_marge_1782",
              journalText: "La note en marge explique la formule familiale : elle vient d'une trahison et désigne la transmission, pas une pureté du sang.",
            },
          },
          {
            id: "carte_deux_mains",
            name: "Carte aux deux écritures",
            coords: { x: 62, y: 38, width: 18, height: 14 },
            on_click: {
              type: "dialog",
              text: "Deux mains ont corrigé la même carte. La première a barré une route côtière; la seconde a ajouté un passage vers la chapelle. Aucune des deux ne signe, et leurs corrections ne se contredisent pas toujours.",
              journalText: "Une carte de l'île porte deux corrections successives, dont un passage vers la chapelle basse.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Expliquer la formule familiale sans transformer le passé en dogme, et préparer la chapelle basse.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "revelation",
          tension: "forte",
          objective: "Lire la note en marge et trouver le passage vers la chapelle",
          revealLevel: "revelation",
          entryContext: "Le compas réglé vous a ouvert la chambre des cartes.",
          expectedEvolution: "La formule est expliquée comme une règle de transmission; la parenté d'Yves Le Goff reste incertaine.",
          exitHint: "Lisez la note en marge, puis suivez le passage vers la chapelle basse.",
          character: "La main anonyme de la marge, Yves Le Goff",
        },
        choices: [
          {
            text: "Suivre le passage vers la chapelle basse",
            action: "goto_zone",
            target: "chapelle_basse",
            requires_flags: ["page_marge_1782", "compas_marees_resolu"],
            hint: "La note en marge indique le passage.",
          },
          {
            text: "Redescendre dans le carré",
            action: "goto_zone",
            target: "carre_capitaine",
          },
          {
            text: "Remonter sur la plage",
            action: "goto_zone",
            target: "plage",
          },
        ],
      },
    },

    // ------------------------------------------
    // CHAPELLE BASSE
    // ------------------------------------------
    {
      id: "chapelle_basse",
      name: "Chapelle Basse",
      description: "La chapelle sous la chapelle, ouverte par l'horloge des marées",
      coords: { x: 29, y: 62, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "L'eau recouvre le sol de la chapelle basse. Une horloge de laiton est encastrée dans la pierre, entre deux plaques gravées. Derrière une dernière dalle, une salle attend ceux qui savent ce qu'ils transmettent.",
      relatedClueIds: ["horloge_marees", "deux_serments"],
      hints: [
        "L'horloge reprend les heures de marée du livre de bord.",
        "Les deux plaques rappellent que protéger et transmettre ont coexisté.",
        "La dernière porte exige le serment de la chapelle des Mémoires.",
      ],
      scene: {
        background: "./assets/images/scenes/chapelle_basse_scene.webp",
        music: "ambiance_chapelle_basse",
        text: "L'eau recouvre le sol de la chapelle basse. Une horloge de laiton est encastrée dans la pierre, entre deux plaques gravées. Derrière une dernière dalle, une salle attend ceux qui savent ce qu'ils transmettent.",
        detailText: "Les murs suintent et l'horloge avance d'un cran à chaque vague. Les deux plaques ne portent pas la même écriture : l'une demande de protéger le pacte, l'autre de transmettre les noms. La dernière dalle n'a ni poignée ni serrure, seulement un creux à la taille d'une main.",
        revisitDescriptions: [
          { requires_flags: ["horloge_marees_reglee"], text: "L'horloge est réglée. La dernière dalle s'est déplacée de quelques millimètres; le passage ne demande plus qu'un choix assumé." },
        ],
        hotspots: [
          {
            id: "horloge_marees",
            name: "Horloge des marées",
            coords: { x: 38, y: 35, width: 24, height: 20 },
            on_click: {
              type: "dialog",
              text: "Le cadran est gradué en heures de marée, comme le compas du capitaine. Un cran porte la date de 1782 et une encoche plus petite attend une main. Le mécanisme est usé, mais il n'a rien de magique : il reproduit une marée, pas un destin.",
              sets_flags: ["horloge_marees_lue"],
              clueId: "horloge_marees",
              journalText: "L'horloge de la chapelle basse reproduit une marée précise. Elle attend la date du livre de bord, pas une formule.",
            },
          },
          {
            id: "deux_serments",
            name: "Les deux plaques",
            coords: { x: 74, y: 36, width: 14, height: 18 },
            on_click: {
              type: "dialog",
              text: "Une plaque demande de protéger le pacte. L'autre, gravée la même année 1782 par une autre main, demande de transmettre les noms. Aucune ne dit que l'autre a tort. Entre les deux, la cire d'un vieux cierge a coulé jusqu'au sol.",
              sets_flags: ["deux_serments"],
              clueId: "deux_serments",
              journalText: "Deux serments ont coexisté : protéger le pacte et transmettre les noms. La chapelle ne tranche pas entre eux.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire converger l'horloge, les deux serments et le choix de transmission sans imposer une morale.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "revelation",
          tension: "climax",
          objective: "Régler l'horloge et choisir ce qui sera transmis",
          revealLevel: "climax",
          entryContext: "Le passage de la chambre des cartes rejoint la chapelle basse.",
          expectedEvolution: "Les deux serments sont reconnus; la dernière porte peut s'ouvrir sur une quatrième fin.",
          exitHint: "Lisez l'horloge et les deux plaques, puis réglez l'horloge avant d'ouvrir la dernière dalle.",
          character: "Yves Le Goff, les deux mains anonymes, la Passeuse",
        },
        choices: [
          {
            text: "Régler l'horloge sur la marée de 1782",
            action: "goto_zone",
            target: "chapelle_basse",
            requires_flags: ["horloge_marees_lue", "page_route_1782"],
            hint: "Il vous faut l'heure du livre de bord et le cadran de l'horloge.",
            once: true,
            sets_flags: ["horloge_marees_reglee"],
            consequenceText: "L'horloge avance d'un cran. La dernière dalle tremble dans son cadre de pierre.",
            journalText: "L'horloge est réglée sur la marée de 1782. La dernière dalle de la chapelle basse peut s'ouvrir.",
          },
          {
            text: "Ouvrir la dernière porte et reprendre le flambeau",
            action: "ending",
            target: "la_passeuse",
            requires_item: "livre_bord_1782",
            requires_flags: ["horloge_marees_reglee", "deux_serments", "serment_chapelle"],
            hint: "L'horloge doit être réglée et le serment de la chapelle lu.",
          },
          {
            text: "Remonter vers la chambre des cartes",
            action: "goto_zone",
            target: "chambre_cartes",
          },
          {
            text: "Revenir à la carte",
            action: "goto_map",
          },
        ],
      },
    },

    // ------------------------------------------
    // MAISON D'ÉMILE, LE SEUIL
    // ------------------------------------------
    {
      id: "maison_emile_seuil",
      name: "Le Seuil de la Maison",
      description: "La maison de famille, derrière la taverne, à la tombée du jour",
      coords: { x: 68, y: 55, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "Derrière la taverne, une maison basse garde une fenêtre allumée. Une enveloppe repose sur le seuil; personne ne vient ouvrir.",
      relatedClueIds: ["lettre_marie_emile"],
      hints: [
        "La maison ne se rejoint qu'après une première traversée.",
        "L'enveloppe sur le seuil porte une date et une écriture de femme.",
        "Sans l'acte de naissance d'Émile, vous ne savez pas à qui vous adresser.",
      ],
      scene: {
        background: "./assets/images/scenes/maison_emile_seuil_scene.webp",
        music: "ambiance_maison",
        text: "La maison de famille se tient derrière la taverne, plus basse que les autres, avec un toit de tuiles moussues et une fenêtre éclairée. Une enveloppe jaunie repose sur le seuil; personne ne vient ouvrir.",
        detailText: "Le jardin est entretenu à la main: un carré de persil, deux pieds de tomates et un banc de bois sous l'auvent. La fenêtre éclaire une table, une lampe et une tasse; le reste de la pièce demeure hors de vue. L'enveloppe sur le seuil n'a pas de timbre et porte seulement un prénom.",
        revisitDescriptions: [
          { requires_flags: ["lettre_marie_emile"], text: "L'enveloppe est lue. La date de 1963 et la signature de Marie répondent à une autre lettre, plus récente, sans établir ce qui s'est passé entre les deux." },
          { requires_flags: ["acte_naissance_emile"], text: "L'acte de naissance vous a appris qu'Émile est le fils de Marie. La maison porte son prénom sur la boîte aux lettres; la porte peut encore rester fermée si vous le décidez." },
        ],
        hotspots: [
          {
            id: "lettre_sous_porte",
            name: "Enveloppe sur le seuil",
            coords: { x: 32, y: 66, width: 40, height: 24 },
            on_click: {
              type: "dialog",
              text: "L'enveloppe porte le prénom d'Émile et une date: 3 mars 1963. La lettre est signée Marie. Elle parle d'une boîte de cartes confiée à la maison et d'une promesse qu'elle ne peut pas tenir. Aucun nom de père n'y figure.",
              sets_flags: ["lettre_marie_emile"],
              clueId: "lettre_marie_emile",
              journalText: "Une lettre de Marie à Émile, datée du 3 mars 1963, confie une boîte de cartes à la maison et ne nomme pas le père. Sa promesse ne dit pas si elle est partie ou si elle est morte.",
            },
          },
          {
            id: "fenetre_cuisine",
            name: "Fenêtre de la cuisine",
            coords: { x: 22, y: 30, width: 24, height: 20 },
            on_click: {
              type: "dialog",
              text: "Derrière la vitre, une lampe de laiton éclaire une table, une tasse et une chaise tirée. Le rideau empêche de voir qui est assis; la maison ne se donne pas au premier regard.",
              journalText: "Une lampe brûle dans la cuisine. Le rideau cache la personne attablée; la maison est habitée.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire du seuil un choix entre rencontrer Émile et lire seulement ce que la maison laisse passer.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "mystere",
          tension: "moderee",
          objective: "Savoir qui habite encore la maison",
          revealLevel: "clue",
          entryContext: "Après une première fin, une lumière brûle dans la maison de famille.",
          expectedEvolution: "Le joueur peut lire la lettre de Marie sans rencontrer Émile; la rencontre reste conditionnée par l'acte de naissance.",
          exitHint: "Lisez l'enveloppe, puis décidez de frapper ou de repartir.",
          character: "Marie par la lettre; Émile présent sans être nommé",
        },
        choices: [
          {
            text: "Frapper et entrer",
            action: "goto_zone",
            target: "maison_emile",
            requires_flags: ["acte_naissance_emile"],
            hint: "Sans l'acte de naissance d'Émile, vous ne savez pas à qui vous adresser.",
            consequenceText: "Vous frappez. La chaise racle le sol, puis la porte s'ouvre.",
            journalText: "J'ai frappé à la maison d'Émile après avoir trouvé son acte de naissance.",
          },
          {
            text: "Repartir sans le voir",
            action: "goto_zone",
            target: "village",
            sets_flags: ["emile_sans_voir"],
            consequenceText: "La lumière de la cuisine reste allumée derrière vous.",
            journalText: "Ce que je choisis de raconter : je suis reparti sans frapper et j'ai laissé l'enveloppe sur le seuil.",
          },
          {
            text: "Revenir au village",
            action: "goto_zone",
            target: "village",
          },
          {
            text: "Consulter la carte",
            action: "goto_map",
          },
        ],
      },
    },

    // ------------------------------------------
    // MAISON D'ÉMILE, LA CUISINE
    // ------------------------------------------
    {
      id: "maison_emile",
      name: "La Maison d'Émile",
      description: "La cuisine de la maison de famille, après la première traversée",
      coords: { x: 68, y: 55, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "La cuisine sent le bois brûlé et le café. Émile a posé deux tasses sur la table sans demander qui vous êtes. Une boîte de cartes attend contre le mur.",
      relatedClueIds: ["emile_rencontre", "lettre_emile_marie"],
      hints: [
        "La maison ne s'ouvre qu'après une première fin et avec l'acte de naissance.",
        "La lettre d'Émile à Marie repose près de la boîte de cartes.",
        "Vous pouvez montrer les registres, raconter une version apaisée, ou repartir sans rien dire.",
      ],
      scene: {
        background: "./assets/images/scenes/maison_emile_scene.webp",
        music: "ambiance_maison",
        text: "Émile ouvre sans attendre. Il a les cheveux gris et les mains d'un homme qui a beaucoup plié de papier. « Entre. La bouilloire est encore chaude. » Il ne vous donne aucun titre de famille.{prenom_clause}",
        detailText: "La cuisine est petite et tenue. Un couteau, deux tasses dépareillées, une boîte de cartes contre le mur. Sur la table, une lettre est posée à plat, datée de 1987. Émile ne la range pas quand vous la regardez; il attend.",
        revisitDescriptions: [
          { requires_flags: ["emile_registres"], text: "Les registres restent ouverts entre vous. Émile relit un nom sans commenter, puis il dit: « Marie m'a appris à ne pas confondre un document avec une réponse. » Il ne nomme pas son père." },
          { requires_flags: ["emile_version_apaisee"], text: "Émile écoute la version apaisée sans interrompre. Quand vous avez fini, il repose sa tasse: « Marie racontait presque la même chose. Presque. » Le doute reste, et il ne demande pas à le refermer." },
          { requires_flags: ["emile_rencontre"], text: "La boîte de cartes est toujours contre le mur. Émile ne vous demande pas de choisir entre protéger et transmettre; il vous demande seulement ce que vous ferez de ce que vous savez." },
        ],
        hotspots: [
          {
            id: "emile_table",
            name: "Émile à la table",
            coords: { x: 24, y: 4, width: 34, height: 42 },
            on_click: {
              type: "dialog",
              text: "Émile parle de Marie sans la défendre ni l'accuser. Il dit qu'elle revenait parfois au village et qu'elle ne restait jamais longtemps. Il ne nomme pas son père; quand vous posez la question, il répond: « Ce n'est pas à moi de te donner un nom que je n'ai pas. »",
              sets_flags: ["emile_rencontre"],
              clueId: "emile_rencontre",
              journalText: "Émile vit dans la maison de famille. Il parle de Marie avec prudence et refuse de nommer son père; il ne confirme pas son lien exact avec le narrateur.",
            },
          },
          {
            id: "lettre_emile_marie",
            name: "Lettre d'Émile à Marie",
            coords: { x: 25, y: 90, width: 24, height: 14 },
            on_click: {
              type: "dialog",
              text: "La lettre porte la date du 3 mars 1987, le jour des vingt-cinq ans d'Émile. Il écrit à Marie qu'il a attendu à la maison et qu'il a trouvé la boîte de cartes. Il ne dit pas si elle est venue. Il ne nomme pas son père, et la lettre n'a jamais été envoyée.",
              sets_flags: ["lettre_emile_marie"],
              clueId: "lettre_emile_marie",
              journalText: "Une lettre d'Émile à Marie, datée du 3 mars 1987, répond à celle de 1963. Elle ne prouve ni la présence ni la mort de Marie, et ne nomme pas le père d'Émile.",
            },
          },
          {
            id: "boite_cartes",
            name: "Boîte de cartes",
            coords: { x: 64, y: 54, width: 26, height: 30 },
            on_click: {
              type: "dialog",
              text: "La boîte contient des cartes de l'île corrigées par deux mains. Émile dit qu'elles viennent de la maison et qu'elles n'ont jamais été vendues. Il ne sait pas qui a ajouté les corrections les plus récentes.",
              journalText: "La boîte de cartes de la maison contient deux écritures. Émile ne sait pas qui a ajouté les corrections les plus récentes.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Donner un visage au présent sans trancher la paternité d'Étienne.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "repos",
          tension: "moderee",
          objective: "Décider ce que vous racontez à Émile",
          revealLevel: "revelation",
          entryContext: "Après une première fin et avec l'acte de naissance, la maison d'Émile ouvre sa cuisine.",
          expectedEvolution: "Émile écoute; les registres et les lettres restent des sources, pas des verdicts.",
          exitHint: "Lisez la lettre et parlez à Émile avant de choisir ce que vous racontez.",
          character: "Émile, Marie par les lettres",
        },
        choices: [
          {
            id: "emile_montrer_registres",
            text: "Poser les registres sur la table",
            action: "goto_zone",
            target: "village",
            once: true,
            sets_flags: ["emile_registres"],
            consequenceText: "Émile pose la main sur les pages sans les tourner tout de suite. La cuisine reste silencieuse.",
            journalText: "Ce que je choisis de raconter : j'ai posé les registres et les preuves sur la table d'Émile, sans lui cacher les incertitudes.",
          },
          {
            id: "emile_version_apaisee",
            text: "Raconter une version apaisée",
            action: "goto_zone",
            target: "village",
            once: true,
            sets_flags: ["emile_version_apaisee"],
            consequenceText: "Émile vous écoute jusqu'au bout. Il ne vous contredit pas, mais il ne vous croit pas tout à fait non plus.",
            journalText: "Ce que je choisis de raconter : j'ai raconté à Émile une version apaisée, en laissant les questions les plus dures de côté.",
          },
          {
            text: "Monter à l'atelier de cartographie",
            action: "goto_zone",
            target: "atelier_emile",
            requires_flags: ["lettre_emile_marie"],
            hint: "Lisez d'abord la lettre d'Émile à Marie, posée sur la table.",
            consequenceText: "L'escalier mène à une pièce pleine de cartes et d'instruments.",
          },
          {
            text: "Revenir au village",
            action: "goto_zone",
            target: "village",
          },
          {
            text: "Consulter la carte",
            action: "goto_map",
          },
        ],
      },
    },

    // ------------------------------------------
    // REGISTRE DES ABSENTS, LE GREFFE MARITIME
    // ------------------------------------------
    {
      id: "greffe_maritime",
      name: "Le Greffe Maritime",
      description: "Le bureau des registres du port, après la première traversée",
      coords: { x: 0, y: 0, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "Le greffe du port sent la cire et le papier humide. Jeanne Vasseur y classe les bordereaux de 1986. Une ligne barrée à l'encre rouge attend dans le registre des radiations.",
      relatedClueIds: ["registre_radiation", "note_service_1986", "cachet_capitainerie"],
      hints: [
        "Le greffe ne s'ouvre qu'après une première traversée et la lecture du registre des veilleurs.",
        "Lisez la radiation, la note de service et le cachet avant de monter à la capitainerie.",
        "Le registre des absences se trouve sur le quai, pas dans la maison de la capitainerie.",
      ],
      scene: {
        background: "./assets/images/scenes/greffe_maritime_scene.webp",
        music: "ambiance_greffe",
        text: "Le greffe sent la cire et le papier humide. Derrière le comptoir, Jeanne Vasseur classe des bordereaux. Sur la table, un registre ouvert porte une ligne barrée à l'encre rouge.",
        detailText: "La pluie glisse sur les vitres du port. Des liasses de bordereaux s'empilent sous une lampe de laiton; une boîte de cachets en bois attend près de l'encre. Jeanne Vasseur travaille sans se retourner, comme si la porte s'ouvrait souvent à cette heure.",
        revisitDescriptions: [
          { requires_flags: ["registre_radiation_lu"], text: "La ligne barrée est toujours là. Jeanne Vasseur ne la recopie pas; elle dit que le registre garde la trace du geste, pas la raison de la personne qui l'a demandé." },
          { requires_flags: ["radiation_publique"], text: "Une copie de la radiation est sortie du greffe. Jeanne Vasseur a cessé de ranger les bordereaux de 1986; elle attend de voir ce que le port en fera." },
        ],
        hotspots: [
          {
            id: "greffe_jeanne",
            name: "Jeanne Vasseur, greffière",
            coords: { x: 10, y: 30, width: 30, height: 38 },
            on_click: {
              type: "dialog",
              text: "Jeanne Vasseur a signé la radiation le 12 novembre 1986, sur un ordre téléphonique de la capitainerie. Elle dit qu'on lui avait demandé de nettoyer le registre avant une inspection et qu'elle ignorait où se trouvait Étienne. Elle conserve une copie de la note de service, mais pas l'ordre oral.",
              sets_flags: ["jeanne_rencontre"],
              journalText: "Jeanne Vasseur, greffière du port, reconnaît avoir signé la radiation de 1986 sur ordre téléphonique. Elle ne sait pas ce qu'Étienne est devenu et n'a pas conservé l'ordre oral.",
            },
          },
          {
            id: "greffe_registre_radiation",
            name: "Registre des radiations",
            coords: { x: 42, y: 58, width: 25, height: 20 },
            on_click: {
              type: "dialog",
              text: "La page du 12 novembre 1986 porte le nom d'Étienne Moreau, barré d'un trait rouge. La mention dit « absence de domicile connu ». La signature, « J. Vasseur, pour la capitainerie », engage le port, pas un tribunal.",
              sets_flags: ["registre_radiation_lu"],
              clueId: "registre_radiation",
              journalText: "Le registre du port porte la radiation d'Étienne Moreau au 12 novembre 1986, pour absence de domicile connu, signée J. Vasseur pour la capitainerie. L'acte est administratif; il ne dit pas ce qu'Étienne est devenu.",
            },
          },
          {
            id: "greffe_note_service",
            name: "Note de service de 1986",
            coords: { x: 68, y: 12, width: 22, height: 22 },
            on_click: {
              type: "dialog",
              text: "Une note du 10 novembre 1986 demande de retirer les noms sans adresse vérifiée avant l'inspection du port. Elle porte un cachet, pas de signature. L'ordre vient de la capitainerie; le nom de la personne qui l'a dicté n'est pas écrit.",
              sets_flags: ["note_service_lue"],
              clueId: "note_service_1986",
              journalText: "Une note de service du 10 novembre 1986 ordonne de retirer les noms sans adresse vérifiée avant une inspection. Elle est authentifiée par un cachet, sans nom d'auteur.",
            },
          },
          {
            id: "greffe_cachet",
            name: "Cachet de la capitainerie",
            coords: { x: 70, y: 70, width: 20, height: 16 },
            on_click: {
              type: "dialog",
              text: "Le cachet triangulaire de la capitainerie authentifie la note. Le même motif apparaît sur une page de cargaison de 1782 et sur le registre du village. Le cachet prouve une continuité administrative, pas l'identité des mains qui l'ont utilisé.",
              sets_flags: ["cachet_capitainerie_lu"],
              clueId: "cachet_capitainerie",
              journalText: "Le cachet triangulaire de la capitainerie authentifie la note de 1986. Le même motif figure sur des documents de 1782 et au village; il prouve une continuité administrative, pas une identité.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire toucher du doigt la décision administrative avant de la juger.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "mystere",
          tension: "moderee",
          objective: "Retrouver l'acte qui a retiré le nom d'Étienne",
          revealLevel: "clue",
          entryContext: "Après une première traversée, une porte du fond des archives mène au greffe du port.",
          expectedEvolution: "Le joueur découvre que la radiation est datée et signée, mais que la raison réelle de la disparition reste hors du registre.",
          exitHint: "Lisez la radiation, la note et le cachet, puis descendez aux douanes ou sortez sur le quai.",
          character: "Jeanne Vasseur, greffière du port",
        },
        choices: [
          {
            text: "Passer à la salle des douanes",
            action: "goto_zone",
            target: "salle_douanes",
            consequenceText: "Une porte intérieure mène aux caisses et aux bordereaux de douane.",
          },
          {
            text: "Sortir sur le quai des lettres",
            action: "goto_zone",
            target: "quai_lettres",
            consequenceText: "L'air du port remplace l'odeur de cire.",
          },
          {
            text: "Monter à la maison de la capitainerie",
            action: "goto_zone",
            target: "maison_capitainerie",
            requires_flags: ["registre_radiation_lu", "registre_absences_lu"],
            hint: "Lisez la radiation au greffe et le registre des absences sur le quai avant de monter.",
          },
          {
            text: "Revenir aux archives maritimes",
            action: "goto_zone",
            target: "archives_maritimes",
          },
          { text: "Consulter la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // REGISTRE DES ABSENTS, LA SALLE DES DOUANES
    // ------------------------------------------
    {
      id: "salle_douanes",
      name: "La Salle des Douanes",
      description: "Les caisses et les bordereaux du port, après la radiation",
      coords: { x: 0, y: 0, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "La salle des douanes garde les bordereaux de sortie du port. Une caisse de cartes et de registres au nom des Moreau a quitté l'île le 13 novembre 1986. Le nom du passager est raturé.",
      relatedClueIds: ["bordereau_douane", "liste_navires"],
      hints: [
        "Le bordereau de douane décrit ce qui a quitté l'île, pas qui l'a accompagné.",
        "La liste des navires porte une rature sur le prénom du passager.",
      ],
      scene: {
        background: "./assets/images/scenes/archive_maritime_scene.webp",
        music: "ambiance_archives",
        text: "La salle des douanes empile des caisses et des registres. Une fenêtre donne sur le quai; la marée basse découvre des pieux noirs. Un bordereau dépasse d'une liasse, encore marqué du cachet du port.",
        detailText: "Les étagères portent des bordereaux classés par année. Une caisse de cartes et de registres au nom des Moreau a été pesée ici avant de partir. Le quai, derrière la vitre, garde les mêmes pieux que la photographie de 1986.",
        revisitDescriptions: [
          { requires_flags: ["bordereau_douane_lu"], text: "La caisse des Moreau n'est plus sur le quai. Le bordereau reste classé à l'année 1986, avec la mention de l'entrepôt de Saint-Martin et aucun nom de passager." },
          { requires_flags: ["liste_navires_lue"], text: "La liste des navires est revenue sur le dessus de la pile. La rature du prénom est toujours aussi nette; elle ne dit pas si le passager était Étienne." },
        ],
        hotspots: [
          {
            id: "douane_bordereau",
            name: "Bordereau de douane",
            coords: { x: 34, y: 56, width: 28, height: 22 },
            on_click: {
              type: "dialog",
              text: "Le bordereau du 13 novembre 1986 décrit une caisse de cartes et de registres au nom de la famille Moreau. La destination porte « entrepôt de Saint-Martin ». Rien n'indique qui a accompagné la caisse.",
              sets_flags: ["bordereau_douane_lu"],
              clueId: "bordereau_douane",
              journalText: "Un bordereau de douane du 13 novembre 1986 liste une caisse de cartes et de registres au nom des Moreau, vers l'entrepôt de Saint-Martin. Les papiers ont quitté l'île, pas forcément une personne.",
            },
          },
          {
            id: "douane_liste_navires",
            name: "Liste des navires",
            coords: { x: 66, y: 28, width: 24, height: 30 },
            on_click: {
              type: "dialog",
              text: "La liste mentionne La Mouette, partie le 13 novembre 1986 avec un passager inscrit « E. Moreau ». Le prénom est raturé; la rature empêche de savoir s'il s'agit d'Étienne ou d'un autre Moreau.",
              sets_flags: ["liste_navires_lue"],
              clueId: "liste_navires",
              journalText: "La liste des navires mentionne La Mouette, partie le 13 novembre 1986 avec un passager « E. Moreau ». Le prénom est raturé; l'identité du passager n'est pas établie.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Séparer le déplacement des archives de la disparition d'une personne.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "decouverte",
          tension: "moderee",
          objective: "Savoir ce que le port a fait sortir de l'île",
          revealLevel: "clue",
          entryContext: "Le greffe ouvre sur la salle des douanes, où les bordereaux de 1986 sont encore classés.",
          expectedEvolution: "Le joueur découvre que des cartes et des registres ont quitté l'île, sans preuve que la personne ait pris le même navire.",
          exitHint: "Lisez le bordereau et la liste des navires, puis retournez au greffe ou gagnez le quai.",
          character: "Les registres de la douane",
        },
        choices: [
          { text: "Revenir au greffe", action: "goto_zone", target: "greffe_maritime" },
          { text: "Sortir sur le quai des lettres", action: "goto_zone", target: "quai_lettres" },
          { text: "Consulter la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // REGISTRE DES ABSENTS, LE QUAI DES LETTRES
    // ------------------------------------------
    {
      id: "quai_lettres",
      name: "Le Quai des Lettres",
      description: "Le quai des lettres recommandées et des départs de 1986",
      coords: { x: 0, y: 0, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "Le quai des lettres garde les plis revenus et les registres d'absences du port. Une lettre adressée à Étienne est revenue avec la mention « destinataire inconnu ». Une photographie de 1986 montre une silhouette de dos.",
      relatedClueIds: ["lettre_rappel", "photo_quai_1986", "registre_absences"],
      hints: [
        "La lettre de rappel est datée après la radiation.",
        "Le registre des absences prouve qu'une radiation pouvait être suivie d'un retour.",
      ],
      scene: {
        background: "./assets/images/scenes/quai_lettres_scene.webp",
        music: "ambiance_quai",
        text: "Le quai est désert. Une grue dort au-dessus des caisses; un bateau tire sur ses amarres. Dans le bureau du port, une lettre revenue et un registre d'absences attendent côte à côte.",
        detailText: "L'eau frappe les pierres sous le quai. Les caisses de courrier portent encore des étiquettes de 1986; une lampe reste allumée dans le bureau des lettres. Le registre des absences est ouvert à la page des noms retirés.",
        revisitDescriptions: [
          { requires_flags: ["registre_absences_lu"], text: "Le registre est resté ouvert sur les trois noms de 1986. La mention « revenu en 1988 » empêche de lire la radiation comme une disparition définitive." },
          { requires_flags: ["photo_quai_lue"], text: "La photographie est retournée contre la lampe. La silhouette de dos ne prend pas de nom; la mention « ne pas publier » reste la seule annotation." },
        ],
        hotspots: [
          {
            id: "quai_lettre_rappel",
            name: "Lettre de rappel",
            coords: { x: 22, y: 52, width: 26, height: 20 },
            on_click: {
              type: "dialog",
              text: "Une lettre du port adressée à Étienne, datée du 20 novembre 1986, est revenue avec la mention « destinataire inconnu ». Elle lui demandait de régulariser sa situation. Le port lui a donc écrit après l'avoir radié.",
              sets_flags: ["lettre_rappel_lue"],
              clueId: "lettre_rappel",
              journalText: "Une lettre du port à Étienne, datée du 20 novembre 1986, est revenue « destinataire inconnu ». Elle demandait une régularisation après la radiation; elle prouve une tentative de contact, pas une réponse.",
            },
          },
          {
            id: "quai_photo_1986",
            name: "Photographie du quai",
            coords: { x: 56, y: 26, width: 24, height: 28 },
            on_click: {
              type: "dialog",
              text: "La photographie, datée du 13 novembre 1986, montre une silhouette de dos près d'une charrette et d'une malle. Le visage est hors champ. Au dos, une main a écrit « ne pas publier ».",
              sets_flags: ["photo_quai_lue"],
              clueId: "photo_quai_1986",
              journalText: "Une photographie du 13 novembre 1986 montre une silhouette de dos près d'une charrette et d'une malle. Le visage manque et la mention « ne pas publier » n'identifie personne.",
            },
          },
          {
            id: "quai_registre_absences",
            name: "Registre des absences",
            coords: { x: 68, y: 66, width: 22, height: 20 },
            on_click: {
              type: "dialog",
              text: "Le registre liste trois noms retirés en 1986. En face d'un autre nom, une main postérieure a ajouté « revenu en 1988 ». Une radiation pouvait donc être suivie d'un retour; le port ne distinguait pas toujours l'absence de la disparition.",
              sets_flags: ["registre_absences_lu"],
              clueId: "registre_absences",
              journalText: "Le registre des absences liste trois noms retirés en 1986. L'un d'eux porte la mention « revenu en 1988 »; une radiation administrative n'équivaut donc pas à une mort.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Donner au joueur la preuve que l'acte administratif ne tranche pas la vie d'une personne.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "tension",
          tension: "croissante",
          objective: "Comparer la radiation avec les traces du quai",
          revealLevel: "revelation",
          entryContext: "Le quai des lettres conserve les plis revenus et les registres d'absences du port.",
          expectedEvolution: "Le joueur comprend qu'une radiation pouvait être réversible et que le port a continué d'écrire à Étienne après l'avoir retiré.",
          exitHint: "Lisez la lettre, la photographie et le registre des absences avant de monter à la capitainerie.",
          character: "Les archives du quai, Jeanne Vasseur par ses dossiers",
        },
        choices: [
          { text: "Revenir au greffe", action: "goto_zone", target: "greffe_maritime" },
          { text: "Passer par la salle des douanes", action: "goto_zone", target: "salle_douanes" },
          {
            text: "Monter à la maison de la capitainerie",
            action: "goto_zone",
            target: "maison_capitainerie",
            requires_flags: ["registre_radiation_lu", "registre_absences_lu"],
            hint: "Lisez la radiation au greffe et le registre des absences sur le quai avant de monter.",
          },
          { text: "Consulter la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // REGISTRE DES ABSENTS, LA CAPITAINERIE
    // ------------------------------------------
    {
      id: "maison_capitainerie",
      name: "La Maison de la Capitainerie",
      description: "Le bureau du capitaine du port, où la radiation peut changer de mains",
      coords: { x: 0, y: 0, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "La maison de la capitainerie domine le port. Le bureau garde une table, une carte et un téléphone muet. La radiation de 1986 peut être publiée, laissée aux archives ou remise à Émile.",
      relatedClueIds: ["registre_radiation", "registre_absences"],
      hints: [
        "La capitainerie ne s'ouvre qu'après la lecture de la radiation et du registre des absences.",
        "Trois gestes sont possibles : publier, archiver ou remettre la radiation à Émile.",
      ],
      scene: {
        background: "./assets/images/scenes/greffe_maritime_scene.webp",
        music: "ambiance_greffe",
        text: "La maison de la capitainerie domine le port. Le bureau garde une table, une carte et un téléphone muet. La décision de 1986 peut encore changer de mains.",
        detailText: "La pièce est plus haute que le greffe et sent le bois ciré. Une carte du port couvre la table; le téléphone n'a plus de ligne. Par la fenêtre, le quai et la caisse de courrier de 1986 tiennent dans le même cadre.",
        revisitDescriptions: [
          { requires_flags: ["radiation_publique"], text: "La copie de la radiation n'est plus sur le bureau. La capitainerie garde la note de service; le port devra désormais répondre de la décision devant d'autres que lui." },
          { requires_flags: ["radiation_archivee"], text: "Le classeur de 1986 a retrouvé sa place. La radiation reste consultable, mais la pièce n'a pas changé de mains et la décision n'a pas été publiée." },
          { requires_flags: ["radiation_emile"], text: "Le bureau est vide de la copie remise à Émile. Ni vous ni lui n'avez lu la radiation ensemble; la décision administrative a changé de mains sans devenir une réponse." },
        ],
        hotspots: [
          {
            id: "capitainerie_bureau",
            name: "Bureau du capitaine",
            coords: { x: 58, y: 34, width: 28, height: 26 },
            on_click: {
              type: "dialog",
              text: "Le bureau ne contient pas l'ordre original, seulement une copie de la note de service. Une ligne a été ajoutée à la main: « régulariser les absents avant l'inspection ». Aucun nom de capitaine ne l'accompagne.",
              sets_flags: ["bureau_capitaine_visite"],
              journalText: "Le bureau de la capitainerie ne conserve que la note de service, sans l'ordre oral ni le nom du capitaine qui l'a transmis.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Laisser au joueur le geste final sur la décision administrative, sans trancher la disparition.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "revelation",
          tension: "forte",
          objective: "Décider ce que devient la radiation de 1986",
          revealLevel: "climax",
          entryContext: "Après le greffe et le quai, la maison de la capitainerie ouvre son bureau.",
          expectedEvolution: "Le joueur peut publier, archiver ou remettre la radiation; chaque geste est consigné sans modifier les fins existantes.",
          exitHint: "Lisez le bureau, puis choisissez ce que vous faites de la radiation.",
          character: "Le port, Jeanne Vasseur par ses dossiers, Émile par la radiation",
        },
        choices: [
          {
            id: "radiation_publier",
            text: "Rendre la radiation publique",
            action: "goto_map",
            once: true,
            sets_flags: ["radiation_choisie", "radiation_publique"],
            consequenceText: "La copie de la radiation quitte la capitainerie. Le port devra répondre de son acte.",
            journalText: "Ce que je choisis de faire de la radiation : je l'ai rendue publique. Le port devra reconnaître que le nom d'Étienne a été retiré par une décision administrative, sans qu'aucune enquête n'ait établi ce qu'il est devenu.",
          },
          {
            id: "radiation_archiver",
            text: "Laisser la radiation dans les archives",
            action: "goto_map",
            once: true,
            sets_flags: ["radiation_choisie", "radiation_archivee"],
            consequenceText: "La radiation retourne dans le classeur de 1986. Elle reste consultable, mais ne sera pas publiée.",
            journalText: "Ce que je choisis de faire de la radiation : je l'ai laissée dans les archives, avec la note de service et le registre des absences. La décision reste consultable, mais elle ne sera pas publiée.",
          },
          {
            id: "radiation_remettre_emile",
            text: "Remettre la radiation à Émile sans la lire",
            action: "goto_map",
            once: true,
            requires_flags: ["emile_rencontre"],
            hint: "Rencontrez Émile dans la maison de famille avant de lui remettre la radiation.",
            sets_flags: ["radiation_choisie", "radiation_emile"],
            consequenceText: "Émile reçoit la copie sans que vous la lisiez devant lui. Il sait que le port a retiré le nom; il ne sait pas davantage ce qui est arrivé.",
            journalText: "Ce que je choisis de faire de la radiation : je l'ai remise à Émile sans la lire. Il sait que le port a retiré le nom d'Étienne; il ne sait pas ce qui lui est arrivé.",
          },
          {
            id: "capitainerie_convocation",
            text: "Suivre la convocation aux archives publiques",
            action: "goto_zone",
            target: "archives_publiques",
            requires_completed_game: true,
            requires_flags: ["radiation_choisie"],
            hint: "La convocation arrive après une première traversée et la décision sur la radiation.",
            consequenceText: "Une convocation au nom des Moreau vous attend aux archives publiques.",
            journalText: "Après la décision sur la radiation, une convocation officielle m'attendait : les cartes de la famille allaient être examinées publiquement.",
          },
          {
            text: "Redescendre sur le quai",
            action: "goto_zone",
            target: "quai_lettres",
          },
          { text: "Consulter la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // LA MAISON DES MAREES, L'ATELIER
    // ------------------------------------------
    {
      id: "atelier_emile",
      name: "L'Atelier de Cartographie",
      description: "La pièce où Émile a mesuré les marées et préparé ses cartes",
      coords: { x: 0, y: 0, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "L'atelier sent le papier sec et le laiton. Une table de cartographie occupe la pièce, couverte de cartes de l'île et d'un carnet de marées ouvert. Une caisse attend près de la porte, comme si elle devait partir.",
      relatedClueIds: ["carnet_marees_emile", "refus_musee_emile", "cartes_preparees", "regle_cartographe"],
      hints: [
        "L'atelier s'ouvre depuis la cuisine, après la lettre de 1987.",
        "Le carnet de marées est ouvert sur la table; il ne contient pas que des mesures.",
        "La caisse est prête, mais Émile n'a pas décidé ce qu'il en ferait.",
      ],
      scene: {
        background: "./assets/images/scenes/atelier_emile_scene.webp",
        music: "ambiance_atelier",
        text: "L'atelier sent le papier sec et le laiton. Une table de cartographie occupe la pièce, couverte de cartes de l'île et d'un carnet de marées ouvert. Par la fenêtre ronde, le jardin descend vers la mer.",
        detailText: "Des règles de laiton et un compas attendent près d'un encrier sec. Les cartes sont annotées de dates et de hauteurs d'eau; plusieurs portent la même écriture d'Émile, d'autres une main plus ancienne. Une caisse de bois est clouée à moitié, des feuilles dépassent des fentes. Sur une étagère, deux lettres sont posées côte à côte, l'une sur papier officiel, l'autre à l'encre bleue.",
        revisitDescriptions: [
          { requires_flags: ["carnet_marees_emile"], text: "Le carnet reste ouvert à la même page. Émile a mesuré les marées pendant des années sans publier ses relevés; la table attend encore une décision." },
          { requires_flags: ["transmission_choisie"], text: "La table a changé de sens : la caisse ne part plus comme avant. Émile ne demande pas si vous avez bien choisi; il demande seulement ce que vous en ferez." },
        ],
        hotspots: [
          {
            id: "atelier_carnet_marees",
            name: "Carnet de marées",
            coords: { x: 30, y: 36, width: 26, height: 20 },
            on_click: {
              type: "dialog",
              text: "Le carnet relève les marées sur des années, avec des colonnes datées et des hauteurs tracées à l'encre. En marge, Émile a noté ce qui s'était passé au port les jours de grande marée : départs, naufrages, fermetures. Rien de tout cela n'a été publié.",
              sets_flags: ["carnet_marees_emile"],
              clueId: "carnet_marees_emile",
              journalText: "Le carnet de marées d'Émile croise les hauteurs d'eau et les événements du port sur des années. Il ne prouve pas une règle cachée; il montre un travail précis, jamais publié.",
            },
          },
          {
            id: "atelier_regle",
            name: "Règle de cartographe",
            coords: { x: 18, y: 24, width: 16, height: 14 },
            on_click: {
              type: "give_item",
              item: "regle_cartographe",
              clueId: "regle_cartographe",
              text: "La règle de laiton a servi à tracer les cartes de l'île. Elle porte les initiales É.L. et une date gravée à la main, illisible. Émile dit qu'elle vient de Marie, mais il ne peut pas le prouver.",
              journalText: "La règle de laiton des cartes porte les initiales É.L. et une date illisible. Émile l'attribue à Marie sans preuve; elle reste l'objet de famille le plus direct.",
            },
          },
          {
            id: "atelier_lettre_musee",
            name: "Lettre du musée",
            coords: { x: 64, y: 14, width: 24, height: 16 },
            on_click: {
              type: "dialog",
              text: "Un musée local demande les cartes et le carnet, en promettant un inventaire public. La lettre est polie et datée. Elle ne dit pas qui aurait le droit de consulter les documents si la famille les donnait.",
              sets_flags: ["lettre_musee_lue"],
              journalText: "Un musée local a demandé les cartes et le carnet, avec un inventaire public promis. La lettre ne règle pas la question de l'accès pour la famille.",
            },
          },
          {
            id: "atelier_reponse_emile",
            name: "Réponse d'Émile au musée",
            coords: { x: 64, y: 62, width: 24, height: 16 },
            on_click: {
              type: "dialog",
              text: "Émile a rédigé une réponse sans l'envoyer. Il écrit qu'il ne refuse pas le musée, mais qu'il ne veut pas que les cartes quittent l'île sans que quelqu'un de la famille puisse encore les lire. La lettre s'arrête avant la signature.",
              sets_flags: ["reponse_emile_lue", "refus_musee_emile"],
              clueId: "refus_musee_emile",
              journalText: "La réponse d'Émile au musée n'est pas envoyée : il ne refuse pas le musée, il refuse un départ sans accès pour la famille. La lettre n'est pas signée.",
            },
          },
          {
            id: "atelier_caisse_cartes",
            name: "Caisse de cartes préparée",
            coords: { x: 42, y: 74, width: 24, height: 16 },
            on_click: {
              type: "dialog",
              text: "La caisse est déjà clouée à moitié. Des cartes y sont rangées par date, avec le carnet et une copie des lettres. Émile a préparé un envoi sans choisir la destination; le couvercle porte trois mots au crayon, peut-être trois adresses possibles.",
              sets_flags: ["cartes_preparees"],
              clueId: "cartes_preparees",
              journalText: "Une caisse de cartes, de copies et de lettres est préparée. Trois mots au crayon sur le couvercle peuvent être trois destinations; Émile n'a pas choisi.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire du travail d'Émile une matière à décision, pas seulement un héritage à admirer.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "decouverte",
          tension: "moderee",
          objective: "Comprendre ce qu'Émile n'a pas transmis",
          revealLevel: "revelation",
          entryContext: "La cuisine s'ouvre sur un atelier où le travail d'Émile est resté en attente.",
          expectedEvolution: "Le joueur découvre un travail précis, un refus argumenté et une caisse prête; il doit choisir une transmission.",
          exitHint: "Lisez le carnet, les lettres et la caisse, puis décidez ce que deviennent les cartes.",
          character: "Émile par son atelier et ses lettres, Marie par la règle",
        },
        choices: [
          {
            id: "transmettre_publier",
            text: "Publier les cartes et le carnet",
            action: "goto_map",
            once: true,
            requires_flags: ["carnet_marees_emile", "refus_musee_emile"],
            hint: "Lisez le carnet et la réponse d'Émile avant de décider.",
            sets_flags: ["transmission_choisie", "transmission_publiee"],
            consequenceText: "Les cartes sortiront de l'île, mais tout le monde pourra les lire.",
            journalText: "Ce que je choisis de raconter : je publie les cartes et le carnet. Le travail d'Émile et les marées du port seront lisibles hors de la famille, avec leurs incertitudes.",
          },
          {
            id: "transmettre_musee",
            text: "Confier les cartes au musée local",
            action: "goto_map",
            once: true,
            requires_flags: ["carnet_marees_emile", "refus_musee_emile"],
            hint: "Lisez le carnet et la réponse d'Émile avant de décider.",
            sets_flags: ["transmission_choisie", "transmission_musee"],
            consequenceText: "Le musée gardera les documents; la famille devra demander pour les revoir.",
            journalText: "Ce que je choisis de raconter : je confie les cartes et le carnet au musée local. Les documents seront inventoriés, mais la famille n'en aura plus la clé.",
          },
          {
            id: "transmettre_famille",
            text: "Garder les cartes dans la famille",
            action: "goto_map",
            once: true,
            requires_flags: ["carnet_marees_emile", "refus_musee_emile"],
            hint: "Lisez le carnet et la réponse d'Émile avant de décider.",
            sets_flags: ["transmission_choisie", "transmission_famille"],
            consequenceText: "La caisse reste dans l'atelier. Le travail d'Émile ne partira pas, et il ne sera pas publié.",
            journalText: "Ce que je choisis de raconter : je garde les cartes dans la famille. Elles restent lisibles dans l'atelier, mais elles ne sortiront pas de l'île.",
          },
          {
            text: "Descendre au jardin des marées",
            action: "goto_zone",
            target: "jardin_marees",
          },
          {
            text: "Redescendre dans la cuisine",
            action: "goto_zone",
            target: "maison_emile",
            requires_flags: ["acte_naissance_emile"],
            hint: "La cuisine d'Émile n'est accessible qu'avec son acte de naissance.",
          },
          { text: "Consulter la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // LA MAISON DES MAREES, LE JARDIN
    // ------------------------------------------
    {
      id: "jardin_marees",
      name: "Le Jardin des Marées",
      description: "Les bassins et les repères de marée derrière la maison",
      coords: { x: 0, y: 0, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "Le jardin descend vers la mer par des bassins de pierre. Des repères gravés dans la pierre portent des années et des hauteurs. Une barrière ouvre sur le rivage, mais elle est fermée.",
      relatedClueIds: ["carnet_marees_emile"],
      hints: [
        "Le jardin se rejoint depuis l'atelier.",
        "Les repères de pierre correspondent aux colonnes du carnet.",
      ],
      scene: {
        background: "./assets/images/scenes/jardin_marees_scene.webp",
        music: "ambiance_atelier",
        text: "Le jardin descend vers la mer par des bassins de pierre. Des repères gravés portent des années et des hauteurs. Une barrière fermée garde le rivage; les fleurs poussent entre les marches.",
        detailText: "L'eau salée stagne dans le bassin le plus bas. Chaque repère est une entaille datée, alignée avec le niveau atteint lors d'une marée notable. Le jardin n'est pas décoratif : c'est un instrument de mesure à ciel ouvert, accordé au carnet.",
        revisitDescriptions: [
          { requires_flags: ["transmission_famille"], text: "Le jardin reste dans la famille. Les repères ne partiront pas, mais personne hors de la maison ne les lira." },
          { requires_flags: ["transmission_publiee"], text: "Des copies des repères sont parties avec le carnet. Le jardin reste sur place, désormais lisible ailleurs qu'ici." },
        ],
        hotspots: [
          {
            id: "jardin_reperes",
            name: "Repères de marée",
            coords: { x: 40, y: 55, width: 26, height: 20 },
            on_click: {
              type: "dialog",
              text: "Les repères portent des années et des hauteurs gravées. Les plus anciens sont usés; les plus récents reprennent l'écriture du carnet. Une marée exceptionnelle est signalée par trois traits, sans date lisible.",
              journalText: "Les repères du jardin correspondent aux colonnes du carnet. Une marée exceptionnelle à trois traits n'est pas datée; le jardin mesure sans expliquer.",
            },
          },
          {
            id: "jardin_barriere",
            name: "Barrière du rivage",
            coords: { x: 70, y: 30, width: 18, height: 22 },
            on_click: {
              type: "dialog",
              text: "La barrière donne sur le rivage, mais elle est fermée par une corde entretenue. On pourrait l'ouvrir. Rien dans le jardin n'indique qu'il faille descendre à la mer aujourd'hui.",
              journalText: "La barrière du jardin est fermée, mais entretenue. Elle laisse une issue possible vers le rivage sans l'ouvrir.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Montrer que la mesure des marées est aussi un langage de famille, entretenu sans être expliqué.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "repos",
          tension: "calme",
          objective: "Relier les repères du jardin au carnet",
          revealLevel: "clue",
          entryContext: "L'atelier d'Émile s'ouvre sur un jardin de bassins et de repères.",
          expectedEvolution: "Le joueur voit que le jardin mesure les mêmes marées que le carnet; la décision de transmission lui appartient.",
          exitHint: "Lisez les repères, puis remontez à l'atelier pour décider.",
          character: "Émile, Marie par la règle",
        },
        choices: [
          { text: "Remonter à l'atelier", action: "goto_zone", target: "atelier_emile" },
          {
            text: "Revenir à la cuisine",
            action: "goto_zone",
            target: "maison_emile",
            requires_flags: ["acte_naissance_emile"],
            hint: "La cuisine d'Émile n'est accessible qu'avec son acte de naissance.",
          },
          { text: "Consulter la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // LE PROCES DES CARTES, LES ARCHIVES PUBLIQUES
    // ------------------------------------------
    {
      id: "archives_publiques",
      name: "Les Archives Publiques",
      description: "La salle où les cartes des Moreau sont examinées publiquement",
      coords: { x: 0, y: 0, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "Les archives publiques gardent les cartes des Moreau dans un carton coté B-14. Trois pièces datées doivent être recoupées : un inventaire de 1897, une copie de 1961 et un registre de communications de 1986. Une conservatrice attend.",
      relatedClueIds: ["inventaire_fonds_moreau", "registre_communications", "copie_marie_1961"],
      hints: [
        "Les archives publiques s'ouvrent depuis la maison de la capitainerie, après la décision sur la radiation.",
        "Trois pièces datées du carton B-14 doivent être lues avant de rencontrer la conservatrice.",
        "L'ordre des trois pièces se lit aux dates et aux cachets, pas à la pile.",
      ],
      scene: {
        background: "./assets/images/scenes/archive_maritime_scene.webp",
        music: "ambiance_archives_publiques",
        text: "Les archives publiques empilent des boîtes numérotées. Sur la table d'examen, les cartes des Moreau reposent hors de leurs chemises. Une conservatrice attend, un registre ouvert devant elle.",
        detailText: "La lumière blanche des néons remplace celle du port. Chaque boîte porte une cote, une date et un tampon de communication. Le carton B-14 est ouvert sur trois documents : un inventaire ancien, une copie manuscrite et un registre de prêts. Rien ici ne raconte la mer; tout y est daté, numéroté, réclamable.",
        revisitDescriptions: [
          { requires_flags: ["inventaire_fonds_moreau"], text: "Le carton B-14 reste ouvert. L'inventaire ancien prouve que les cartes étaient classées avant la famille; il ne dit pas comment elles sont arrivées." },
          { requires_flags: ["enigme_dates_resolue"], text: "Les trois pièces sont rangées dans l'ordre chronologique. La copie de 1961 apparaît entre un inventaire de 1897 et une communication de 1986." },
          { requires_flags: ["verdict_choisi"], text: "La table d'examen est rangée. Le verdict a changé le statut des copies, pas l'âge des documents." },
        ],
        hotspots: [
          {
            id: "archives_inventaire",
            name: "Inventaire du fonds Moreau",
            coords: { x: 10, y: 20, width: 20, height: 16 },
            on_click: {
              type: "dialog",
              text: "Un inventaire relié de cuir pâle porte le cachet de 1897. Une main ancienne a coté les cartes B-14 et noté « fonds cartographique, communication sur autorisation ». La famille n'y est pas nommée comme propriétaire; elle n'y est pas nommée du tout.",
              sets_flags: ["inventaire_fonds_moreau"],
              clueId: "inventaire_fonds_moreau",
              journalText: "L'inventaire de 1897 classe déjà les cartes B-14 comme fonds cartographique à communication autorisée. La famille Moreau n'y est pas nommée; la propriété des cartes n'était pas pensée comme familiale.",
            },
          },
          {
            id: "archives_communications",
            name: "Registre des communications",
            coords: { x: 62, y: 20, width: 20, height: 16 },
            on_click: {
              type: "dialog",
              text: "Le registre note une communication au musée en 1986, signée par un conservateur, puis un retour en 1988. Une demande de la famille est refusée en 2004. Les motifs du refus ne sont pas écrits dans ce registre.",
              sets_flags: ["registre_communications"],
              clueId: "registre_communications",
              journalText: "Les cartes B-14 ont été communiquées au musée en 1986 et rendues en 1988. Une demande de la famille est refusée en 2004 sans motif inscrit. Les copies ont donc circulé hors de l'île.",
            },
          },
          {
            id: "archives_copie",
            name: "Copie manuscrite de 1961",
            coords: { x: 36, y: 66, width: 20, height: 16 },
            on_click: {
              type: "dialog",
              text: "Une copie manuscrite des cartes porte la date de 1961 et une écriture que la lettre du phare attribue à Marie. Le tracé suit le portulan, sauf une anse que l'original ne montre pas. La marge porte « ne pas communiquer sans la famille ».",
              sets_flags: ["copie_marie_1961"],
              clueId: "copie_marie_1961",
              journalText: "Une copie de 1961, attribuée à Marie par son écriture, diffère du portulan sur une anse. Sa marge demande de ne pas communiquer sans la famille. Elle est plus récente que l'inventaire et plus ancienne que la communication au musée.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Faire toucher les documents avant les arguments, pour que le procès porte sur des pièces datées et pas sur des camps.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "mystere",
          tension: "moderee",
          objective: "Recouper les pièces du fonds B-14",
          revealLevel: "clue",
          entryContext: "La convocation de la capitainerie mène aux archives publiques.",
          expectedEvolution: "Le joueur découvre que les cartes ont circulé entre la famille, le musée et les archives bien avant le procès.",
          exitHint: "Lisez les trois pièces du carton B-14, puis entrez dans le bureau de la conservatrice.",
          character: "Hélène Vautier, la conservatrice",
        },
        choices: [
          {
            text: "Entrer dans le bureau de la conservatrice",
            action: "goto_zone",
            target: "bureau_conservateur",
            requires_flags: ["inventaire_fonds_moreau", "registre_communications", "copie_marie_1961"],
            hint: "Lisez les trois pièces du carton B-14 avant de rencontrer la conservatrice.",
          },
          { text: "Revenir à la capitainerie", action: "goto_zone", target: "maison_capitainerie" },
          { text: "Consulter la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // LE PROCES DES CARTES, LE BUREAU
    // ------------------------------------------
    {
      id: "bureau_conservateur",
      name: "Le Bureau de la Conservatrice",
      description: "Le bureau où Hélène Vautier défend la conservation des documents",
      coords: { x: 0, y: 0, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "Le bureau de la conservatrice est petit et rangé. Hélène Vautier y garde les demandes de communication, dont celle de 1986 et le refus opposé à Émile en 2004. Elle ne réclame pas les cartes pour elle-même.",
      relatedClueIds: ["demande_musee_1986", "refus_famille_2004"],
      hints: [
        "La conservatrice se rencontre avant l'audience.",
        "La demande de 1986 vient du musée, pas de la famille.",
        "Le refus de 2004 est adressé à Émile; la signature est illisible.",
      ],
      scene: {
        background: "./assets/images/scenes/greffe_maritime_scene.webp",
        music: "ambiance_archives_publiques",
        text: "Le bureau de la conservatrice est petit et rangé. Des chemises montent jusqu'au plafond; une lampe éclaire un inventaire annoté. Hélène Vautier ne se lève pas tout de suite.",
        detailText: "Deux chaises, une table nette, un écran éteint. Sur le mur, un plan du port marque les réserves. Une pile de demandes de communication attend, dont plusieurs lettres de la famille Moreau. La pièce ne ressemble pas à un tribunal; elle ressemble à un lieu où l'on décide qui pourra lire.",
        revisitDescriptions: [
          { requires_flags: ["conservatrice_rencontree"], text: "Hélène Vautier a repris son inventaire. Elle ne vous retient pas; elle attend que la salle d'audience dise ce que la famille et le service doivent faire des copies." },
          { requires_flags: ["refus_famille_2004"], text: "La lettre de 2004 reste sur le coin de la table. La signature illisible n'a pas changé; le refus non plus." },
        ],
        hotspots: [
          {
            id: "conservateur_helene",
            name: "Hélène Vautier, conservatrice",
            coords: { x: 30, y: 34, width: 30, height: 36 },
            on_click: {
              type: "dialog",
              text: "Hélène Vautier garde le fonds cartographique depuis douze ans. Elle dit que les cartes ne sont pas en danger chez les Moreau, mais que leur état l'est : papier acide, encre qui s'effrite, copies qui circulent sans registre. Elle ne veut pas les confisquer; elle veut les stabiliser, les numériser et fixer les conditions d'accès. Quand vous parlez de la famille, elle répond qu'une famille change, alors qu'un fonds doit durer.",
              sets_flags: ["conservatrice_rencontree"],
              journalText: "Hélène Vautier, conservatrice, veut stabiliser et numériser les cartes. Elle ne les revendique pas pour l'État; elle doute qu'une famille suffise à garantir leur conservation. Son argument ne fait pas d'elle une ennemie.",
            },
          },
          {
            id: "conservateur_demande_1986",
            name: "Demande de communication de 1986",
            coords: { x: 60, y: 13, width: 24, height: 16 },
            on_click: {
              type: "dialog",
              text: "La demande de 1986 vient du musée, signée par un conservateur aujourd'hui décédé. Elle décrit les cartes comme « documents d'intérêt public » et promet un inventaire. En marge, une note de la capitainerie autorise la sortie pour deux ans. Le retour aura lieu en 1988.",
              sets_flags: ["demande_musee_1986"],
              clueId: "demande_musee_1986",
              journalText: "La demande de 1986 émane du musée et décrit les cartes comme documents d'intérêt public. La capitainerie a autorisé la sortie pour deux ans; le retour de 1988 clôt la boucle.",
            },
          },
          {
            id: "conservateur_refus_2004",
            name: "Refus de 2004",
            coords: { x: 60, y: 66, width: 24, height: 16 },
            on_click: {
              type: "dialog",
              text: "Une lettre de 2004 refuse à la famille la communication des cartes conservées au musée. Le motif invoqué est « état matériel ». Une note interne ajoute que la demande venait d'Émile et qu'aucune copie ne lui a été envoyée. Le refus n'est signé par aucun nom lisible.",
              sets_flags: ["refus_famille_2004"],
              clueId: "refus_famille_2004",
              journalText: "En 2004, la communication des cartes est refusée à Émile pour état matériel, sans qu'aucune copie lui soit envoyée. La signature est illisible. Le refus est administratif, pas hostile.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Donner à l'antagoniste un argument réel et vérifiable, sans en faire une ennemie morale.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "tension",
          tension: "moderee",
          objective: "Comprendre ce que la conservatrice veut protéger",
          revealLevel: "revelation",
          entryContext: "Les archives publiques ouvrent sur le bureau étroit d'Hélène Vautier.",
          expectedEvolution: "Le joueur voit que la conservation et l'accès familial peuvent s'opposer sans que l'un des camps soit malhonnête.",
          exitHint: "Parlez à Hélène Vautier, lisez les deux lettres, puis gagnez la salle d'audience.",
          character: "Hélène Vautier, conservatrice",
        },
        choices: [
          {
            text: "Entrer dans la salle d'audience",
            action: "goto_zone",
            target: "salle_audience",
            requires_flags: ["conservatrice_rencontree"],
            hint: "Entendez d'abord la conservatrice.",
          },
          { text: "Revenir aux archives", action: "goto_zone", target: "archives_publiques" },
          { text: "Consulter la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // LE PROCES DES CARTES, L'AUDIENCE
    // ------------------------------------------
    {
      id: "salle_audience",
      name: "La Salle d'Audience",
      description: "La salle où le dossier B-14 est discuté en public",
      coords: { x: 0, y: 0, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "La salle d'audience est haute et nue. L'acte de notoriété de 2004 y reconnaît les héritiers Moreau, mais soumet les copies numériques à l'autorisation du service d'archives. Trois cachets datent le trajet du carton B-14.",
      relatedClueIds: ["acte_notoriete"],
      hints: [
        "L'acte de notoriété se lit sur la table d'audience.",
        "Les trois cachets suivent le trajet du carton : port, musée, archives.",
        "La cour de la capitainerie s'ouvre après l'acte et l'ordre des cachets.",
      ],
      scene: {
        background: "./assets/images/scenes/salle_audience_scene.webp",
        music: "ambiance_audience",
        text: "La salle d'audience est haute et nue. Des bancs, une table, et sur le mur le plan des réserves. Le public est venu en petit nombre. Un dossier Moreau est posé bien en évidence.",
        detailText: "Personne ne porte de toge. Une greffière note, une avocate range des copies, la conservatrice feuillette l'inventaire. Au fond, une fenêtre donne sur la cour de la capitainerie, où le drapeau du port pend sans vent. Le procès n'est pas celui d'une famille contre l'État; c'est une discussion sur des cartons et des droits.",
        revisitDescriptions: [
          { requires_flags: ["acte_notoriete"], text: "L'acte de notoriété reste ouvert sur la table. Il partage la propriété des cartes et la garde des copies, ce qui explique pourquoi personne ne repart les mains vides." },
          { requires_flags: ["enigme_cachets_resolue"], text: "Les trois cachets sont alignés dans l'ordre du transfert. La greffière les a recouverts d'un papier pour que le prochain visiteur les retrouve par lui-même." },
        ],
        hotspots: [
          {
            id: "audience_acte",
            name: "Acte de notoriété",
            coords: { x: 38, y: 46, width: 26, height: 20 },
            on_click: {
              type: "dialog",
              text: "L'acte de notoriété de 2004 attribue la propriété des cartes aux héritiers Moreau, Émile compris. Il précise que les copies numériques restent soumises à l'autorisation du service d'archives. Une clause ajoute que la famille peut demander une copie à ses frais. Émile n'a jamais demandé.",
              sets_flags: ["acte_notoriete"],
              clueId: "acte_notoriete",
              journalText: "L'acte de notoriété de 2004 reconnaît les héritiers Moreau propriétaires des cartes, mais soumet les copies numériques à l'autorisation du service d'archives. La famille peut demander une copie à ses frais; Émile ne l'a pas fait.",
            },
          },
          {
            id: "audience_public",
            name: "Le public du fond",
            coords: { x: 12, y: 62, width: 22, height: 20 },
            on_click: {
              type: "dialog",
              text: "Quelques personnes sont venues : un homme qui dit avoir navigué avec Étienne, une étudiante qui prend des notes, une femme qui ressemble à Jeanne Vasseur sans que ce soit elle. Personne ne réclame les cartes. L'une d'elles demande seulement si les noms seront publiés.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Montrer que la propriété et l'accès sont deux questions différentes, tranchées par des actes et des cachets.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "tension",
          tension: "forte",
          objective: "Lire l'acte et retrouver l'ordre des cachets",
          revealLevel: "revelation",
          entryContext: "Le bureau de la conservatrice donne sur la salle d'audience.",
          expectedEvolution: "Le joueur découvre un partage de droits plus qu'un procès, et reconstitue le trajet matériel du carton B-14.",
          exitHint: "Lisez l'acte, retrouvez l'ordre des trois cachets, puis descendez dans la cour.",
          character: "Les héritiers, le service d'archives, le public",
        },
        choices: [
          {
            text: "Descendre dans la cour de la capitainerie",
            action: "goto_zone",
            target: "cour_capitainerie",
            requires_flags: ["acte_notoriete", "enigme_cachets_resolue"],
            hint: "Lisez l'acte et retrouvez l'ordre des cachets avant de descendre.",
          },
          { text: "Revenir au bureau de la conservatrice", action: "goto_zone", target: "bureau_conservateur" },
          { text: "Consulter la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // LE PROCES DES CARTES, LA COUR
    // ------------------------------------------
    {
      id: "cour_capitainerie",
      name: "La Cour de la Capitainerie",
      description: "La cour où les copies changent de mains",
      coords: { x: 0, y: 0, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "La cour de la capitainerie porte les copies des cartes sur une table. Trois chemises attendent une signature : publier, protéger, rendre à la famille. Une quatrième feuille blanche n'a pas de titre.",
      relatedClueIds: ["acte_notoriete"],
      hints: [
        "Les trois verdicts ne s'excluent que par la décision, pas par la morale.",
        "Rester tenir la salle ouverte exige les deux énigmes et l'acte de notoriété.",
      ],
      scene: {
        background: "./assets/images/scenes/quai_lettres_scene.webp",
        music: "ambiance_audience",
        text: "La cour de la capitainerie est battue par le vent du port. Le drapeau pend, les bancs de pierre sont usés. Une table sous un auvent porte les copies des cartes, encore sans signature.",
        detailText: "Des mouettes crient au-dessus des toits. La salle d'audience donne sur cette cour; la décision n'est pas prononcée ici, mais c'est ici que les copies changent de mains. Trois chemises sont posées : publier, protéger, rendre. Une quatrième feuille blanche n'a pas de titre.",
        revisitDescriptions: [
          { requires_flags: ["verdict_publie"], text: "La chemise de publication est partie. La table garde les deux autres, et la feuille blanche où le nom du veilleur n'est pas encore écrit." },
          { requires_flags: ["verdict_protege"], text: "La chemise de conservation est retournée aux réserves. La table garde les copies de lecture et la feuille blanche." },
          { requires_flags: ["verdict_famille"], text: "La chemise de restitution a quitté la cour. Émile ou un autre héritier en décidera désormais; la table n'a plus rien à trancher à sa place." },
        ],
        hotspots: [
          {
            id: "cour_table",
            name: "La table des copies",
            coords: { x: 36, y: 50, width: 28, height: 22 },
            on_click: {
              type: "dialog",
              text: "Trois chemises et une feuille blanche. La première porte « publication », la deuxième « conservation », la troisième « restitution ». La feuille blanche attend un nom.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Laisser une décision réelle sans désigner un camp moralement supérieur, et offrir un dernier geste différent des trois verdicts.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "revelation",
          tension: "climax",
          objective: "Décider ce que deviennent les copies",
          revealLevel: "climax",
          entryContext: "L'audience se referme sur la cour de la capitainerie.",
          expectedEvolution: "Le joueur peut publier, protéger, rendre à la famille ou rester tenir la salle ouverte; chaque issue reste sauvegardée sans effacer les fins existantes.",
          exitHint: "Choisissez une chemise, ou inscrivez votre nom sur la feuille blanche.",
          character: "Les héritiers Moreau, Hélène Vautier, le public",
        },
        choices: [
          {
            // Les trois verdicts partagent un identifiant : un seul peut être pris.
            id: "verdict_copies",
            text: "Publier les copies",
            action: "goto_map",
            once: true,
            requires_flags: ["acte_notoriete", "enigme_cachets_resolue"],
            sets_flags: ["verdict_choisi", "verdict_publie"],
            consequenceText: "Les copies quittent la table sous condition de citation. Le fonds reste protégé.",
            journalText: "Ce que je choisis de raconter : je publie les copies. Les cartes restent où elles sont, mais leur lecture ne dépendra plus d'une autorisation.",
          },
          {
            id: "verdict_copies",
            text: "Protéger les originaux",
            action: "goto_map",
            once: true,
            requires_flags: ["acte_notoriete", "enigme_cachets_resolue"],
            sets_flags: ["verdict_choisi", "verdict_protege"],
            consequenceText: "Les chemises retournent aux réserves. L'accès restera encadré.",
            journalText: "Ce que je choisis de raconter : je protège les originaux. Les copies resteront sous condition d'accès, avec un inventaire public.",
          },
          {
            id: "verdict_copies",
            text: "Rendre les copies à la famille",
            action: "goto_map",
            once: true,
            requires_flags: ["acte_notoriete", "enigme_cachets_resolue"],
            sets_flags: ["verdict_choisi", "verdict_famille"],
            consequenceText: "La famille reprend les copies. Le service garde les originaux.",
            journalText: "Ce que je choisis de raconter : je rends les copies à la famille. Émile ou un autre héritier décidera, sans que le service d'archives tranche à sa place.",
          },
          {
            id: "cour_rester_veilleur",
            text: "Rester et tenir la salle ouverte",
            action: "ending",
            target: "le_dernier_veilleur",
            requires_flags: ["enigme_dates_resolue", "enigme_cachets_resolue", "acte_notoriete", "conservatrice_rencontree"],
            hint: "Il faut avoir recoupé les dates, les cachets et l'acte de notoriété.",
            consequenceText: "La feuille blanche reçoit un nom. La salle de lecture restera ouverte.",
          },
          { text: "Remonter dans la salle d'audience", action: "goto_zone", target: "salle_audience" },
          { text: "Consulter la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // LA DERNIERE MAREE, LA PLAGE AU PETIT MATIN
    // ------------------------------------------
    {
      id: "plage_aube",
      name: "La Plage au petit matin",
      description: "La marée basse découvre une ligne de pierres et une boîte de laiton",
      coords: { x: 0, y: 0, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "La marée s'est retirée plus loin que d'habitude. Une ligne de pierres plates apparaît sous l'eau, et une boîte de laiton attend à sec sur le sable. La cloche de la chapelle a sonné une fois avant l'aube.",
      hints: [
        "La boîte de laiton est posée sur le sable humide.",
        "La chapelle des Mémoires se rejoint avec la page en main.",
      ],
      scene: {
        background: "./assets/images/scenes/plage_aube_scene.webp",
        music: "ambiance_derniere_maree",
        text: "Le jour se lève sans vent. La mer est descendue au-delà de ses marques et découvre une ligne de pierres plates qui s'en va vers le large. Sur le sable humide, une boîte de laiton attend, nette, comme si on venait de la poser.",
        detailText: "Les algues marquent l'ancienne hauteur de l'eau, plus haut que vos chevilles. Rien n'indique si la boîte vient de l'île ou du large. Au loin, la chapelle reste silencieuse depuis le coup de cloche.",
        revisitDescriptions: [
          { requires_items: ["page_derniere_maree"], text: "La boîte de laiton est vide. La page est avec vous, et la marée remonte déjà sur les pierres." },
        ],
        hotspots: [
          {
            id: "boite_laiton",
            name: "La boîte de laiton",
            coords: { x: 40, y: 55, width: 22, height: 18 },
            on_click: {
              type: "give_item",
              item: "page_derniere_maree",
              text: "La boîte contient une page de journal sans écriture, épaisse comme du parchemin, et un peu de sable sec au fond. Une ligne est imprimée en haut : « Ce que tu écriras ici ne restera pas sur l'île. »",
              journalText: "La marée a laissé une boîte de laiton sur la plage. La page est vierge, avec une phrase qui promet qu'elle ne restera pas sur l'île.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Ouvrir la conclusion par un objet ordinaire et une marée exceptionnelle, sans annoncer de révélation.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "mystere",
          tension: "calme",
          objective: "Recueillir la page laissée par la marée",
          revealLevel: "setup",
          entryContext: "Après une première fin, la marée découvre un chemin de pierres devant la plage du naufrage.",
          expectedEvolution: "Le joueur comprend que la page ne restera pas sur l'île et qu'elle doit être portée plus loin.",
          exitHint: "Prenez la page dans la boîte, puis montez à la chapelle des Mémoires.",
          character: "La marée, la chapelle",
        },
        choices: [
          {
            text: "Monter à la chapelle des Mémoires",
            action: "goto_zone",
            target: "chapelle_memoires_fin",
            requires_item: "page_derniere_maree",
            hint: "Prenez la page dans la boîte avant de monter.",
          },
          { text: "Revenir à la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // LA DERNIERE MAREE, LA CHAPELLE A SEC
    // ------------------------------------------
    {
      id: "chapelle_memoires_fin",
      name: "La Chapelle des Mémoires, à sec",
      description: "La chapelle au matin, quand la marée laisse la pierre à découvert",
      coords: { x: 0, y: 0, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "La chapelle est à sec. Les bougies sont éteintes, sauf une, et une plume de laiton flotte sur l'eau noire sans couler. La cloche ne répond plus.",
      hints: [
        "La plume de laiton flotte sur l'eau immobile.",
        "Le quai se rejoint avec la plume en main.",
      ],
      scene: {
        background: "./assets/images/scenes/chapelle_finale_scene.webp",
        music: "ambiance_chapelle",
        text: "La chapelle est à sec pour la première fois. Les coupelles des bougies portent des noms que l'eau a effacés à moitié. Au fond, la porte de pierre est ouverte sur un escalier noir. Sur l'eau immobile, une plume de laiton flotte sans couler.",
        detailText: "Le sel dessine des lignes blanches sur les dalles. Les noms des bougies ne sont pas tous lisibles, et aucun ne porte le vôtre. L'escalier descend vers la chapelle basse, ou vers autre chose : rien ne le dit.",
        revisitDescriptions: [
          { requires_items: ["plume_laiton"], text: "La plume a quitté l'eau noire. Les bougies restent éteintes, et la cloche ne promet rien." },
        ],
        hotspots: [
          {
            id: "plume_laiton",
            name: "La plume de laiton",
            coords: { x: 16, y: 32, width: 18, height: 16 },
            on_click: {
              type: "give_item",
              item: "plume_laiton",
              text: "La plume est lourde et froide. Son extrémité garde une trace d'encre sèche, bleue, de la couleur du foulard de Marie. Le réservoir est encore ouvert.",
              journalText: "Une plume de laiton flottait dans la chapelle à sec. Elle garde une encre bleue séchée, sans que rien ne prouve à qui elle appartenait.",
            },
          },
          {
            id: "cloche_muette",
            name: "La cloche muette",
            coords: { x: 64, y: 56, width: 22, height: 18 },
            on_click: {
              type: "dialog",
              text: "Vous touchez la cloche. Elle ne sonne pas. Ce silence ne prouve pas qu'il n'y a personne : il laisse seulement la question entière.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Confronter le joueur au silence de la chapelle et lui donner l'outil d'écriture sans lui donner de réponse.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "repos",
          tension: "moderee",
          objective: "Trouver de quoi écrire la page",
          revealLevel: "clue",
          entryContext: "La page de la marée conduit à une chapelle laissée à sec, sa porte ouverte sur l'escalier bas.",
          expectedEvolution: "Le joueur constate que la chapelle ne répond pas davantage qu'avant, mais qu'elle fournit la plume.",
          exitHint: "Prenez la plume, puis descendez au quai.",
          character: "Les veilleurs, Marie",
        },
        choices: [
          {
            text: "Descendre au quai",
            action: "goto_zone",
            target: "quai_derniere_maree",
            requires_item: "plume_laiton",
            hint: "Prenez la plume de laiton avant de descendre.",
          },
          { text: "Revenir à la carte", action: "goto_map" },
        ],
      },
    },

    // ------------------------------------------
    // LA DERNIERE MAREE, LE QUAI
    // ------------------------------------------
    {
      id: "quai_derniere_maree",
      name: "Le Quai, dernière marée",
      description: "Le quai au petit matin, entre la page écrite et le départ",
      coords: { x: 0, y: 0, width: 0, height: 0 },
      unlocked: false,
      visited: false,
      journal_entry:
        "Le quai est vide. Le bateau est amarré, et sur le banc un bloc de cire attend la page. La marée monte encore, sans bruit.",
      hints: [
        "Le sceau des veilleurs est posé sur le banc de pierre.",
        "Les trois gestes finaux demandent la page scellée.",
      ],
      scene: {
        background: "./assets/images/scenes/quai_final_scene.webp",
        music: "ambiance_quai_final",
        text: "Le quai est vide. Le bateau est amarré, personne ne charge. Sur le banc de pierre, un bloc de cire et une plaque de laiton attendent la page. L'eau monte le long des marches, lentement, comme si elle attendait aussi.",
        detailText: "Les cordages sont neufs. Une lanterne éteinte est posée dans le bateau, avec un seau et une rame. Aucun nom n'est peint sur la coque. Vous ne savez pas si quelqu'un reviendra chercher le bateau, ni si la marée le fera avant.",
        revisitDescriptions: [
          { requires_flags: ["derniere_maree_rester"], text: "La page scellée reste sur le banc. Le bateau est toujours amarré, et la marée continue de monter sans décider à votre place." },
          { requires_flags: ["derniere_maree_partir"], text: "Le banc est vide. La page est partie avec vous, et le bateau garde son seau, sa rame et sa lanterne éteinte." },
          { requires_flags: ["derniere_maree_revenir"], text: "La page attend sur le banc, scellée, avec un coin glissé sous la plaque de laiton. Le bateau est encore là." },
        ],
        hotspots: [
          {
            id: "sceau_veilleurs",
            name: "Le sceau des veilleurs",
            coords: { x: 42, y: 52, width: 20, height: 16 },
            on_click: {
              type: "give_item",
              item: "sceau_veilleurs",
              sets_flags: ["sceau_veilleurs_pris"],
              text: "La cire porte un motif simple : trois cercles reliés par une ligne. La plaque de laiton est plus vieille que le bloc. Vous ne savez pas si le motif vient de la famille ou du port.",
              journalText: "Le sceau du quai reprend trois cercles reliés. Le motif ressemble à celui des veilleurs, sans que rien ne prouve qui l'a fait graver.",
            },
          },
          {
            id: "bateau_amarre",
            name: "Le bateau amarré",
            coords: { x: 62, y: 42, width: 24, height: 22 },
            on_click: {
              type: "dialog",
              text: "Le bateau ne porte ni nom ni pavillon. Une rame, un seau, une lanterne éteinte. Il est prêt pour quelqu'un, sans dire pour qui.",
            },
          },
        ],
        metadata: {
          schemaVersion: 2,
          intention: "Proposer trois gestes de transmission également lisibles, sans hiérarchie morale.",
          pointOfView: "deuxieme_personne",
          tense: "present",
          tone: "revelation",
          tension: "climax",
          objective: "Décider ce que devient la page scellée",
          revealLevel: "climax",
          entryContext: "La plume conduit au quai où le bateau attend et où la marée remonte.",
          expectedEvolution: "Le joueur choisit entre garder la page sur l'île, l'emporter ou la laisser pour revenir; chaque geste est consigné.",
          exitHint: "Scellez la page, puis choisissez un des trois gestes.",
          character: "Le port, les veilleurs",
        },
        choices: [
          {
            // Les trois gestes partagent un identifiant : un seul peut être pris.
            id: "derniere_maree",
            text: "Rester et tenir la veille",
            action: "goto_map",
            once: true,
            requires_item: "sceau_veilleurs",
            requires_flags: ["sceau_veilleurs_pris"],
            hint: "Scellez la page avant de décider.",
            sets_flags: ["derniere_maree_choisie", "derniere_maree_rester"],
            consequenceText: "Vous reposez la page sur le banc, scellée. Le quai reste tenu. La page finale vous attend dans le journal.",
            journalText: "Ce que je choisis de raconter : je reste. La page scellée reste sur le banc, où quelqu'un pourra la lire.",
          },
          {
            id: "derniere_maree",
            text: "Partir avec la page",
            action: "goto_map",
            once: true,
            requires_item: "sceau_veilleurs",
            requires_flags: ["sceau_veilleurs_pris"],
            hint: "Scellez la page avant de décider.",
            sets_flags: ["derniere_maree_choisie", "derniere_maree_partir"],
            consequenceText: "Vous emportez la page scellée. Le quai reste derrière vous. La page finale vous attend dans le journal.",
            journalText: "Ce que je choisis de raconter : je pars avec la page. Je ne la garderai pas pour moi ; je la lirai à ceux qui voudront bien l'entendre.",
          },
          {
            id: "derniere_maree",
            text: "Laisser la page et revenir",
            action: "goto_map",
            once: true,
            requires_item: "sceau_veilleurs",
            requires_flags: ["sceau_veilleurs_pris"],
            hint: "Scellez la page avant de décider.",
            sets_flags: ["derniere_maree_choisie", "derniere_maree_revenir"],
            consequenceText: "Vous laissez la page au quai, scellée. Vous repartez en sachant ce que vous revenez chercher. La page finale vous attend dans le journal.",
            journalText: "Ce que je choisis de raconter : je laisse la page au quai, à l'intention de celle ou celui qui viendra. Je repars, mais je sais ce que je reviens chercher.",
          },
          { text: "Revenir à la carte", action: "goto_map" },
        ],
      },
    },
  ],

  // ------------------------------------------
  // OBJETS
  // ------------------------------------------
  items: [
    {
      id: "pelle",
      name: "Pelle rouillée",
      icon: "./assets/images/items/pelle.webp",
      description: "Une pelle robuste malgré la rouille. Son manche en frêne a traversé les décennies.",
      lore: "Une note attribuée à Étienne conseille d'emporter une pelle et une lampe. Celle-ci était sur la plage; rien n'indique qui l'a déposée là ni depuis quand elle y repose.",
      usable_in: ["plage"],
    },
    {
      id: "regle_cartographe",
      name: "Règle de cartographe",
      icon: "./assets/images/items/regle_cartographe.webp",
      description: "Une règle de laiton gravée de traits fins, qui a servi à tracer les cartes de l'île.",
      lore: "Elle porte les initiales É.L. et une date gravée à la main, illisible. Émile l'attribue à Marie sans pouvoir le prouver; c'est l'objet de famille le plus direct retrouvé dans l'atelier.",
      usable_in: [],
    },
    {
      id: "cle_rouillee",
      name: "Clé ornementée",
      icon: "./assets/images/items/cle_rouillee.webp",
      description: "Une clé ancienne en fer forgé, couverte de rouille mais structurellement intacte.",
      lore: "L'anneau porte les mots latins « Clavis veritatis », la clé de la vérité. Le motif végétal ressemble à celui des menhirs de la clairière; ce rapprochement suggère un lien, sans expliquer qui l'a voulu.",
      relatedClueIds: ["initiales_dechiffrees"],
      usable_in: ["foret"],
    },
    {
      id: "carte_montagne",
      name: "Carte de la montagne",
      icon: "./assets/images/items/carte_montagne.webp",
      description: "Un fragment de carte au trait précis, montrant le chemin jusqu'au sommet du crâne.",
      lore: "Le fragment indique un sentier qui rejoint le sommet en forme de crâne. Les corrections ressemblent à celles de la carte trouvée dans les papiers d'Étienne; rien ne date ce tracé ni ne confirme qu'il a parcouru toute la route.",
      relatedClueIds: ["fresque_observee", "pacte_etienne"],
      usable_in: ["montagne"],
    },
    {
      id: "medaillon",
      name: "Médaillon familial",
      icon: "./assets/images/items/medaillon.webp",
      description: "Un médaillon en or gravé aux initiales É.M., avec un portrait miniature à l'intérieur.",
      lore: "Le portrait miniature montre une femme que vous ne reconnaissez pas. Au revers, une gravure indique : « Pour Marie, avec tout mon amour. 1961. » Le médaillon relie un nom à une date; il ne précise pas le lien de Marie avec Étienne.",
      relatedClueIds: ["initiales_dechiffrees", "trace_marie"],
      usable_in: ["montagne"],
    },
    {
      id: "lanterne",
      name: "Lanterne de l'explorateur",
      icon: "./assets/images/items/lanterne.webp",
      description: "Une lanterne en laiton patiné, gravée des initiales É.M., encore fonctionnelle.",
      lore: "Les initiales É.M. sont gravées sur le laiton. Il reste de l'huile dans le réservoir, mais aucune date ne permet de savoir quand la lanterne a été remplie ni par qui.",
      relatedClueIds: ["fresque_observee"],
      usable_in: ["grotte"],
    },
    {
      id: "boussole",
      name: "Boussole de navigation",
      icon: "./assets/images/items/boussole.webp",
      description: "Une boussole en laiton de précision, parfaitement conservée malgré l'humidité tropicale.",
      lore: "La rose des vents est finement gravée. Près de la clairière, l'aiguille dévie vers la montagne; ailleurs, elle revient vers le nord. Vous ne savez pas encore si le mécanisme est magnétique ou s'il répond à un repère caché.",
      relatedClueIds: ["constellation_lue"],
    },
    {
      id: "corde",
      name: "Corde de chanvre",
      icon: "./assets/images/items/corde.webp",
      description: "Une solide corde de chanvre tressée, résistante malgré les années d'humidité.",
      lore: "La corde mesure une trentaine de mètres; ses extrémités portent des nœuds de chaise. Les fibres sont usées près d'un ancien point d'attache, mais rien ne permet d'identifier son précédent propriétaire.",
      relatedClueIds: ["pacte_etienne"],
      usable_in: ["clairiere"],
    },
    {
      id: "journal_pirate",
      name: "Journal de Grand-Père",
      icon: "./assets/images/items/journal_pirate.webp",
      description: "Le journal en cuir d'Étienne Moreau, retrouvé dans le village, avec un message pour vous.",
      lore: "Une page s'adresse à « mon enfant » et évoque le médaillon, la montagne et les ombres de la grotte. L'écriture ressemble à celle de la carte; la page n'est pas datée et ne donne pas le sort actuel d'Étienne.",
      relatedClueIds: ["ermite_rencontre", "lettre_marie", "pacte_etienne"],
    },
    {
      id: "livre_bord_1782",
      name: "Livre de bord de 1782",
      icon: "./assets/images/clues/livre_bord_1782.webp",
      description: "Un livre de bord gonflé par l'eau, retrouvé dans la cale basse de l'épave.",
      lore: "Les pages de 1782 décrivent une île absente des cartes et une cargaison de registres. Une note ajoutée plus tard, d'une autre main, explique la formule « Ne faites confiance qu'au sang » comme une règle de famille, pas comme une preuve de surnaturel. Une copie postérieure reprend la formule sans le nom du premier veilleur.",
      relatedClueIds: ["page_route_1782", "page_cargaison_1782", "page_marge_1782"],
      usable_in: ["chapelle_basse"],
    },
    {
      id: "page_derniere_maree",
      name: "Page de la dernière marée",
      icon: "./assets/images/items/page_derniere_maree.webp",
      description: "Une page de journal vierge, épaisse comme du parchemin, trouvée dans une boîte de laiton.",
      lore: "Une phrase imprimée promet qu'elle ne restera pas sur l'île. Rien n'indique qui l'a déposée là, ni si la marée l'a apportée ou seulement découverte.",
      usable_in: [],
    },
    {
      id: "plume_laiton",
      name: "Plume de laiton",
      icon: "./assets/images/items/plume_laiton.webp",
      description: "Une plume de laiton lourde, dont le réservoir garde une encre bleue séchée.",
      lore: "L'encre a la couleur du foulard attribué à Marie. La plume flottait sans couler dans la chapelle à sec; personne n'a expliqué pourquoi.",
      usable_in: [],
    },
    {
      id: "sceau_veilleurs",
      name: "Sceau des veilleurs",
      icon: "./assets/images/items/sceau_veilleurs.webp",
      description: "Un bloc de cire et une plaque de laiton gravée de trois cercles reliés.",
      lore: "Le motif rappelle celui des veilleurs, sans que rien ne prouve qui l'a fait graver. Il sert à fermer la page, pas à certifier ce qu'elle dit.",
      usable_in: [],
    },
  ],

  // ------------------------------------------
  // FINS
  // ------------------------------------------
  endings: [
    {
      id: "tresor_trouve",
      condition: {
        has_items: ["medaillon", "carte_montagne"],
        visited_zones: ["plage", "foret", "clairiere", "grotte", "village", "montagne"],
      },
      scene: {
        background: "./assets/images/scenes/tresor_detail.webp",
        title: "Le Trésor de l'Île",
        subtitle: "L'Héritage",
        text: "Au-delà de la porte, la roche s'ouvre sur une salle sèche, traversée de veines de cristal bleu. Il n'y a ni montagnes d'or ni coffres débordants. Des cartes roulées, des registres de navigation et des boîtes de métal occupent les étagères; sur chacune, une date, un nom, parfois une route barrée à l'encre. Le trésor ressemble moins à une fortune qu'à une mémoire qu'on a pris soin de mettre à l'abri.\n\nAu centre, une enveloppe de cuir ciré porte votre prénom, celui que votre grand-père employait dans ses lettres. Le papier a jauni, mais l'écriture reste ferme.\n\n« Mon enfant, si tu es arrivé jusqu'ici, tu as suivi des traces. Elles ne disent pas tout. Ce lieu n'est pas un héritage à posséder. Il garde les noms de celles et ceux qui ont protégé l'île, et les raisons pour lesquelles ils ont choisi le silence.\n\nJe ne peux pas te demander de me croire sur parole. Lis les registres. Compare les dates. Puis décide ce que tu feras de ce que tu as appris.\n\nÉtienne »\n\nVous relisez la dernière ligne. La lettre ne dit pas où est Étienne, ni s'il a survécu jusqu'à aujourd'hui. Elle ne transforme pas une hypothèse en preuve. Dehors, le jour baisse sur la côte; les cristaux gardent leur lueur, et le choix, lui, reste entre vos mains.",
      },
    },
    {
      id: "explorateur_complet",
      condition: {
        has_items: ["medaillon", "carte_montagne", "lanterne", "journal_pirate", "boussole"],
        visited_zones: ["plage", "interieur_epave", "foret", "clairiere", "grotte", "village", "montagne"],
        requires_flags: ["sequence_pierres", "ordre_lanternes"],
      },
      scene: {
        background: "./assets/images/scenes/tresor_bonus.webp",
        title: "L'Explorateur Accompli",
        subtitle: "Fin secrète : Les archives de l'île",
        text: "Vous avez parcouru l'île au-delà des pistes nécessaires. Dans les registres, les cartes annotées et les objets retrouvés, plusieurs détails se répondent enfin : des routes volontairement effacées, des noms recopiés à des années d'écart, la même marque au bord de pages qui n'auraient jamais dû se trouver ensemble. L'ensemble dessine une histoire cohérente, pas une réponse à toutes vos questions.\n\nRien ne prouve qu'Étienne ait vécu ici trente ans, ni qu'il ait dirigé seul la protection de l'île. Les dates et les écritures suggèrent plutôt plusieurs mains, plusieurs générations, et des choix dont les raisons ne sont pas toutes consignées. Vous notez les recoupements dans le journal, en séparant ce que vous avez vu de ce que vous en déduisez.\n\nSur une étagère, un carnet vierge attend près d'une plume sèche. Vous pourriez y inscrire une conclusion définitive. À la place, vous consignez les noms, les dates et les questions encore ouvertes, puis vous ajoutez votre propre témoignage, sans prétendre parler pour celles et ceux qui vous ont précédé.\n\nLa lumière baisse sur les cristaux bleus. Le carnet reste ouvert sur les noms, les dates et les questions; aucune réponse nouvelle ne vient des pierres.",
      },
    },
    {
    id: "depart_sans_tresor",
    condition: {
      has_items: [],
      visited_zones: ["montagne"],
    },
      scene: {
        background: "./assets/images/scenes/ending_departure.webp",
        title: "Un Autre Jour",
        subtitle: "Le Retour",
        text: "Vous vous arrêtez au sommet, face à la paroi. Le passage est là, mais vous choisissez de ne pas le franchir aujourd'hui. Le vent remonte du large et s'engouffre entre les rochers; vous restez un moment à écouter, sans chercher à y entendre une réponse.\n\nVous redescendez lentement. Les marques sur la pierre, les plantes accrochées aux fissures et les changements de lumière vous paraissent moins familiers qu'à l'aller. Vous avez des notes, des questions et assez d'indices pour savoir que votre décision n'efface pas ce que vous avez découvert.\n\nSur la plage, l'embarcation vous attend. Vous regardez une dernière fois la montagne en forme de crâne. Son profil ne vous promet rien; c'est vous qui déciderez si vous reviendrez, et pour quelle raison.\n\nVous prenez le large sans emporter de trésor. La traversée sera longue, mais cette fois, vous savez quelles questions vous accompagneront.",
      },
    },
    {
      id: "la_passeuse",
      condition: {
        has_items: ["livre_bord_1782"],
        visited_zones: ["epave_1782", "carre_capitaine", "chambre_cartes", "chapelle_basse"],
        requires_flags: ["serment_chapelle", "horloge_marees_reglee", "deux_serments"],
      },
      scene: {
        background: "./assets/images/scenes/chapelle_basse_scene.webp",
        title: "La Passeuse",
        subtitle: "Fin supplémentaire : Ce qui reste à transmettre",
        text: "Vous posez la main sur la dernière dalle. Derrière, ce n'est pas un trésor : une salle basse remplie de carnets, de cartes corrigées et de lettres sans destinataire. Sur le seuil, une lampe de laiton porte des initiales que rien ne permet d'attribuer avec certitude.\n\nLe livre de bord de 1782 dit seulement qu'Yves Le Goff a reçu la garde des archives. La note en marge ajoute que « le sang » n'est pas une pureté, mais le nom donné à ceux qui acceptent de porter ce qui reste. Vous comprenez que la transmission n'a jamais été un seul geste : chaque époque a protégé une part et confié l'autre.\n\nUne inscription au-dessus de la porte donne un nom à ce rôle : la Passeuse. Le mot ne dit rien de vous; il dit ce que vous faites. Vous n'emportez pas les registres. Vous laissez une page blanche dans le carnet, avec la date du jour et les questions encore ouvertes.\n\nDehors, la marée reprend la cale. La chapelle basse garde les noms; vous gardez la manière de les raconter.",
      },
    },
    {
      id: "le_dernier_veilleur",
      condition: {
        has_items: [],
        requires_flags: ["enigme_dates_resolue", "enigme_cachets_resolue", "acte_notoriete", "conservatrice_rencontree"],
      },
      scene: {
        background: "./assets/images/scenes/salle_audience_scene.webp",
        title: "Le Dernier Veilleur",
        subtitle: "Fin supplémentaire : la salle qui reste ouverte",
        text: "Vous ne signez aucune des trois chemises. Sur la feuille blanche, vous écrivez votre nom, la date du jour, puis six mots : « salle ouverte, copies accessibles, registre tenu ».\n\nHélène Vautier lit par-dessus votre épaule. Elle ne proteste pas. Elle demande qui ouvrira la salle les jours où vous serez absent. Vous répondez que vous ne savez pas encore, et que c'est pour cela que le registre restera visible : un veilleur seul n'est pas une institution.\n\nLa capitainerie vous accorde la petite salle de lecture, celle qui donne sur la cour. Elle contient trois tables, une lampe et les doubles des cartes. Vous n'y entrez pas comme propriétaire. Vous y entrez comme celui qui tient la porte ouverte et note qui entre.\n\nLe premier visiteur est l'homme du fond de l'audience. Il avait navigué avec Étienne, dit-il. Il ne demande pas à voir les originaux. Il demande à lire les noms inscrits dans la marge du portulan et il repart sans rien emporter.\n\nLe soir, vous rangez les copies, mais pas trop loin. Vous laissez sur la table l'inventaire de 1897, la copie de 1961 et le registre de 1986. Le carton B-14 reste à portée de main, avec ses incertitudes.\n\nVous n'avez pas résolu la question du père d'Émile, ni la destination d'Étienne. Vous n'avez pas prouvé que la famille avait raison contre le service, ni l'inverse. Vous avez seulement cessé de laisser la salle fermée.\n\nSur la porte, la plaque dit « salle de lecture ». En dessous, à la main, quelqu'un a écrit « veilleur ». Vous ne biffez pas le mot. Vous ajoutez une date et vous éteignez la lampe, en sachant qu'un autre viendra l'allumer.\n\nC'est peut-être cela, être le dernier veilleur : non pas le dernier de la lignée, mais celui après qui la veille n'a plus besoin d'un secret pour continuer.",
      },
    },
  ],
}

export const gameContent: GameContentPackage = {
  contentSchemaVersion: GAME_CONTENT_SCHEMA_VERSION,
  config: gameConfig,
  map: gameMap,
}
