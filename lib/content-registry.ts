import { chapterObjectives, gameMap, journalCharacters, narrativeFlags, type ChapterId } from "./game-data"
import { chapterIds, postGameObjectives } from "./acts"
import { OBJECTIVE_SENTINEL_SIGNALS } from "./objectives"
import { narrativeFlagIds, terminalNarrativeFlagIds } from "./flags"
import { hypothesisQuestions } from "./hypotheses"
import { getPuzzleIds, puzzleOutcomeFlags } from "./puzzles"
import { getSceneIds } from "./scenes"
import type { ContentRegistry, ContentValidationIssue } from "./game-types"
import { validateNarrativeGraph, validateNarrativeTransitions } from "./narrative-engine"

export const contentRegistry: ContentRegistry = {
  chapters: [...chapterIds],
  scenes: getSceneIds(gameMap),
  puzzles: getPuzzleIds(gameMap),
  flags: [...narrativeFlagIds],
}

function addUnknownReference(
  issues: ContentValidationIssue[],
  path: string,
  id: string | undefined,
  known: Set<string>,
  kind: string,
) {
  if (id && !known.has(id)) issues.push({ path, message: `${kind} introuvable : ${id}` })
}

export function validateContentRegistry(): ContentValidationIssue[] {
  const issues: ContentValidationIssue[] = []
  const sceneIds = new Set(contentRegistry.scenes)
  const puzzleIds = new Set(contentRegistry.puzzles)
  const itemIds = new Set(gameMap.items.map((item) => item.id))
  const endingIds = new Set(gameMap.endings.map((ending) => ending.id))
  const zoneIds = new Set(gameMap.zones.map((zone) => zone.id))
  const flagIds = new Set(contentRegistry.flags)
  const clueIds = new Set(narrativeFlags.map((flag) => flag.id))
  const characterIds = new Set<string>()
  journalCharacters.forEach((character) => {
    if (characterIds.has(character.id)) issues.push({ path: `characters.${character.id}`, message: "Identifiant de personnage dupliqué" })
    characterIds.add(character.id)
    if (!character.name.trim() || !character.known.trim() || !character.unknowns.trim()) {
      issues.push({ path: `characters.${character.id}`, message: "Nom, traces connues et incertitudes sont requis" })
    }
    character.clueIds.forEach((clueId) => addUnknownReference(issues, `characters.${character.id}.clueIds`, clueId, clueIds, "Indice éditorial"))
    character.variants?.forEach((variant, index) => {
      const path = `characters.${character.id}.variants.${index}`
      if (!variant.known?.trim() && !variant.unknowns?.trim()) {
        issues.push({ path, message: "Variante sans texte" })
      }
      if (!variant.requires_flags.length) {
        issues.push({ path, message: "Variante sans condition" })
      }
      variant.requires_flags.forEach((flag) => addUnknownReference(issues, `${path}.requires_flags`, flag, flagIds, "Drapeau"))
    })
  })
  const hotspotIds = new Set<string>()
  const sceneTextLocations = new Map<string, string>()

  const hypothesisQuestionIds = new Set<string>()
  hypothesisQuestions.forEach((question) => {
    if (hypothesisQuestionIds.has(question.id)) issues.push({ path: `hypotheses.${question.id}`, message: "Identifiant de question dupliqué" })
    hypothesisQuestionIds.add(question.id)
    if (!question.question.trim() || !question.intro.trim()) issues.push({ path: `hypotheses.${question.id}`, message: "Question ou mise en garde vide" })
    for (const clueId of question.requires_clues ?? []) {
      addUnknownReference(issues, `hypotheses.${question.id}.requires_clues`, clueId, clueIds, "Indice éditorial")
    }
    if (question.options.length < 2) issues.push({ path: `hypotheses.${question.id}.options`, message: "Deux lectures au minimum sont requises" })
    const optionIds = new Set<string>()
    question.options.forEach((option) => {
      const path = `hypotheses.${question.id}.${option.id}`
      if (optionIds.has(option.id)) issues.push({ path, message: "Identifiant d'hypothèse dupliqué" })
      optionIds.add(option.id)
      if (!option.label.trim() || !option.summary.trim() || !option.epilogue.trim()) issues.push({ path, message: "Libellé, résumé ou épilogue vide" })
      if (option.minimumClues < 2 || option.minimumClues > 3) issues.push({ path, message: "Le nombre d'indices à relier doit rester entre deux et trois" })
      if (option.evidence.length < option.minimumClues) issues.push({ path, message: "Moins de preuves que d'indices exigés" })
      if (!option.evidence.some((evidence) => evidence.stance === "soutient")) issues.push({ path, message: "Hypothèse sans preuve à l'appui" })
      const evidenceIds = new Set<string>()
      option.evidence.forEach((evidence) => {
        if (evidenceIds.has(evidence.clueId)) issues.push({ path: `${path}.${evidence.clueId}`, message: "Indice relié deux fois à la même hypothèse" })
        evidenceIds.add(evidence.clueId)
        if (!evidence.note.trim()) issues.push({ path: `${path}.${evidence.clueId}`, message: "Note de preuve vide" })
        addUnknownReference(issues, `${path}.${evidence.clueId}`, evidence.clueId, clueIds, "Indice éditorial")
      })
    })
  })

  for (const [path, ids] of Object.entries(contentRegistry)) {
    if (new Set(ids).size !== ids.length) issues.push({ path, message: "Identifiants dupliqués" })
    ids.forEach((id: string) => { if (!id.trim()) issues.push({ path, message: "Identifiant vide" }) })
  }
  if (!chapterIds.every((id) => Object.hasOwn(chapterObjectives, id))) {
    issues.push({ path: "chapters", message: "Chapitre sans objectifs" })
  }
  const sentinelSignals = new Set<string>(OBJECTIVE_SENTINEL_SIGNALS)
  const validateObjectives = (path: string, objectives: Record<string, { steps: string[]; signals: string[] }>) => {
    for (const [objectiveId, objective] of Object.entries(objectives)) {
      if (objective.steps.length !== objective.signals.length) {
        issues.push({ path: `${path}.${objectiveId}`, message: "Chaque étape doit avoir un signal de progression" })
        continue
      }
      objective.signals.forEach((signal, index) => {
        const known = sceneIds.has(signal) || flagIds.has(signal) || itemIds.has(signal) || endingIds.has(signal) || sentinelSignals.has(signal)
        if (!known) issues.push({ path: `${path}.${objectiveId}.signals.${index}`, message: `Signal de progression introuvable : ${signal}` })
      })
    }
  }
  validateObjectives("chapters", chapterObjectives)
  validateObjectives("postGame", Object.fromEntries(postGameObjectives.map((objective) => [objective.id, objective])))
  if (!sceneIds.has(gameMap.initial_zone)) {
    issues.push({ path: "initial_zone", message: `Scène initiale introuvable : ${gameMap.initial_zone}` })
  }
  gameMap.zones.forEach((zone) => {
    const sceneText = zone.scene.text.trim()
    if (!sceneText) issues.push({ path: `scenes.${zone.id}.text`, message: "Texte principal vide" })
    if (sceneText.length > 240) issues.push({ path: `scenes.${zone.id}.text`, message: `Texte principal trop long (${sceneText.length}/240 caractères); déplacer les détails en texte optionnel` })
    const textFingerprint = sceneText.replace(/\s+/g, " ").toLowerCase()
    if (textFingerprint) {
      const previousSceneId = sceneTextLocations.get(textFingerprint)
      if (previousSceneId) issues.push({ path: `scenes.${zone.id}.text`, message: `Texte identique à celui de la scène ${previousSceneId}` })
      else sceneTextLocations.set(textFingerprint, zone.id)
    }
    if (zone.scene.detailText && zone.scene.detailText.length > 1800) {
      issues.push({ path: `scenes.${zone.id}.detailText`, message: `Détail optionnel trop long (${zone.scene.detailText.length}/1800 caractères)` })
    }
    for (const itemId of zone.scene.items_found ?? []) addUnknownReference(issues, `scenes.${zone.id}.items_found`, itemId, itemIds, "Objet")
    for (const clueId of zone.relatedClueIds ?? []) addUnknownReference(issues, `scenes.${zone.id}.relatedClueIds`, clueId, clueIds, "Indice éditorial")
    zone.scene.revisitDescriptions?.forEach((description, index) => {
      const path = `scenes.${zone.id}.revisitDescriptions.${index}`
      if (!description.text.trim()) issues.push({ path, message: "Texte de revisite vide" })
      if (description.text.trim().length > 240) issues.push({ path, message: `Texte de revisite trop long (${description.text.trim().length}/240 caractères)` })
      for (const flag of description.requires_flags ?? []) addUnknownReference(issues, path, flag, flagIds, "Drapeau")
      for (const itemId of description.requires_items ?? []) addUnknownReference(issues, path, itemId, itemIds, "Objet")
    })
    if (!zone.scene.background.trim()) issues.push({ path: `scenes.${zone.id}.background`, message: "Illustration manquante" })
    if (!zone.scene.metadata) {
      issues.push({ path: `scenes.${zone.id}.metadata`, message: "Métadonnées éditoriales manquantes" })
    } else {
      const metadata = zone.scene.metadata
      if (metadata.schemaVersion !== 1 && metadata.schemaVersion !== 2) issues.push({ path: `scenes.${zone.id}.metadata.schemaVersion`, message: "Version de métadonnées inconnue" })
      if (!metadata.objective?.trim()) issues.push({ path: `scenes.${zone.id}.metadata.objective`, message: "Objectif éditorial vide" })
      if (!metadata.tone?.trim()) issues.push({ path: `scenes.${zone.id}.metadata.tone`, message: "Ton éditorial absent" })
      if (!metadata.exitHint?.trim()) issues.push({ path: `scenes.${zone.id}.metadata.exitHint`, message: "Indice de sortie vide" })
      if (!metadata.character?.trim()) issues.push({ path: `scenes.${zone.id}.metadata.character`, message: "Personnage ou source narrative vide" })
      if (!metadata.revealLevel?.trim()) issues.push({ path: `scenes.${zone.id}.metadata.revealLevel`, message: "Niveau de révélation absent" })
      if (metadata.schemaVersion === 2) {
        if (!metadata.intention.trim()) issues.push({ path: `scenes.${zone.id}.metadata.intention`, message: "Intention narrative vide" })
        if (!metadata.pointOfView.trim()) issues.push({ path: `scenes.${zone.id}.metadata.pointOfView`, message: "Point de vue absent" })
        if (!metadata.tense.trim()) issues.push({ path: `scenes.${zone.id}.metadata.tense`, message: "Temps narratif absent" })
        if (!metadata.tension.trim()) issues.push({ path: `scenes.${zone.id}.metadata.tension`, message: "Tension éditoriale absente" })
        if (!metadata.entryContext.trim()) issues.push({ path: `scenes.${zone.id}.metadata.entryContext`, message: "Contexte d'entrée vide" })
        if (!metadata.expectedEvolution.trim()) issues.push({ path: `scenes.${zone.id}.metadata.expectedEvolution`, message: "Évolution attendue vide" })
        if (metadata.tone === "revelation" && metadata.revealLevel === "setup") {
          issues.push({ path: `scenes.${zone.id}.metadata.revealLevel`, message: "Niveau setup incompatible avec un ton de révélation" })
        }
      }
    }
    const hotspots = zone.scene.hotspots ?? []
    hotspots.forEach((hotspot) => {
      if (hotspotIds.has(hotspot.id)) issues.push({ path: `scenes.${zone.id}.hotspots.${hotspot.id}`, message: "Identifiant de hotspot déjà utilisé" })
      hotspotIds.add(hotspot.id)
      if (!hotspot.name.trim()) issues.push({ path: `scenes.${zone.id}.hotspots.${hotspot.id}.name`, message: "Nom de hotspot accessible vide" })
    })
    const hasHotspotExit = hotspots.some((hotspot) => hotspot.on_click || hotspot.on_first_click || hotspot.on_repeat_click || hotspot.on_use)
    if (zone.scene.choices.length === 0 && !hasHotspotExit) {
      issues.push({ path: `scenes.${zone.id}.choices`, message: "Scène sans sortie jouable" })
    }
    zone.scene.choices.forEach((choice, index) => {
      const path = `scenes.${zone.id}.choices.${index}`
      if (!choice.text.trim()) issues.push({ path, message: "Texte de choix vide" })
      if (choice.text.trim().length > 140) issues.push({ path, message: `Texte de choix trop long (${choice.text.trim().length}/140 caractères)` })
      if (choice.action === "goto_zone" || choice.action === "goto_scene") addUnknownReference(issues, path, choice.target, sceneIds, "Scène")
      if (choice.action === "ending") addUnknownReference(issues, path, choice.target, endingIds, "Fin")
    addUnknownReference(issues, path, choice.requires_item, itemIds, "Objet")
    addUnknownReference(issues, path, choice.clueId, flagIds, "Indice")
    for (const itemId of choice.removes_items ?? []) addUnknownReference(issues, path, itemId, itemIds, "Objet")
    for (const flag of [...(choice.requires_flags ?? []), ...(choice.sets_flags ?? []), ...(choice.clears_flags ?? []), ...(choice.hideUntilFlags ?? [])]) {
        addUnknownReference(issues, path, flag, flagIds, "Drapeau")
      }
    })
    for (const hotspot of zone.scene.hotspots ?? []) {
      addUnknownReference(issues, `scenes.${zone.id}.hotspots.${hotspot.id}.required_item`, hotspot.required_item, itemIds, "Objet")
      for (const flag of hotspot.sets_flags ?? []) addUnknownReference(issues, `scenes.${zone.id}.hotspots.${hotspot.id}.sets_flags`, flag, flagIds, "Drapeau")
      for (const action of [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use]) {
        if (!action) continue
        if (action.type === "scene" || action.type === "unlock_zone") addUnknownReference(issues, `scenes.${zone.id}.hotspots.${hotspot.id}`, action.target, sceneIds, "Scène")
        if (action.type === "ending") addUnknownReference(issues, `scenes.${zone.id}.hotspots.${hotspot.id}`, action.target, endingIds, "Fin")
        addUnknownReference(issues, `scenes.${zone.id}.hotspots.${hotspot.id}`, action.item, itemIds, "Objet")
        addUnknownReference(issues, `scenes.${zone.id}.hotspots.${hotspot.id}`, action.clueId, flagIds, "Indice")
        for (const flag of [...(action.sets_flags ?? []), ...(action.clears_flags ?? [])]) addUnknownReference(issues, `scenes.${zone.id}.hotspots.${hotspot.id}`, flag, flagIds, "Drapeau")
      }
    }
  })
  gameMap.endings.forEach((ending) => {
    for (const itemId of [...ending.condition.has_items, ...(ending.condition.not_has_items ?? [])]) {
      addUnknownReference(issues, `endings.${ending.id}.condition`, itemId, itemIds, "Objet")
    }
    for (const zoneId of ending.condition.visited_zones ?? []) {
      addUnknownReference(issues, `endings.${ending.id}.condition.visited_zones`, zoneId, zoneIds, "Zone")
    }
    for (const flag of ending.condition.requires_flags ?? []) {
      addUnknownReference(issues, `endings.${ending.id}.condition.requires_flags`, flag, flagIds, "Drapeau")
    }
  })
  gameMap.items.forEach((item) => {
    for (const zoneId of item.usable_in ?? []) addUnknownReference(issues, `items.${item.id}.usable_in`, zoneId, zoneIds, "Zone")
    for (const clueId of item.relatedClueIds ?? []) addUnknownReference(issues, `items.${item.id}.relatedClueIds`, clueId, clueIds, "Indice éditorial")
  })

  const producedFlags = new Set<string>()
  const consumedFlags = new Set<string>()
  Object.values(chapterObjectives)
    .flatMap((objective) => objective.signals)
    .filter((signal) => flagIds.has(signal))
    .forEach((signal) => consumedFlags.add(signal))
  postGameObjectives
    .flatMap((objective) => objective.signals)
    .filter((signal) => flagIds.has(signal))
    .forEach((signal) => consumedFlags.add(signal))
  gameMap.zones.forEach((zone) => {
    zone.scene.choices.forEach((choice) => {
      choice.sets_flags?.forEach((flag) => producedFlags.add(flag))
      choice.requires_flags?.forEach((flag) => consumedFlags.add(flag))
      choice.clears_flags?.forEach((flag) => consumedFlags.add(flag))
    })
    ;(zone.scene.hotspots ?? []).forEach((hotspot) => {
      hotspot.sets_flags?.forEach((flag) => producedFlags.add(flag))
      ;[hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use].forEach((action) => {
        action?.sets_flags?.forEach((flag) => producedFlags.add(flag))
        action?.clears_flags?.forEach((flag) => consumedFlags.add(flag))
      })
    })
  })
  puzzleOutcomeFlags.forEach((flag) => producedFlags.add(flag))
  gameMap.endings.forEach((ending) => {
    ending.condition.requires_flags?.forEach((flag) => consumedFlags.add(flag))
  })
  for (const flag of producedFlags) {
    if (!consumedFlags.has(flag) && !terminalNarrativeFlagIds.includes(flag as (typeof terminalNarrativeFlagIds)[number])) {
      issues.push({ path: `flags.${flag}`, message: "Drapeau produit sans consommation ni déclaration terminale" })
    }
  }
  issues.push(...validateNarrativeTransitions(gameMap))
  return issues
}

export const contentValidationIssues = validateContentRegistry()
export const narrativeValidationWarnings = validateNarrativeGraph(gameMap)

if (contentValidationIssues.length > 0) {
  throw new Error(`Contenu invalide au démarrage : ${contentValidationIssues.map(({ path, message }) => `${path} : ${message}`).join("; ")}`)
}

if (narrativeValidationWarnings.length > 0 && typeof console !== "undefined") {
  console.warn("Avertissements de graphe narratif :", narrativeValidationWarnings)
}
