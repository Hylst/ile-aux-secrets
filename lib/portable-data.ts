import { chapterIds } from "./acts"
import { GAME_CONTENT_SCHEMA_VERSION, gameConfig, gameMap } from "./game-data"
import { LEGACY_ITEM_ID_ALIASES } from "./game-identifiers"
import { narrativeFlagIds } from "./flags"
import { getPuzzleIds } from "./puzzles"
import { getSceneIds } from "./scenes"
import { CURRENT_SCHEMA_VERSION, type GameSaveState } from "./storage-service"

export const PORTABLE_ENVELOPE_VERSION = 1 as const

export interface PortableGameDataEnvelope {
  format: "ile-aux-secrets-save"
  envelopeVersion: typeof PORTABLE_ENVELOPE_VERSION
  content: {
    gameVersion: string
    schemaVersion: typeof GAME_CONTENT_SCHEMA_VERSION
    identifiers: {
      chapters: string[]
      scenes: string[]
      puzzles: string[]
      flags: string[]
      items: string[]
      endings: string[]
    }
    legacyItemAliases: Readonly<Record<string, string>>
  }
  playerState: GameSaveState & { schemaVersion: typeof CURRENT_SCHEMA_VERSION }
}

function sorted(values: readonly string[]): string[] {
  return [...values].sort()
}

export function createPortableGameDataEnvelope(state: GameSaveState): PortableGameDataEnvelope {
  return {
    format: "ile-aux-secrets-save",
    envelopeVersion: PORTABLE_ENVELOPE_VERSION,
    content: {
      gameVersion: gameConfig.version,
      schemaVersion: GAME_CONTENT_SCHEMA_VERSION,
      identifiers: {
        chapters: sorted(chapterIds),
        scenes: sorted(getSceneIds(gameMap)),
        puzzles: sorted(getPuzzleIds(gameMap)),
        flags: sorted(narrativeFlagIds),
        items: sorted(gameMap.items.map((item) => item.id)),
        endings: sorted(gameMap.endings.map((ending) => ending.id)),
      },
      legacyItemAliases: LEGACY_ITEM_ID_ALIASES,
    },
    playerState: { ...state, schemaVersion: CURRENT_SCHEMA_VERSION },
  }
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize)
  if (value && typeof value === "object") {
    const entries = Object.entries(value).sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0)
    return Object.fromEntries(entries.map(([key, entry]) => [key, canonicalize(entry)]))
  }
  return value
}

/** Sérialise le conteneur portable sans modifier la sauvegarde locale existante. */
export function serializePortableGameData(state: GameSaveState): string {
  return JSON.stringify(canonicalize(createPortableGameDataEnvelope(state)))
}
