import { expect, type Page } from '@playwright/test'

export const SAVE_KEY = 'ile_aux_secrets_v2_save'

export type SaveState = Record<string, unknown>

export function baseSave(overrides: SaveState = {}): SaveState {
  return {
    schemaVersion: 6,
    currentZone: null,
    currentView: 'map',
    discoveredZones: ['plage', 'foret', 'clairiere', 'grotte', 'village', 'montagne', 'chapelle_memoires'],
    inventory: ['pelle', 'cle_rouillee', 'carte_montagne', 'medaillon', 'lanterne', 'boussole', 'corde', 'journal_pirate'],
    unlockedZones: ['plage', 'foret', 'clairiere', 'grotte', 'village', 'montagne', 'chapelle_memoires', 'observatoire_nuit'],
    interactedHotspots: [],
    volume: 0,
    sfxEnabled: false,
    musicEnabled: false,
    journalEntries: [],
    visitCount: {},
    totalMoves: 40,
    gameStartTime: 1_700_000_000_000,
    gameCompleted: false,
    completedEndingId: null,
    chapterId: 'consequences',
    flags: ['serment_chapelle', 'choix_transmission', 'fresque_observee', 'initiales_dechiffrees'],
    cluesFound: [],
    choiceHistory: [],
    lastNarrativeEvent: null,
    playerName: 'Test',
    motivation: 'heritage',
    endingHistory: [],
    hypotheses: {},
    ...overrides,
  }
}

/** Une partie déjà terminée par le trésor, prête pour la cale de 1782. */
export function completedTreasureSave(overrides: SaveState = {}): SaveState {
  return baseSave({
    gameCompleted: true,
    completedEndingId: 'tresor_trouve',
    endingHistory: ['tresor_trouve'],
    ...overrides,
  })
}

/** Une partie neuve, sans aucune fin. */
export function freshSave(overrides: SaveState = {}): SaveState {
  return baseSave({
    gameCompleted: false,
    completedEndingId: null,
    chapterId: 'verite',
    endingHistory: [],
    ...overrides,
  })
}

/** Une partie en haut de la montagne, prête pour une fin d'origine. */
export function mountainSave(overrides: SaveState = {}): SaveState {
  return baseSave({
    currentView: 'scene',
    currentZone: 'montagne',
    discoveredZones: ['plage', 'interieur_epave', 'foret', 'clairiere', 'grotte', 'village', 'montagne'],
    unlockedZones: ['plage', 'interieur_epave', 'foret', 'clairiere', 'grotte', 'village', 'montagne'],
    visitCount: { montagne: 1 },
    chapterId: 'verite',
    flags: ['fresque_observee', 'initiales_dechiffrees'],
    ...overrides,
  })
}

/** Sème une sauvegarde une seule fois, sans écraser la progression aux rechargements. */
export async function seedSave(page: Page, save: SaveState): Promise<void> {
  await page.addInitScript(({ key, value }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value))
  }, { key: SAVE_KEY, value: save })
}

export async function readSave(page: Page): Promise<SaveState> {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), SAVE_KEY)
}

export async function startNewGame(page: Page): Promise<void> {
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.evaluate(() => localStorage.clear())
  await page.reload({ waitUntil: 'networkidle' })
  await page.getByRole('button', { name: "Commencer l'aventure" }).click()
  await page.locator('#player-name').fill('Camille')
  await page.getByText("L'aventure", { exact: true }).click()
  await page.getByRole('button', { name: 'Ouvrir le carnet' }).click()
  await page.getByRole('button', { name: "Passer l'introduction" }).click()
  await expect(page.locator('[data-map-marker]')).toHaveCount(18)
}

export async function skipSceneText(page: Page): Promise<void> {
  const paragraph = page.locator('.scene-narrative-copy p')
  if (await paragraph.count()) await paragraph.first().click().catch(() => {})
  await page.waitForTimeout(300)
}

export async function closeDialog(page: Page): Promise<void> {
  const button = page.getByRole('button', { name: 'Continuer', exact: true })
  if (await button.count()) {
    await button.first().click()
    await page.waitForTimeout(300)
  }
}

export async function returnToMap(page: Page): Promise<void> {
  const button = page.getByRole('button', { name: 'Revenir à la carte', exact: true })
  if (await button.count()) {
    await button.first().click()
    await page.waitForTimeout(650)
  }
}

export async function goToZone(page: Page, zone: string): Promise<void> {
  await returnToMap(page)
  const marker = page.locator(`[data-map-marker="${zone}"]`)
  await marker.waitFor({ timeout: 8_000 })
  await marker.click()
  await page.waitForTimeout(700)
  await skipSceneText(page)
}

/** Suit un choix de scene qui mene a une zone non encore revelee sur la carte. */
export async function choose(page: Page, text: string): Promise<void> {
  await page.getByRole('button', { name: text }).click()
  await page.waitForTimeout(800)
  await skipSceneText(page)
}

/** Fait defiler le texte de fin jusqu'au bloc des fins decouvertes. */
export async function finishEnding(page: Page): Promise<void> {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    if (await page.getByText(/\/4 fins/).count()) return
    const pass = page.getByRole('button', { name: 'Cliquer pour passer le texte' })
    if (!await pass.count()) return
    await pass.first().click()
    await page.waitForTimeout(500)
  }
}

export async function openHotspot(page: Page, name: string): Promise<void> {
  await page.getByRole('button', { name }).first().click()
  await page.waitForTimeout(400)
}

export interface Problems {
  errors: string[]
  failed: string[]
  external: string[]
}

export function collectProblems(page: Page, allowedHosts: string[] = ['127.0.0.1', 'localhost', 'games.hylst.fr']): Problems {
  const problems: Problems = { errors: [], failed: [], external: [] }
  page.on('console', (message) => {
    if (message.type() === 'error') problems.errors.push(message.text().slice(0, 300))
  })
  page.on('pageerror', (error) => problems.errors.push(`pageerror ${String(error).slice(0, 300)}`))
  page.on('requestfailed', (request) => {
    const url = request.url()
    if (/\.(mp3|m4a|ogg|wav)(\?|$)/i.test(url) && /ERR_ABORTED/.test(request.failure()?.errorText ?? '')) return
    problems.failed.push(`${url} ${request.failure()?.errorText ?? 'echec'}`)
  })
  page.on('request', (request) => {
    const host = new URL(request.url()).hostname
    if (!allowedHosts.includes(host)) problems.external.push(request.url())
  })
  return problems
}

export function expectNoProblems(problems: Problems): void {
  expect(problems.errors, `erreurs console : ${problems.errors.join(' | ')}`).toEqual([])
  expect(problems.failed, `requetes echouees : ${problems.failed.join(' | ')}`).toEqual([])
  expect(problems.external, `requetes externes : ${problems.external.join(' | ')}`).toEqual([])
}
