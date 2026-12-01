const STORAGE_KEY = "ile_aux_secrets_v2_save"
const BACKUP_STORAGE_KEY = `${STORAGE_KEY}:backup`

type StoragePort = Pick<Storage, "getItem" | "setItem" | "removeItem">

export interface SaveRepository {
  readPrimary(): string | null
  readBackup(): string | null
  writePrimary(serialized: string): void
  writeBackup(serialized: string): void
  removePrimary(): void
  removeBackup?(): void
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
  }
}

const localStorageSaveRepository = createLocalStorageSaveRepository()

export function getBrowserSaveRepository(): SaveRepository | undefined {
  return typeof window === "undefined" ? undefined : localStorageSaveRepository
}
