import { expect, test } from '@playwright/test'
import { gameMap } from '../lib/game-data'
import { narrativeFlags } from '../lib/flags'
import {
  baseSave,
  closeDialog,
  collectProblems,
  expectNoProblems,
  seedSave,
  SAVE_KEY,
} from './helpers'

const allZoneIds = gameMap.zones.map((zone) => zone.id)
const allItemIds = gameMap.items.map((item) => item.id)
const allFlagIds = narrativeFlags.map((flag) => flag.id)

function fullSave(currentZone: string) {
  return baseSave({
    currentView: 'scene',
    currentZone,
    discoveredZones: allZoneIds,
    unlockedZones: allZoneIds,
    inventory: allItemIds,
    flags: allFlagIds,
    cluesFound: allFlagIds,
    gameCompleted: true,
    completedEndingId: 'tresor_trouve',
    endingHistory: ['tresor_trouve'],
    visitCount: { [currentZone]: 1 },
  })
}

test(`les ${gameMap.zones.length} scenes se rendent sans erreur ni debordement`, async ({ page }) => {
  const problems = collectProblems(page)
  await page.goto('./', { waitUntil: 'networkidle' })

  for (const zone of gameMap.zones) {
    const before = problems.errors.length
    await page.evaluate(({ key, value }) => {
      localStorage.setItem(key, JSON.stringify(value))
    }, { key: SAVE_KEY, value: fullSave(zone.id) })
    await page.reload({ waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: zone.name })).toBeVisible({ timeout: 10_000 })
    const width = await page.evaluate(() => ({
      viewport: window.innerWidth,
      body: document.body.scrollWidth,
    }))
    expect(width.body, zone.id).toBeLessThanOrEqual(width.viewport + 1)
    expect(problems.errors.slice(before), zone.id).toEqual([])
  }

  expectNoProblems(problems)
})

test("l'enigme des pierres refuse une mauvaise sequence puis accepte la bonne", async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, baseSave({
    currentView: 'scene',
    currentZone: 'grotte',
    visitCount: { grotte: 1 },
    flags: ['fresque_observee', 'serment_chapelle', 'choix_transmission'],
  }))
  await page.goto('./', { waitUntil: 'networkidle' })
  await expect(page.getByRole('heading', { name: 'Grotte des Murmures' })).toBeVisible()
  await page.locator('.scene-narrative-copy p').click()

  await page.getByRole('button', { name: 'Pierre Lune' }).click()
  await expect(page.getByText("La pierre s'assombrit", { exact: false })).toBeVisible()
  for (const label of ['Pierre Spirale', 'Pierre Lune', 'Pierre Œil', 'Pierre Soleil']) {
    await page.getByRole('button', { name: label }).click()
    await page.waitForTimeout(120)
  }
  await expect(page.locator('section[aria-label="Puzzle résolu"]')).toHaveCount(1)
  expectNoProblems(problems)
})

test("l'enigme des lanternes refuse une mauvaise sequence puis accepte la bonne", async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, baseSave({
    currentView: 'scene',
    currentZone: 'crique_lanternes',
    unlockedZones: [...baseSave().unlockedZones as string[], 'crique_lanternes'],
    visitCount: { crique_lanternes: 1 },
    flags: ['marques_jetee_lues', 'serment_chapelle', 'choix_transmission'],
  }))
  await page.goto('./', { waitUntil: 'networkidle' })
  await expect(page.getByRole('heading', { name: 'Crique des Lanternes' })).toBeVisible()
  await page.locator('.scene-narrative-copy p').click()

  await page.getByRole('button', { name: 'Lanterne Marée haute' }).click()
  await expect(page.getByText("Une lanterne s'éteint", { exact: false })).toBeVisible()
  for (const label of ['Lanterne Marée basse', 'Lanterne Marée montante', 'Lanterne Marée haute', 'Lanterne Marée descendante']) {
    await page.getByRole('button', { name: label }).click()
    await page.waitForTimeout(120)
  }
  await expect(page.locator('section[aria-label="Énigme des lanternes résolue"]')).toHaveCount(1)
  expectNoProblems(problems)
})

test('le journal cherche, filtre et conserve une hypothese apres rechargement', async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, baseSave({
    flags: allFlagIds,
    cluesFound: allFlagIds,
  }))
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.keyboard.press('j')

  await page.getByRole('tab', { name: /^Indices/ }).click()
  const search = page.getByLabel('Rechercher dans les indices')
  await search.fill('marie')
  await expect(page.locator('#journal-tabpanel article').first()).toBeVisible()
  await expect(page.locator('#journal-tabpanel')).toContainText(/Marie|marie/)
  await search.fill('')
  await page.getByRole('button', { name: /^À relire/ }).click()
  await expect(page.getByRole('button', { name: /^À relire/ })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('tab', { name: /^Hypothèses/ }).click()
  const firstCard = page.getByRole('article').first()
  const firstOption = firstCard.getByRole('radio').first()
  await firstOption.click()
  const checkboxes = firstCard.getByRole('checkbox')
  const boxCount = await checkboxes.count()
  expect(boxCount).toBeGreaterThanOrEqual(2)
  await checkboxes.nth(0).check()
  await checkboxes.nth(1).check()
  await firstCard.getByRole('button', { name: "Retenir cette hypothèse" }).click()
  await expect(firstCard.getByText(/Hypothèse retenue/)).toBeVisible()

  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), SAVE_KEY)
  expect(Object.keys(saved.hypotheses ?? {}).length).toBeGreaterThan(0)

  await page.getByRole('button', { name: 'Fermer le journal' }).click()
  await page.reload({ waitUntil: 'networkidle' })
  await page.keyboard.press('j')
  await page.getByRole('tab', { name: /^Hypothèses/ }).click()
  await expect(page.getByText(/Hypothèse retenue/).first()).toBeVisible()
  expectNoProblems(problems)
})

test('Echap ferme un dialogue de scene et rend le focus au medaillon', async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, baseSave({
    currentView: 'scene',
    currentZone: 'village',
    visitCount: { village: 1 },
  }))
  await page.goto('./', { waitUntil: 'networkidle' })
  const hotspot = page.getByRole('button', { name: /Taverne/ })
  await hotspot.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continuer', exact: true })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(hotspot).toBeFocused()
  expectNoProblems(problems)
})

test('le mouvement reduit affiche les choix sans attendre la machine a ecrire', async ({ page }) => {
  const problems = collectProblems(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await seedSave(page, baseSave({
    currentView: 'scene',
    currentZone: 'village',
    visitCount: { village: 1 },
  }))
  await page.goto('./', { waitUntil: 'networkidle' })
  await expect(page.getByText('Que faites-vous ?')).toBeVisible({ timeout: 2_000 })
  const animation = await page.locator('.scene-image').evaluate((element) => getComputedStyle(element).animationName)
  expect(animation).toBe('none')
  expectNoProblems(problems)
})

test("l'inventaire et les choix tiennent dans 320 px", async ({ page }) => {
  const problems = collectProblems(page)
  await page.setViewportSize({ width: 320, height: 568 })
  await seedSave(page, baseSave({
    currentView: 'scene',
    currentZone: 'village',
    visitCount: { village: 1 },
  }))
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.locator('.scene-narrative-copy p').click()
  await expect(page.getByRole('button', { name: /^Inventaire/ })).toBeVisible()
  await page.getByRole('button', { name: /^Inventaire/ }).click()
  await page.getByRole('button', { name: 'Objet : Pelle rouillée' }).click()
  await expect(page.getByRole('heading', { name: 'Pelle rouillée' })).toBeVisible()
  const width = await page.evaluate(() => ({ viewport: window.innerWidth, body: document.body.scrollWidth }))
  expect(width.body).toBeLessThanOrEqual(width.viewport + 1)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('heading', { name: 'Pelle rouillée' })).toHaveCount(0)
  expectNoProblems(problems)
})
