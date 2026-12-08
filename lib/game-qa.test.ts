import { afterEach, describe, expect, it, vi } from "vitest"
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { gameMap, chapterObjectives, calculateChapter, journalCharacters, type Choice } from "./game-data"
import { contentRegistry, validateContentRegistry } from "./content-registry"
import { checkChoice, journalEventId, validateNarrativeGraph, validateNarrativeTransitions } from "./narrative-engine"
import { gameReducer, initialState, type GameState } from "./game-context"
import { assertStateInvariant, canEnterZone } from "./game-state/invariants"
import { selectResumeState } from "./game-state/selectors"
import { CURRENT_SCHEMA_VERSION, createFreshGameState, loadGameStateWithStatus, saveGameState } from "./storage-service"
import { createLocalStorageSaveRepository } from "./save-repository"
import { createPortableGameDataEnvelope, serializePortableGameData } from "./portable-data"
import { selectSceneNarrativeText } from "./scene-copy"

function state(overrides: Partial<GameState> = {}): GameState {
  return { ...initialState, ...overrides, gameStartTime: 1 }
}

function choice(overrides: Partial<Choice> = {}): Choice {
  return { id: "choice-test", text: "Continuer", action: "goto_map", ...overrides }
}

function authoredChoiceWithEffects() {
  for (const zone of gameMap.zones) {
    const narrativeChoice = zone.scene.choices.find((candidate) =>
      candidate.journalText && candidate.sets_flags?.length && !candidate.requires_item && !candidate.requires_flags?.length,
    )
    if (narrativeChoice) return { zoneId: zone.id, narrativeChoice }
  }
  throw new Error("Aucun choix narratif sans précondition n'a été trouvé")
}

function itemSourceZoneId(itemId: string) {
  const source = gameMap.zones.find((zone) =>
    zone.scene.items_found?.includes(itemId) ||
    zone.scene.hotspots?.some((hotspot) => [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use].some((action) => action?.type === "give_item" && action.item === itemId)),
  )
  if (!source) throw new Error(`Aucune source de l'objet ${itemId} n'a été trouvée`)
  return source.id
}

function activateAuthoredHotspot(state: GameState, zoneId: string, hotspotId: string) {
  const zone = gameMap.zones.find((candidate) => candidate.id === zoneId)
  const hotspot = zone?.scene.hotspots?.find((candidate) => candidate.id === hotspotId)
  if (!zone || !hotspot) throw new Error(`Hotspot ${hotspotId} introuvable dans ${zoneId}`)
  const requiredItemAvailable = !hotspot.required_item || state.inventory.includes(hotspot.required_item)
  const action = hotspot.required_item
    ? requiredItemAvailable ? hotspot.on_use : undefined
    : state.interactedHotspots.includes(hotspotId)
      ? hotspot.on_repeat_click
      : hotspot.on_first_click ?? hotspot.on_click
  if (!action) throw new Error(`Aucune action disponible pour ${hotspotId}`)
  let next: GameState = { ...state, currentZoneId: zoneId }
  next = gameReducer(next, { type: "INTERACT_HOTSPOT", payload: hotspotId })
  next = gameReducer(next, { type: "APPLY_HOTSPOT_ACTION", payload: { hotspotId, action } })
  if (action.type === "give_item" && action.item) next = gameReducer(next, { type: "ADD_ITEM", payload: action.item })
  return next
}

describe("registre et transitions narratives", () => {
  it("affiche une description de revisite seulement après la première visite et ses conditions", () => {
    const zone = gameMap.zones.find((candidate) => candidate.id === "foret")!
    const revisit = zone.scene.revisitDescriptions?.[0]
    expect(revisit).toBeDefined()
    expect(selectSceneNarrativeText(zone.scene, { visitCount: 1, flags: ["initiales_dechiffrees"], inventory: [] })).toBe(zone.scene.text)
    expect(selectSceneNarrativeText(zone.scene, { visitCount: 2, flags: [], inventory: [] })).toBe(zone.scene.text)
    expect(selectSceneNarrativeText(zone.scene, { visitCount: 2, flags: revisit?.requires_flags ?? [], inventory: [] })).toBe(revisit?.text)
  })

  it("privilégie la revisite dont les conditions décrivent le mieux l'état du joueur", () => {
    const zone = gameMap.zones.find((candidate) => candidate.id === "foret")!
    const scene = {
      ...zone.scene,
      revisitDescriptions: [
        { requires_flags: ["initiales_dechiffrees"], text: "Indice général" },
        { requires_flags: ["initiales_dechiffrees"], requires_items: ["medaillon"], text: "Indice contextualisé" },
      ],
    }

    expect(selectSceneNarrativeText(scene, {
      visitCount: 2,
      flags: ["initiales_dechiffrees"],
      inventory: ["medaillon"],
    })).toBe("Indice contextualisé")
  })

  it("fournit un détail et une revisite conditionnelle dans chaque scène", () => {
    for (const zone of gameMap.zones) {
      expect(zone.scene.detailText?.trim(), zone.id).toBeTruthy()
      expect(zone.scene.detailText!.length, zone.id).toBeLessThanOrEqual(1800)
      expect(zone.scene.revisitDescriptions?.length, zone.id).toBeGreaterThan(0)
    }
  })

  it("offre le sentier de gauche vers la clairière sans boucle sur la forêt", () => {
    const forest = gameMap.zones.find((zone) => zone.id === "foret")!
    expect(forest.scene.choices.some((choice) => choice.target === "foret")).toBe(false)
    const clearingPath = forest.scene.choices.find((choice) => choice.target === "clairiere")
    expect(clearingPath).toBeDefined()
    expect(clearingPath!.text).toContain("gauche")
  })

  it("ne résout pas les lanternes au simple examen des marques", () => {
    const cove = gameMap.zones.find((zone) => zone.id === "crique_lanternes")!
    const lanterns = cove.scene.hotspots!.find((hotspot) => hotspot.id === "lanternes_maree")!
    expect(lanterns.on_click?.sets_flags ?? []).not.toContain("ordre_lanternes")
    expect(lanterns.on_use?.sets_flags).toEqual(expect.arrayContaining(["ordre_lanternes", "marie_veille"]))
    expect(lanterns.on_use?.clueId).toBe("marie_veille")
  })

  it("relie le message de la bouteille à son indice éditorial", () => {
    const beach = gameMap.zones.find((zone) => zone.id === "plage")!
    const bottle = beach.scene.hotspots!.find((hotspot) => hotspot.id === "bouteille")!
    expect(bottle.on_click?.sets_flags).toContain("message_bouteille_lu")
    expect(bottle.on_click?.clueId).toBe("message_bouteille_lu")
  })

  it("distingue le foulard du sanctuaire de la photographie du village", () => {
    const sanctuary = gameMap.zones.find((zone) => zone.id === "sanctuaire")!
    const scarf = sanctuary.scene.hotspots!.find((hotspot) => hotspot.id === "foulard_bleu")!
    expect(scarf.on_click?.clueId).toBe("foulard_marie")
    expect(scarf.on_click?.sets_flags).toContain("foulard_marie")
    expect(scarf.on_click?.sets_flags ?? []).not.toContain("trace_marie")
    expect(scarf.on_repeat_click?.clueId).toBe("foulard_marie")
    const choice = sanctuary.scene.choices.find((candidate) => candidate.text === "Retourner au village avec le foulard")!
    expect(choice.requires_flags).toContain("foulard_marie")
    expect(choice.requires_flags ?? []).not.toContain("trace_marie")
  })

  it("révèle Marie par l'acte de naissance et adapte sa fiche", () => {
    const marie = journalCharacters.find((character) => character.id === "marie")!
    expect(marie.clueIds).toContain("acte_naissance_emile")
    expect(marie.clueIds).toContain("foulard_marie")
    expect(marie.variants?.some((variant) => variant.requires_flags.includes("acte_naissance_emile"))).toBe(true)
  })

  it("récompense les détails facultatifs sans modifier la progression", () => {
    for (const [zoneId, hotspotId] of [["plage", "coquillage_poli"], ["village", "banc_deplace"]]) {
      const initial = state({ currentZoneId: zoneId, discoveredZones: [zoneId], visitCount: { [zoneId]: 1 } })
      const result = activateAuthoredHotspot(initial, zoneId, hotspotId)
      expect(result.flags).toEqual(initial.flags)
      expect(result.inventory).toEqual(initial.inventory)
      expect(result.currentZoneId).toBe(initial.currentZoneId)
      expect(result.journalEntries.length).toBe(initial.journalEntries.length + 1)
    }
  })
  it("applique les invariants aux identifiants, chapitres et compteurs", () => {
    expect(() => assertStateInvariant(state())).not.toThrow()
    expect(() => assertStateInvariant(state({ flags: ["unknown-flag"] }))).toThrow("flags contient une référence inconnue")
    expect(() => assertStateInvariant(state({ chapterId: "chapitre-inconnu" as GameState["chapterId"] }))).toThrow("chapitre inconnu")
    expect(() => assertStateInvariant(state({ volume: Number.NaN }))).toThrow("volume hors limites")
    expect(() => assertStateInvariant(state({ visitCount: { plage: -1 } }))).toThrow("compteur de visite")
    expect(() => assertStateInvariant(state({ gameCompleted: true }))).toThrow("partie terminée incohérente")
    expect(() => assertStateInvariant(state({ gameCompleted: true, completedEndingId: "depart_sans_tresor" }))).toThrow("fin terminée absente de l'historique")
  })

  it("garde les scènes principales concises et réserve le tracé détaillé au journal", () => {
    for (const zone of gameMap.zones) {
      expect(zone.scene.text.length, zone.id).toBeLessThanOrEqual(240)
    }

    const beach = gameMap.zones.find((zone) => zone.id === "plage")!
    expect(beach.scene.text).not.toContain("Quelque part sur cette île se cache")

    const cave = gameMap.zones.find((zone) => zone.id === "grotte")!
    const fresco = cave.scene.hotspots!.find((hotspot) => hotspot.id === "fresque")!.on_click!
    if (fresco.type !== "dialog") throw new Error("La fresque doit présenter son indice dans un dialogue")
    expect(fresco.text).not.toContain("plage, forêt, clairière, grotte, village")
    expect(fresco.journalText).toContain("plage, forêt, clairière, grotte, village")

    const routeChoice = cave.scene.choices.find((candidate) => candidate.requires_flags?.includes("fresque_observee"))!
    expect(routeChoice.journalText).not.toContain("plage, forêt, clairière")
    expect(routeChoice.consequenceText).not.toContain("plage, forêt, clairière")
    expect(cave.journal_entry).not.toContain("Je t'attendrai là-haut")

    const journalItem = gameMap.items.find((item) => item.id === "journal_pirate")!
    expect(journalItem.lore).not.toContain("Si tu lis ces lignes")
  })

  it("garde les observations du village et de la crique distinctes des conclusions", () => {
    const village = gameMap.zones.find((zone) => zone.id === "village")!
    expect(village.journal_entry).not.toContain("passé ici l'an dernier")
    expect(village.journal_entry).not.toContain("moins de dix ans")

    const anchors = gameMap.zones.find((zone) => zone.id === "ancres")!
    expect(anchors.journal_entry).not.toContain("préparé sa propre disparition")
    expect(anchors.journal_entry).not.toContain("sans date de retour")
  })

  it("ne propose pas une reprise sans progression réelle", () => {
    expect(selectResumeState(initialState).available).toBe(false)
    expect(selectResumeState(state({ playerName: "Ariane" })).available).toBe(true)
    expect(selectResumeState(state({ currentZoneId: "plage" })).available).toBe(true)
    expect(selectResumeState(state({ currentZoneId: "foret" })).label).toContain("Forêt Maudite")
  })

  it("n'autorise que les destinations connues et déverrouillées", () => {
    expect(canEnterZone(state({ unlockedZones: ["plage"] }), "plage")).toBe(true)
    expect(canEnterZone(state({ unlockedZones: ["plage"] }), "montagne")).toBe(false)
    expect(canEnterZone(state(), "zone-inconnue")).toBe(false)
  })

  it("refuse les choix absents ou dont les préconditions ne sont pas satisfaites", () => {
    const village = gameMap.zones.find((zone) => zone.id === "village")!
    const gatedChoice = village.scene.choices.find((candidate) => candidate.requires_flags?.length)!
    const initial = state({ currentZoneId: "village", flags: [], inventory: [] })
    const blocked = gameReducer(initial, { type: "APPLY_CHOICE", payload: gatedChoice })
    expect(blocked.choiceHistory).toEqual([])
    expect(blocked.flags).toEqual([])
    expect(blocked.notificationText).toBeTruthy()
    const forged = gameReducer(initial, { type: "APPLY_CHOICE", payload: choice({ sets_flags: ["secret_montagne"] }) })
    expect(forged.flags).toEqual([])
    expect(forged.notificationText).toContain("pas disponible")
  })

  it("refuse un choix dont la zone cible exige un objet non possédé", () => {
    const village = gameMap.zones.find((zone) => zone.id === "village")!
    const mountainChoice = village.scene.choices.find((candidate) => candidate.target === "montagne")!
    const result = checkChoice(mountainChoice, {
      inventory: ["medaillon"],
      flags: [],
      discoveredZones: ["village"],
      choiceHistory: [],
      currentZoneId: "village",
    }, gameMap)
    expect(result.allowed).toBe(false)
    expect(result.reason).toContain("Carte de la montagne")
  })

  it("acquiert la preuve lorsque la fresque est réellement observée", () => {
    const grotto = gameMap.zones.find((zone) => zone.id === "grotte")!
    const fresco = grotto.scene.hotspots!.find((hotspot) => hotspot.id === "fresque")!
    const next = gameReducer(state({ currentZoneId: "grotte" }), {
      type: "APPLY_HOTSPOT_ACTION",
      payload: { hotspotId: fresco.id, action: fresco.on_click! },
    })
    expect(next.flags).toContain("fresque_observee")
    expect(next.cluesFound).toContain("fresque_observee")
  })

  it("refuse une action de hotspot non issue de la scène active", () => {
    const initial = state({ currentZoneId: "village" })
    const forged = gameReducer(initial, {
      type: "APPLY_HOTSPOT_ACTION",
      payload: { hotspotId: "hotspot-inconnu", action: { type: "dialog", text: "faux", sets_flags: ["secret_montagne"] } },
    })
    expect(forged.flags).toEqual([])
    expect(forged.notificationText).toContain("pas disponible")
  })

  it("valide tout le contenu livré", () => {
    expect(validateContentRegistry()).toEqual([])
    expect(contentRegistry.chapters).toEqual(Object.keys(chapterObjectives))
  })

  it("rejette les transitions impossibles", () => {
    expect(checkChoice(choice({ requires_item: "compas" }), {
      inventory: [], flags: [], discoveredZones: [], choiceHistory: [], currentZoneId: null,
    }, gameMap).allowed).toBe(false)
    expect(checkChoice(choice({ action: "goto_zone", target: "zone-inconnue" }), {
      inventory: [], flags: [], discoveredZones: [], choiceHistory: [], currentZoneId: null,
    }, gameMap).allowed).toBe(false)
    expect(validateNarrativeTransitions(gameMap)).toEqual([])
    expect(validateNarrativeGraph(gameMap)).toEqual([])
  })

  it("produit des identifiants de journal stables", () => {
    expect(journalEventId("choice", "ouvrir-porte")).toBe("choice:ouvrir-porte")
    expect(journalEventId("puzzle", "crypte")).toBe("puzzle:crypte")
  })
})

describe("reducer et parcours Actes I à III", () => {
  it("rend la motivation choisie immédiatement visible", () => {
    const next = gameReducer(state(), {
      type: "SET_PLAYER_PROFILE",
      payload: { name: "Marie", motivation: "heritage" },
    })
    expect(next.playerName).toBe("Marie")
    expect(next.motivation).toBe("heritage")
    expect(next.notificationText).toContain("préserver l'héritage")
  })

  it("fait varier la première réponse d'Anselmo selon la motivation", () => {
    const opening = "Ah, tu es donc venu, enfant de Moreau..."
    const variants = [
      { motivation: "heritage" as const, expected: "ce que ta famille t'a transmis" },
      { motivation: "aventure" as const, expected: "goût du large" },
      { motivation: "verite" as const, expected: "la vérité que tu veux" },
    ]
    for (const { motivation, expected } of variants) {
      const result = gameReducer(state({ motivation }), { type: "SHOW_DIALOG", payload: opening })
      expect(result.dialogText).toContain(expected)
    }
  })

  it("produit un état déterministe avec une horloge injectée", () => {
    const { zoneId, narrativeChoice } = authoredChoiceWithEffects()
    const initial = state({ currentZoneId: zoneId })
    const action = { type: "APPLY_CHOICE" as const, payload: narrativeChoice }
    const first = gameReducer(initial, action, () => 123456)
    const second = gameReducer(initial, action, () => 123456)
    expect(first).toEqual(second)
    expect(first.journalEntries.find((entry) => entry.text === narrativeChoice.journalText)?.timestamp).toBe(123456)
  })

  it("enregistre les effets d'un choix réellement présent dans la scène", () => {
    const { zoneId, narrativeChoice } = authoredChoiceWithEffects()
    const initial = state({ currentZoneId: zoneId })
    const next = gameReducer(initial, { type: "APPLY_CHOICE", payload: narrativeChoice })
    expect(next.flags).toEqual(expect.arrayContaining(narrativeChoice.sets_flags ?? []))
    if (narrativeChoice.clueId) expect(next.cluesFound).toContain(narrativeChoice.clueId)
    expect(next.choiceHistory).toContain(narrativeChoice.id ?? narrativeChoice.text)
    expect(next.journalEntries.some((entry) => entry.text === narrativeChoice.journalText)).toBe(true)
    expect(next.lastNarrativeEvent).toBe(`choice:${narrativeChoice.id ?? narrativeChoice.text}`)
    expect(next.notificationText).toBe(narrativeChoice.consequenceText ?? initial.notificationText)
  })

  it("fait progresser les actes de façon déterministe", () => {
    const actI = gameReducer(state(), { type: "NAVIGATE_TO_ZONE", payload: "plage" })
    const actII = gameReducer(actI, { type: "NAVIGATE_TO_ZONE", payload: "foret" })
    const actIII = gameReducer({ ...actII, flags: ["temple_revele"] }, { type: "SET_FLAG", payload: "temple_revele" })
    expect(actI.chapterId).toBe("arrivee")
    expect(actII.chapterId).not.toBe("arrivee")
    expect(actIII.chapterId).not.toBe("arrivee")
    expect(calculateChapter({ discoveredZones: ["foret"], inventory: [], flags: [], gameCompleted: false })).toBe("traces")
    expect(calculateChapter({ discoveredZones: ["grotte"], inventory: [], flags: [], gameCompleted: false })).toBe("coeur")
    expect(calculateChapter({ discoveredZones: [], inventory: ["journal_pirate"], flags: [], gameCompleted: false })).toBe("arrivee")
    expect(calculateChapter({
      discoveredZones: ["grotte", "village"],
      inventory: ["journal_pirate"],
      flags: ["fresque_observee"],
      gameCompleted: false,
    })).toBe("verite")
    expect(calculateChapter({
      discoveredZones: ["village"],
      inventory: ["journal_pirate"],
      flags: [],
      gameCompleted: false,
    })).toBe("arrivee")
  })

  it("borne le volume et ignore les valeurs non finies", () => {
    const initial = state({ volume: 0.7 })
    expect(gameReducer(initial, { type: "SET_VOLUME", payload: -2 }).volume).toBe(0)
    expect(gameReducer(initial, { type: "SET_VOLUME", payload: 2 }).volume).toBe(1)
    expect(gameReducer(initial, { type: "SET_VOLUME", payload: 0.42 }).volume).toBe(0.42)
    expect(gameReducer(initial, { type: "SET_VOLUME", payload: Number.NaN }).volume).toBe(0.7)
    expect(gameReducer(initial, { type: "SET_VOLUME", payload: Number.POSITIVE_INFINITY }).volume).toBe(0.7)
  })

  it("refuse une destination inconnue ou verrouillée sans muter la progression", () => {
    const initial = state({ unlockedZones: ["plage"] })
    const unknown = gameReducer(initial, { type: "NAVIGATE_TO_ZONE", payload: "zone_inexistante" })
    expect(unknown.view).toBe(initial.view)
    expect(unknown.currentZoneId).toBe(initial.currentZoneId)
    const locked = gameReducer(initial, { type: "NAVIGATE_TO_ZONE", payload: "montagne" })
    expect(locked.view).toBe(initial.view)
    expect(locked.discoveredZones).toEqual(initial.discoveredZones)
    expect(locked.notificationText).toContain("inaccessible")
  })

  it("autorise les destinations internes explicitement reliées à la scène", () => {
    const initial = state({ currentZoneId: "plage", unlockedZones: ["plage"] })
    const interior = gameReducer(initial, { type: "NAVIGATE_TO_ZONE", payload: "interieur_epave" })
    expect(interior.currentZoneId).toBe("interieur_epave")
    expect(interior.unlockedZones).toContain("interieur_epave")
    const unrelated = gameReducer(initial, { type: "NAVIGATE_TO_ZONE", payload: "montagne" })
    expect(unrelated.currentZoneId).toBe("plage")
    expect(unrelated.notificationText).toContain("inaccessible")
  })

  it("ajoute le contexte des objets trouvés au journal", () => {
    const beach = gameReducer(state(), { type: "NAVIGATE_TO_ZONE", payload: "plage" })
    const next = activateAuthoredHotspot(beach, "plage", "pelle_rouillee")
    const entry = next.journalEntries.find((candidate) => candidate.itemId === "pelle")
    expect(next.inventory).toContain("pelle")
    expect(entry?.text.toLowerCase()).toContain("pelle")
    expect(entry?.category).toBe("objet")
  })

  it("termine un parcours canonique avec les vrais objets, hotspots et destinations", () => {
    let current = gameReducer(state(), { type: "NAVIGATE_TO_ZONE", payload: "plage" })
    current = activateAuthoredHotspot(current, "plage", "pelle_rouillee")
    expect(current.inventory).toContain("pelle")
    current = activateAuthoredHotspot(current, "plage", "coffre_sable")
    expect(current.inventory).toContain("carte_montagne")
    current = gameReducer(current, { type: "NAVIGATE_TO_ZONE", payload: "interieur_epave" })
    current = activateAuthoredHotspot(current, "interieur_epave", "caisse")
    expect(current.inventory).toContain("cle_rouillee")
    current = gameReducer(current, { type: "NAVIGATE_TO_ZONE", payload: "foret" })
    current = activateAuthoredHotspot(current, "foret", "lanterne_boue")
    expect(current.inventory).toContain("lanterne")
    current = activateAuthoredHotspot(current, "foret", "arbre_grave")
    current = activateAuthoredHotspot(current, "foret", "arbre_creux")
    expect(current.inventory).toContain("medaillon")
    current = gameReducer(current, { type: "NAVIGATE_TO_ZONE", payload: "clairiere" })
    current = activateAuthoredHotspot(current, "clairiere", "corde_menhir")
    expect(current.inventory).toContain("corde")
    current = gameReducer(current, { type: "NAVIGATE_TO_ZONE", payload: "grotte" })
    current = activateAuthoredHotspot(current, "grotte", "fresque")
    current = gameReducer(current, { type: "NAVIGATE_TO_ZONE", payload: "village" })
    current = gameReducer(current, { type: "NAVIGATE_TO_ZONE", payload: "montagne" })
    const ending = gameReducer(current, { type: "NAVIGATE_TO_ENDING", payload: "tresor_trouve" })
    expect(ending.endingId).toBe("tresor_trouve")
    expect(ending.gameCompleted).toBe(true)
    expect(ending.flags).toEqual(expect.arrayContaining(["initiales_dechiffrees", "fresque_observee"]))
    expect(ending.flags).not.toContain("secret_montagne")
  })

  it("propose les deux issues face à Anselmo uniquement après la rencontre", () => {
    const forest = gameMap.zones.find((zone) => zone.id === "foret")!
    const clearing = gameMap.zones.find((zone) => zone.id === "clairiere")!
    expect(forest.scene.choices.some((candidate) => candidate.sets_flags?.includes("anselmo_confronte") || candidate.sets_flags?.includes("anselmo_prudent"))).toBe(false)
    const encounter = activateAuthoredHotspot(state({ currentZoneId: "clairiere" }), "clairiere", "vieil_homme")
    expect(encounter.flags).toContain("ermite_rencontre")
    expect(encounter.journalEntries.some((entry) => entry.text.includes("Anselmo dit avoir connu Étienne"))).toBe(true)
    for (const flag of ["anselmo_confronte", "anselmo_prudent"]) {
      const branch = clearing.scene.choices.find((candidate) => candidate.sets_flags?.includes(flag))!
      expect(branch.requires_flags).toContain("ermite_rencontre")
      expect(checkChoice(branch, { inventory: [], flags: [], discoveredZones: [], choiceHistory: [], currentZoneId: "clairiere" }, gameMap).allowed).toBe(false)
      const initial = state({
        currentZoneId: "clairiere",
        unlockedZones: ["plage", "foret", "clairiere", "village"],
        discoveredZones: ["foret", "clairiere"],
        inventory: branch.requires_item ? [branch.requires_item] : [],
        flags: branch.requires_flags ?? [],
      })
      const decided = gameReducer(initial, { type: "APPLY_CHOICE", payload: branch })
      expect(decided.flags).toContain(flag)
      expect(decided.flags).toContain("confiance_ermite")
      expect(checkChoice(branch, {
        inventory: initial.inventory,
        flags: initial.flags,
        discoveredZones: initial.discoveredZones,
        choiceHistory: [branch.text],
        currentZoneId: "clairiere",
      }, gameMap).allowed).toBe(false)
      expect(decided.journalEntries.some((entry) => entry.text === branch.journalText)).toBe(true)
      const destination = gameReducer(decided, { type: "NAVIGATE_TO_ZONE", payload: branch.target! })
      expect(destination.currentZoneId).toBe(branch.target)
    }
  })

  it("journalise la fausse piste et permet de reprendre le bon chemin", () => {
    const cave = gameMap.zones.find((zone) => zone.id === "grotte")!
    const falseTrail = cave.scene.choices.find((candidate) => candidate.sets_flags?.includes("fausse_piste_grotte"))!
    const initial = state({
      currentZoneId: "grotte",
      inventory: ["lanterne"],
      unlockedZones: ["plage", "foret", "clairiere", "grotte", "village"],
      discoveredZones: ["grotte"],
      flags: falseTrail.requires_flags ?? [],
    })
    const misled = gameReducer(initial, { type: "APPLY_CHOICE", payload: falseTrail })
    expect(misled.flags).toContain("fausse_piste_grotte")
    expect(misled.journalEntries.some((entry) => entry.text === falseTrail.journalText)).toBe(true)
    const returned = gameReducer(misled, { type: "NAVIGATE_TO_ZONE", payload: falseTrail.target! })
    expect(returned.currentZoneId).toBe("village")
    const observed = activateAuthoredHotspot({ ...returned, currentZoneId: "grotte" }, "grotte", "fresque")
    const resumed = gameReducer(observed, {
      type: "APPLY_CHOICE",
      payload: cave.scene.choices.find((candidate) => candidate.requires_flags?.includes("fresque_observee"))!,
    })
    expect(resumed.flags).toContain("fausse_piste_grotte")
    expect(resumed.flags).toContain("fresque_observee")
  })

  it("rétrograde une fin trésor sans preuves convergentes", () => {
    const next = gameReducer(state({ currentZoneId: "montagne", inventory: ["medaillon"], unlockedZones: ["plage", "foret", "clairiere", "village", "montagne"], discoveredZones: ["montagne"], flags: ["medaillon_trouve"], endingId: null }), {
      type: "NAVIGATE_TO_ENDING",
      payload: "tresor_trouve",
    })
    expect(next.endingId).toBe("depart_sans_tresor")
    expect(next.gameCompleted).toBe(true)
  })

  it("conserve une fin trésor quand les preuves sont convergentes", () => {
    const next = gameReducer(state({
      currentZoneId: "montagne",
      inventory: ["medaillon", "carte_montagne"],
      unlockedZones: ["plage", "foret", "clairiere", "village", "montagne"],
      discoveredZones: ["plage", "foret", "clairiere", "grotte", "village", "montagne"],
      flags: ["fresque_observee", "initiales_dechiffrees"],
    }), {
      type: "NAVIGATE_TO_ENDING",
      payload: "tresor_trouve",
    })
    expect(next.endingId).toBe("tresor_trouve")
  })

  it("réserve la fin d'explorateur accompli aux deux énigmes facultatives", () => {
    const base = state({
      currentZoneId: "montagne",
      inventory: ["medaillon", "carte_montagne", "lanterne", "journal_pirate", "boussole"],
      unlockedZones: ["plage", "foret", "clairiere", "village", "grotte", "montagne"],
      discoveredZones: ["plage", "interieur_epave", "foret", "clairiere", "grotte", "village", "montagne"],
      flags: ["fresque_observee", "initiales_dechiffrees"],
    })
    const withoutPuzzles = gameReducer(base, { type: "NAVIGATE_TO_ENDING", payload: "tresor_trouve" })
    expect(withoutPuzzles.endingId).toBe("tresor_trouve")
    const withPuzzles = gameReducer({
      ...base,
      flags: [...base.flags, "sequence_pierres", "ordre_lanternes"],
    }, { type: "NAVIGATE_TO_ENDING", payload: "tresor_trouve" })
    expect(withPuzzles.endingId).toBe("explorateur_complet")
  })

  it("fait produire la preuve de la fresque par son hotspot canonique", () => {
    const cave = gameMap.zones.find((zone) => zone.id === "grotte")
    const fresco = cave?.scene.hotspots?.find((hotspot) => hotspot.id === "fresque")
    expect(fresco?.on_click).toBeDefined()
    const current = state({ currentZoneId: "grotte", discoveredZones: ["grotte"] })
    const revealed = gameReducer(current, {
      type: "APPLY_HOTSPOT_ACTION",
      payload: { hotspotId: "fresque", action: fresco!.on_click! },
    })
    expect(revealed.flags).toContain("fresque_observee")
    expect(revealed.cluesFound).toContain("fresque_observee")
    expect(revealed.journalEntries.some((entry) => entry.id.includes("hotspot_fresque"))).toBe(true)
  })

  it("le disque de l'observatoire est la seule source de résolution de sa piste", () => {
    const observatory = gameMap.zones.find((zone) => zone.id === "observatoire")!
    const notebookChoice = observatory.scene.choices.find((candidate) => candidate.text === "Inscrire la constellation dans le journal")!
    expect(notebookChoice.sets_flags ?? []).not.toContain("constellation_lue")
    expect(notebookChoice.requires_flags).toContain("constellation_lue")
    expect(checkChoice(notebookChoice, { inventory: [], flags: [], discoveredZones: [], choiceHistory: [], currentZoneId: "observatoire" }, gameMap).allowed).toBe(false)

    const solved = activateAuthoredHotspot(state({ currentZoneId: "observatoire" }), "observatoire", "disque_marees")
    expect(solved.flags).toContain("constellation_lue")
    expect(solved.journalEntries.some((entry) => entry.text.includes("constellation du Serpent"))).toBe(true)
    expect(checkChoice(notebookChoice, {
      inventory: solved.inventory,
      flags: solved.flags,
      discoveredZones: solved.discoveredZones,
      choiceHistory: solved.choiceHistory,
      currentZoneId: "observatoire",
    }, gameMap).allowed).toBe(true)
  })

  it("refuse d'utiliser le hotspot final sans son médaillon", () => {
    const mountain = gameMap.zones.find((zone) => zone.id === "montagne")
    const entrance = mountain?.scene.hotspots?.find((hotspot) => hotspot.id === "entree_secrete")
    expect(entrance?.on_use).toBeDefined()
    const current = state({ currentZoneId: "montagne", discoveredZones: ["montagne"] })
    const blocked = gameReducer(current, {
      type: "APPLY_HOTSPOT_ACTION",
      payload: { hotspotId: "entree_secrete", action: entrance!.on_use! },
    })
    expect(blocked.flags).toEqual(current.flags)
    expect(blocked.notificationText?.toLowerCase()).toContain("médaillon")
  })

  it("expose les trois phases du climax montagne sans soft-lock", () => {
    const mountain = gameMap.zones.find((zone) => zone.id === "montagne")
    const hotspotIds = mountain?.scene.hotspots?.map((hotspot) => hotspot.id) ?? []
    expect(hotspotIds).toEqual(expect.arrayContaining(["approche_crane", "cristaux_bleus", "entree_secrete"]))
    expect(mountain?.scene.choices.some((choice) => choice.target === "village")).toBe(true)
  })

  it("couvre un parcours prudent avec reprise après rechargement", () => {
    let current = state({
      motivation: "verite",
      currentZoneId: "montagne",
      inventory: ["medaillon", "carte_montagne"],
      unlockedZones: ["plage", "foret", "clairiere", "village", "montagne"],
      discoveredZones: ["plage", "foret", "clairiere", "grotte", "village", "montagne"],
    })
    current = gameReducer(current, { type: "SET_FLAG", payload: "initiales_dechiffrees" })
    current = gameReducer(current, { type: "SET_FLAG", payload: "anselmo_prudent" })
    current = gameReducer(current, { type: "SET_FLAG", payload: "fresque_observee" })
    current = gameReducer(current, { type: "NAVIGATE_TO_ZONE", payload: "montagne" })
    const serialized = JSON.parse(JSON.stringify(current)) as GameState
    const resumed = gameReducer(serialized, { type: "NAVIGATE_TO_ENDING", payload: "tresor_trouve" })
    expect(resumed.endingId).toBe("tresor_trouve")
    expect(resumed.flags).toContain("anselmo_prudent")
  })

  it("consomme réellement le médaillon offert et permet la fin compassion", () => {
    const mountain = gameMap.zones.find((zone) => zone.id === "montagne")!
    const offering = mountain.scene.choices.find((candidate) => candidate.text.includes("offrande"))!
    const initial = state({
      currentZoneId: "montagne",
      inventory: ["medaillon"],
      unlockedZones: ["plage", "foret", "clairiere", "village", "montagne"],
      discoveredZones: ["montagne"],
    })
    const offered = gameReducer(initial, { type: "APPLY_CHOICE", payload: offering })
    expect(offered.inventory).not.toContain("medaillon")
    expect(offered.flags).toContain("choix_compassion")
    const ended = gameReducer(offered, { type: "NAVIGATE_TO_ENDING", payload: "depart_sans_tresor" })
    expect(ended.gameCompleted).toBe(true)
    const replay = gameReducer(ended, { type: "RESET_GAME" })
    expect(replay.gameCompleted).toBe(false)
    expect(replay.flags).toEqual([])
    expect(replay.endingId).toBeNull()
    expect(replay.endingHistory).toContain("depart_sans_tresor")
  })

  it("refuse de déclencher une fin depuis la carte ou le titre", () => {
    const detached = gameReducer(state({ inventory: ["medaillon"], discoveredZones: ["montagne"] }), {
      type: "NAVIGATE_TO_ENDING",
      payload: "depart_sans_tresor",
    })
    expect(detached.gameCompleted).toBe(false)
    expect(detached.notificationText).toContain("hors d'une scène")
  })

  it("ignore les mutations vers des objets, flags et fins inconnus", () => {
    const initial = state()
    const unknownItem = gameReducer(initial, { type: "ADD_ITEM", payload: "objet-fantome" })
    expect(unknownItem.inventory).toEqual([])
    const unknownFlag = gameReducer(initial, { type: "SET_FLAG", payload: "flag-fantome" })
    expect(unknownFlag.flags).toEqual([])
    const unknownEnding = gameReducer(initial, { type: "NAVIGATE_TO_ENDING", payload: "fin-fantome" })
    expect(unknownEnding.gameCompleted).toBe(false)
  })

  it("préserve l'idempotence des actions répétées", () => {
    const actions = [
      { type: "ADD_ITEM" as const, payload: "pelle" },
      { type: "SET_FLAG" as const, payload: "fresque_observee" },
      { type: "ADD_CLUE" as const, payload: "test_clue" },
      { type: "RECORD_CHOICE" as const, payload: "test_choice" },
    ]
    for (const action of actions) {
      const initial = state(action.type === "ADD_ITEM" ? { currentZoneId: itemSourceZoneId("pelle") } : {})
      const once = gameReducer(initial, action)
      const twice = gameReducer(once, action)
      expect(twice).toEqual(once)
    }
  })

  it("alimente le journal une seule fois pour un choix répété", () => {
    const { zoneId, narrativeChoice } = authoredChoiceWithEffects()
    const action = { type: "APPLY_CHOICE" as const, payload: narrativeChoice }
    const once = gameReducer(state({ currentZoneId: zoneId }), action)
    const twice = gameReducer(once, action)
    const entryId = `choice_${narrativeChoice.id ?? narrativeChoice.text}`
    expect(twice.journalEntries.filter((entry) => entry.id === entryId)).toHaveLength(1)
  })
})

describe("migrations et sauvegarde corrompue", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("récupère une sauvegarde JSON corrompue sans bloquer le jeu", () => {
    const removeItem = vi.fn()
    vi.stubGlobal("window", { localStorage: { getItem: () => "{not-json", removeItem } })
    const result = loadGameStateWithStatus()
    expect(result.status).toBe("recovering")
    expect(result.state.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
    expect(result.state.currentView).toBe("title")
    expect(removeItem).toHaveBeenCalled()
  })

  it("migre les entrées legacy vers des catégories de journal", () => {
    const legacy = JSON.stringify({ schemaVersion: 4, journalEntries: [{ id: "legacy", text: "Indice ancien", timestamp: 1 }] })
    vi.stubGlobal("window", { localStorage: { getItem: () => legacy, removeItem: vi.fn() } })
    const result = loadGameStateWithStatus()
    expect(result.state.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
    expect(result.state.journalEntries[0].category).toBe("indice")
    expect(result.state.journalEntries[0].status).toBe("revele")
  })

  it("conserve les fins découvertes après sauvegarde et rechargement", () => {
    const values = new Map<string, string>()
    vi.stubGlobal("window", { localStorage: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) } })
    saveGameState({ ...createFreshGameState(), endingHistory: ["depart_sans_tresor"] })
    const loaded = loadGameStateWithStatus()
    expect(loaded.state.endingHistory).toEqual(["depart_sans_tresor"])
  })

  it("utilise un dépôt injecté sans coupler le service à localStorage", () => {
    const values = new Map<string, string>()
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    }
    const repository = createLocalStorageSaveRepository(() => storage)

    saveGameState({ ...createFreshGameState(), endingHistory: ["depart_sans_tresor"] }, repository)

    expect(loadGameStateWithStatus(repository).state.endingHistory).toEqual(["depart_sans_tresor"])
  })

  it("définit une enveloppe portable versionnée et sérialise de façon déterministe", () => {
    const state = createFreshGameState()
    const reorderedState = Object.fromEntries(Object.entries(state).reverse()) as typeof state
    const envelope = createPortableGameDataEnvelope(state)

    expect(envelope).toMatchObject({
      format: "ile-aux-secrets-save",
      envelopeVersion: 1,
      content: { schemaVersion: 2, legacyItemAliases: { compas: "boussole" } },
      playerState: { schemaVersion: CURRENT_SCHEMA_VERSION },
    })
    expect(envelope.content.identifiers.scenes).toEqual([...envelope.content.identifiers.scenes].sort())
    expect(serializePortableGameData(state)).toBe(serializePortableGameData(reorderedState))
  })

  it("normalise une sauvegarde legacy partielle", () => {
    const legacy = JSON.stringify({ schemaVersion: 1, currentView: "scene", inventory: ["cle"], volume: 4 })
    vi.stubGlobal("window", { localStorage: { getItem: () => legacy, removeItem: vi.fn() } })
    const result = loadGameStateWithStatus()
    expect(result.status).toBe("ready")
    expect(result.state.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
    expect(result.state.inventory).toEqual(["cle_rouillee"])
    expect(result.state.flags).toEqual([])
    expect(result.state.volume).toBe(1)
  })

  it("recalcule le chapitre au chargement au lieu de faire confiance au libellé sauvegardé", () => {
    const saved = {
      ...createFreshGameState(),
      currentView: "scene" as const,
      currentZone: "foret",
      discoveredZones: ["foret"],
      unlockedZones: ["plage", "foret"],
      chapterId: "verite",
    }
    const loaded = gameReducer(initialState, { type: "LOAD_STATE", payload: { state: saved, status: "ready" } })
    expect(loaded.chapterId).toBe("traces")
  })

  it("répare les identifiants, le parcours et la fin d'une sauvegarde manipulée", () => {
    const legacy = JSON.stringify({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      currentView: "scene",
      currentZone: "zone-inconnue",
      discoveredZones: ["plage", "zone-inconnue"],
      inventory: ["compas", "carte", "objet-inconnu"],
      interactedHotspots: ["fresque", "hotspot-inconnu"],
      visitCount: { plage: 2, "zone-inconnue": 99 },
      cluesFound: ["fresque_observee", "indice-inconnu"],
      flags: ["message_bouteille_lu", "flag-inconnu"],
      endingHistory: ["depart_sans_tresor", "ending-inconnu"],
      completedEndingId: "ending-inconnu",
      gameCompleted: true,
    })
    vi.stubGlobal("window", { localStorage: { getItem: () => legacy, removeItem: vi.fn() } })
    const result = loadGameStateWithStatus()
    expect(result.state.currentView).toBe("map")
    expect(result.state.currentZone).toBeNull()
    expect(result.state.discoveredZones).toEqual(["plage"])
    expect(result.state.inventory).toEqual(["boussole", "carte_montagne"])
    expect(result.state.interactedHotspots).toEqual(["fresque"])
    expect(result.state.visitCount).toEqual({ plage: 2 })
    expect(result.state.cluesFound).toEqual(["fresque_observee"])
    expect(result.state.flags).toEqual(["message_bouteille_lu"])
    expect(result.state.endingHistory).toEqual(["depart_sans_tresor"])
    expect(result.state.completedEndingId).toBe("depart_sans_tresor")
    expect(result.state.gameCompleted).toBe(true)
    expect(() => assertStateInvariant(gameReducer(initialState, { type: "LOAD_STATE", payload: { state: result.state, status: "ready" } }))).not.toThrow()
  })

  it("récupère la sauvegarde de secours si la principale est corrompue", () => {
    const backup = JSON.stringify({ ...createFreshGameState(), inventory: ["compas"] })
    const values = new Map([["ile_aux_secrets_v2_save", "{bad"], ["ile_aux_secrets_v2_save:backup", backup]])
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: vi.fn(),
    }
    vi.stubGlobal("window", { localStorage: storage })
    const result = loadGameStateWithStatus()
    expect(result.status).toBe("recovering")
    expect(result.state.inventory).toEqual(["boussole"])
    expect(values.get("ile_aux_secrets_v2_save")).toContain("boussole")
  })

  it("refuse les versions futures et revient à un état récupérable", () => {
    const values = new Map([["ile_aux_secrets_v2_save", JSON.stringify({ schemaVersion: CURRENT_SCHEMA_VERSION + 1 })]])
    vi.stubGlobal("window", { localStorage: { getItem: (key: string) => values.get(key) ?? null, removeItem: vi.fn() } })
    const result = loadGameStateWithStatus()
    expect(result.status).toBe("recovering")
    expect(result.state.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
  })

  it("préserve les invariants lors de sauvegardes arbitraires", () => {
    const values = new Map<string, string>()
    vi.stubGlobal("window", { localStorage: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) } })
    for (let index = 0; index < 32; index += 1) {
      const saved = { ...createFreshGameState(), volume: index % 2 === 0 ? 2 : -1, totalMoves: -index, journalEntries: [{ id: `entry-${index}`, text: "ok", timestamp: index }] }
      saveGameState(saved)
      const result = loadGameStateWithStatus()
      expect(result.state.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
      expect(result.state.volume).toBeGreaterThanOrEqual(0)
      expect(result.state.volume).toBeLessThanOrEqual(1)
      expect(result.state.totalMoves).toBeGreaterThanOrEqual(0)
    }
  })
})

// Le parcours responsive/accessibilité est couvert par la vérification navigateur :
// les contrôles doivent rester accessibles au clavier aux largeurs mobile et desktop.
describe("assets locaux et style éditorial", () => {
  const root = new URL("..", import.meta.url)

  it("fournit la narration des quatre slides, variantes de motivation comprises", () => {
    const voiceDir = new URL("../public/audio/voice/", import.meta.url)
    const files = [
      "intro-1-verite.mp3",
      "intro-1-heritage.mp3",
      "intro-1-aventure.mp3",
      "intro-2.mp3",
      "intro-3.mp3",
      "intro-4.mp3",
    ]
    for (const file of files) {
      const path = new URL(file, voiceDir)
      expect(existsSync(path), file).toBe(true)
      expect(statSync(path).size, file).toBeGreaterThan(50_000)
    }
  })

  it("fournit les quatre musiques de fin, la cale et la chapelle basse", () => {
    for (const trackId of ["theme_titre", "ambiance_epilogue_tresor", "ambiance_epilogue_secret", "ambiance_epilogue_depart", "ambiance_epilogue_passeuse", "ambiance_cale_1782", "ambiance_carre_capitaine", "ambiance_chambre_cartes", "ambiance_chapelle_basse", "ambiance_montagne_climax"]) {
      const track = gameMap.audio_tracks.find((candidate) => candidate.id === trackId)
      expect(track, trackId).toBeDefined()
      const path = new URL(`../public/${track!.url.replace(/^\.\//, "")}`, import.meta.url)
      expect(existsSync(path), track!.url).toBe(true)
      expect(statSync(path).size, track!.url).toBeGreaterThan(100_000)
    }
  })

  it("fournit le son d'indice distinct des autres effets", () => {
    const path = new URL("../public/audio/sfx/clue-reveal.mp3", import.meta.url)
    expect(existsSync(path)).toBe(true)
    expect(statSync(path).size).toBeGreaterThan(4_000)
  })

  it("n'utilise ni tiret cadratin ni tiret demi-cadratin dans le contenu joueur", () => {
    const content = JSON.stringify(gameMap)
    expect(content).not.toMatch(/[\u2014\u2013]/)
  })

  it("garde le même style dans les composants de l'interface", () => {
    const dir = fileURLToPath(new URL("../components/game/", import.meta.url))
    for (const file of readdirSync(dir).filter((name) => name.endsWith(".tsx"))) {
      const text = readFileSync(join(dir, file), "utf8")
      expect(text, file).not.toMatch(/[\u2014\u2013]/)
    }
  })
})
