const STORAGE_KEY = "ile_aux_secrets_v2_save"
const BACKUP_STORAGE_KEY = `${STORAGE_KEY}:backup`
const SLOT_2_KEY = `${STORAGE_KEY}:slot2`
const SLOT_2_BACKUP_KEY = `${SLOT_2_KEY}:backup`
const META_SUFFIX = ":meta"
const ACTIVE_SLOT_KEY = `${STORAGE_KEY}:active-slot`

export type SaveSlot = 1 | 2

export interface SaveSlotMetadata {
  name: string
  savedAt: number
  playtimeSeconds: number
  gameCompleted: boolean
}

type StoragePort = Pick<Storage, "getItem" | "setItem" | "removeItem">

export interface SaveRepository {
  readPrimary(): string | null
  readBackup(): string | null
  writePrimary(serialized: string): void
  writeBackup(serialized: string): void
  removePrimary(): void
  removeBackup?(): void
  readSlot?(slot: SaveSlot): string | null
  readSlotBackup?(slot: SaveSlot): string | null
  writeSlot?(slot: SaveSlot, serialized: string): void
  writeSlotBackup?(slot: SaveSlot, serialized: string): void
  removeSlot?(slot: SaveSlot): void
  readSlotMetadata?(slot: SaveSlot): string | null
  writeSlotMetadata?(slot: SaveSlot, serialized: string): void
  removeSlotMetadata?(slot: SaveSlot): void
  readActiveSlot?(): string | null
  writeActiveSlot?(slot: SaveSlot): void
}

function slotKey(slot: SaveSlot): string {
  return slot === 1 ? STORAGE_KEY : SLOT_2_KEY
}

function slotBackupKey(slot: SaveSlot): string {
  return slot === 1 ? BACKUP_STORAGE_KEY : SLOT_2_BACKUP_KEY
}

function slotMetadataKey(slot: SaveSlot): string {
  return `${slotKey(slot)}${META_SUFFIX}`
}

export function createLocalStorageSaveRepository(
  getStorage: () => StoragePort = () => window.localStorage,
): SaveRepository {
  return {
    readPrimary: () => getStorage().getItem(STORAGE_KEY),
    readBackup: () => getStorage().getItem(BACKUP_STORAGE_KEY),
    writePrimary: (serialized) => getStorage().setItem(STORAGE_KEY, serialized),
    writeBackup: (serialized) => getStorage().setItem(BACKUP_STORAGE_KEY, serialized),
    removePrimary: () => getStorage().removeItem(STORAGE_KEY),
    removeBackup: () => getStorage().removeItem(BACKUP_STORAGE_KEY),
    readSlot: (slot) => getStorage().getItem(slotKey(slot)),
    readSlotBackup: (slot) => getStorage().getItem(slotBackupKey(slot)),
    writeSlot: (slot, serialized) => getStorage().setItem(slotKey(slot), serialized),
    writeSlotBackup: (slot, serialized) => getStorage().setItem(slotBackupKey(slot), serialized),
    removeSlot: (slot) => getStorage().removeItem(slotKey(slot)),
    readSlotMetadata: (slot) => getStorage().getItem(slotMetadataKey(slot)),
    writeSlotMetadata: (slot, serialized) => getStorage().setItem(slotMetadataKey(slot), serialized),
    removeSlotMetadata: (slot) => getStorage().removeItem(slotMetadataKey(slot)),
    readActiveSlot: () => getStorage().getItem(ACTIVE_SLOT_KEY),
    writeActiveSlot: (slot) => getStorage().setItem(ACTIVE_SLOT_KEY, String(slot)),
  }
}

const localStorageSaveRepository = createLocalStorageSaveRepository()

export function getBrowserSaveRepository(): SaveRepository | undefined {
  return typeof window === "undefined" ? undefined : localStorageSaveRepository
}
