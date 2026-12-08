import { mkdir, writeFile } from "node:fs/promises"
import { describe, expect, it } from "vitest"
import { chapterObjectives, gameContent, gameMap, GAME_CONTENT_SCHEMA_VERSION } from "./game-data"
import { postGameObjectives } from "./acts"
import { contentRegistry } from "./content-registry"
import { terminalNarrativeFlagIds } from "./flags"
import { puzzleOutcomeFlags } from "./puzzles"
import { validateNarrativeGraph } from "./narrative-engine"

type SceneReport = {
  id: string
  chapterCandidates: string[]
  objective: string | null
  tone: string | null
  revealLevel: string | null
  character: string | null
  choices: number
  hotspots: number
  exits: string[]
  requirements: string[]
  effects: string[]
  journalSignals: number
  itemRequirements: string[]
  itemSources: string[]
  textLength: number
  metadataComplete: boolean
  metadataVersion: number
}

function collectSceneReport() {
  return gameMap.zones.map<SceneReport>((zone) => {
    const { scene } = zone
    const exits = [
      ...scene.choices.flatMap((choice) => choice.target ? [choice.target] : []),
      ...(scene.hotspots ?? []).flatMap((hotspot) => [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use].flatMap((action) => action?.target ? [action.target] : [])),
    ]
    const requirements = [
      ...scene.choices.flatMap((choice) => [choice.requires_item, ...(choice.requires_flags ?? [])].filter(Boolean) as string[]),
      ...(scene.hotspots ?? []).flatMap((hotspot) => [hotspot.required_item].filter(Boolean) as string[]),
    ]
    const itemRequirements = [...new Set([
      zone.requires_item,
      ...scene.choices.map((choice) => choice.requires_item),
      ...(scene.hotspots ?? []).map((hotspot) => hotspot.required_item),
    ].filter((item): item is string => Boolean(item)))]
    const itemSources = [...new Set([
      ...(scene.items_found ?? []),
      ...(scene.hotspots ?? []).flatMap((hotspot) => [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use].flatMap((action) => action?.type === "give_item" && action.item ? [action.item] : [])),
    ])]
    const effects = [
      ...scene.choices.flatMap((choice) => [...(choice.sets_flags ?? []), ...(choice.clears_flags ?? [])]),
      ...(scene.hotspots ?? []).flatMap((hotspot) => [
        ...(hotspot.sets_flags ?? []),
        ...[hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use].flatMap((action) => [...(action?.sets_flags ?? []), ...(action?.clears_flags ?? [])]),
      ]),
    ]
    const journalSignals = [
      ...scene.choices.map((choice) => choice.journalText).filter(Boolean),
      ...(scene.hotspots ?? []).flatMap((hotspot) => [hotspot.on_click, hotspot.on_first_click, hotspot.on_repeat_click, hotspot.on_use].map((action) => action?.journalText).filter(Boolean)),
    ].length
    const metadata = scene.metadata
    const chapterCandidates = Object.entries(chapterObjectives).filter(([, objective]) => objective.signals.some((signal) => signal === zone.id || effects.includes(signal))).map(([chapter]) => chapter)
    return {
      id: zone.id,
      chapterCandidates,
      objective: metadata?.objective ?? null,
      tone: metadata?.tone ?? null,
      revealLevel: metadata?.revealLevel ?? null,
      character: metadata?.character ?? null,
      choices: scene.choices.length,
      hotspots: scene.hotspots?.length ?? 0,
      exits: [...new Set(exits)],
      requirements: [...new Set(requirements)],
      effects: [...new Set(effects)],
      journalSignals,
      itemRequirements,
      itemSources,
      textLength: scene.text.length,
      metadataComplete: Boolean(metadata?.objective && metadata?.tone && metadata?.exitHint && metadata?.character && metadata?.revealLevel),
      metadataVersion: metadata?.schemaVersion ?? 1,
    }
  })
}

describe("content inventory report", () => {
  it("generates reports/content-report.json without changing game data", async () => {
    expect(gameContent.contentSchemaVersion).toBe(GAME_CONTENT_SCHEMA_VERSION)
    expect(gameContent.config).toBeDefined()
    expect(gameContent.map).toBe(gameMap)
    const scenes = collectSceneReport()
    const flagsProduced = new Set([...scenes.flatMap((scene) => scene.effects), ...puzzleOutcomeFlags])
    const chapterSignals = [...Object.values(chapterObjectives), ...postGameObjectives]
      .flatMap((objective) => objective.signals)
      .filter((signal) => contentRegistry.flags.includes(signal))
    const flagsConsumed = new Set([
      ...scenes.flatMap((scene) => scene.requirements).filter((id) => contentRegistry.flags.includes(id)),
      ...gameMap.endings.flatMap((ending) => ending.condition.requires_flags ?? []),
      ...chapterSignals,
    ])
    const itemSources = new Set(scenes.flatMap((scene) => scene.itemSources))
    const itemRequirements = new Set([
      ...scenes.flatMap((scene) => scene.itemRequirements),
      ...gameMap.endings.flatMap((ending) => [...ending.condition.has_items, ...(ending.condition.not_has_items ?? [])]),
    ])
    const report = {
      generatedAt: new Date().toISOString(),
      contentSchemaVersion: gameContent.contentSchemaVersion,
      summary: {
        chapters: contentRegistry.chapters.length,
        scenes: scenes.length,
        scenesWithMetadata: scenes.filter((scene) => scene.metadataComplete).length,
        scenesWithoutMetadata: scenes.filter((scene) => !scene.metadataComplete).map((scene) => scene.id),
        scenesByMetadataVersion: Object.fromEntries([...new Set(scenes.map((scene) => scene.metadataVersion))].map((version) => [version, scenes.filter((scene) => scene.metadataVersion === version).length])),
        scenesWithNormalizedMetadata: scenes.filter((scene) => scene.metadataVersion === 2).map((scene) => scene.id),
        scenesWithSingleChoice: scenes.filter((scene) => scene.choices === 1).map((scene) => scene.id),
        flagsProducedNotConsumed: [...flagsProduced].filter((flag) => !flagsConsumed.has(flag)),
        flagsProducedNotConsumedAndNotTerminal: [...flagsProduced].filter((flag) => !flagsConsumed.has(flag) && !terminalNarrativeFlagIds.includes(flag as (typeof terminalNarrativeFlagIds)[number])),
        flagsConsumedNotProduced: [...flagsConsumed].filter((flag) => !flagsProduced.has(flag)),
        terminalFlags: terminalNarrativeFlagIds.filter((flag) => flagsProduced.has(flag)),
        itemsRequiredWithoutInGameSource: [...itemRequirements].filter((itemId) => !itemSources.has(itemId)),
        itemsProducedButNeverRequired: [...itemSources].filter((itemId) => !itemRequirements.has(itemId)),
        declaredGraphWarnings: validateNarrativeGraph(gameMap),
        textOver240Characters: scenes.filter((scene) => scene.textLength > 240).map((scene) => ({ id: scene.id, length: scene.textLength })),
        scenesWithNarrativeChoices: gameMap.zones.filter((zone) => zone.scene.choices.some((choice) => choice.consequenceText || choice.journalText)).map((zone) => zone.id),
        choicesWithoutDeclaredEffect: gameMap.zones.flatMap((zone) => zone.scene.choices.filter((choice) => (choice.consequenceText || choice.journalText) && !(choice.action || choice.target || choice.sets_flags?.length || choice.clears_flags?.length || choice.requires_item || choice.requires_flags?.length)).map((choice) => ({ zone: zone.id, text: choice.text }))),
      },
      chapters: Object.entries(chapterObjectives).map(([id, objective]) => {
        const chapterScenes = scenes.filter((scene) => scene.chapterCandidates.includes(id)).map((scene) => scene.id)
        const resolvedSignals = objective.signals.filter((signal) =>
          scenes.some((scene) => scene.id === signal || scene.effects.includes(signal)) ||
          gameMap.endings.some((ending) => ending.id === signal) ||
          gameMap.items.some((item) => item.id === signal)
        )
        return {
          id,
          title: objective.title,
          steps: objective.steps,
          signals: objective.signals,
          sceneIds: chapterScenes,
          unresolvedSignals: objective.signals.filter((signal) => !resolvedSignals.includes(signal)),
        }
      }),
      scenes,
    }
    await mkdir("reports", { recursive: true })
    await writeFile("reports/content-report.json", `${JSON.stringify(report, null, 2)}\n`)
    expect(report.summary.scenesByMetadataVersion).toEqual({ "2": scenes.length })
    expect(report.summary.scenesWithNormalizedMetadata).toEqual(scenes.map((scene) => scene.id))
    expect(scenes.length).toBeGreaterThan(0)
    expect(contentRegistry.chapters.length).toBeGreaterThan(0)
    expect(report.summary.choicesWithoutDeclaredEffect).toEqual([])
    expect(report.summary.flagsProducedNotConsumedAndNotTerminal).toEqual([])
    expect(report.summary.flagsConsumedNotProduced).toEqual([])
    expect(report.summary.itemsRequiredWithoutInGameSource).toEqual([])
    expect(report.summary.declaredGraphWarnings).toEqual([])
  })
})
