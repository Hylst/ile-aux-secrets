import { expect, test } from '@playwright/test'
import {
  closeDialog,
  collectProblems,
  completedTreasureSave,
  expectNoProblems,
  freshSave,
  openHotspot,
  readSave,
  returnToMap,
  seedSave,
  skipSceneText,
} from './helpers'

const FRAGMENT_FLAGS = [
  'fragment_trace_origine',
  'fragment_corrections_etienne',
  'fragment_corrections_marie',
]

function archiveSave(overrides: Record<string, unknown> = {}) {
  return freshSave({
    currentView: 'map',
    currentZone: null,
    discoveredZones: ['plage', 'foret', 'clairiere', 'grotte', 'village', 'archives_maritimes'],
    unlockedZones: ['plage', 'foret', 'clairiere', 'grotte', 'village', 'archives_maritimes', 'observatoire_nuit', 'phare'],
    ...overrides,
  })
}

test('le calque du portulan se lit aux archives et rejoint le journal', async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, archiveSave())
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)

  await page.locator('[data-map-marker="archives_maritimes"]').click()
  await expect(page.getByRole('heading', { name: 'Archives Maritimes' })).toBeVisible()
  await skipSceneText(page)
  await openHotspot(page, 'Calque du portulan')
  await expect(page.getByText('1782', { exact: false }).first()).toBeVisible()
  await expect(page.getByText('signature', { exact: false }).first()).toBeVisible()
  await closeDialog(page)

  await page.keyboard.press('j')
  await page.getByRole('tab', { name: /^Indices/ }).click()
  await expect(page.getByRole('heading', { name: 'Le calque du portulan' })).toBeVisible()
  await expect(page.getByText('archives maritimes', { exact: false }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Fermer le journal' }).click()

  await returnToMap(page)
  const save = await readSave(page)
  expect(save.flags).toContain('fragment_trace_origine')
  expect(save.cluesFound).toContain('fragment_trace_origine')

  await page.getByRole('button', { name: 'Calques de la carte' }).click()
  const original = page.getByRole('checkbox', { name: /Tracé d'origine/ })
  await expect(original).toBeChecked()
  await expect(page.locator('[data-map-layer="origine"]')).toHaveCount(1)
  expectNoProblems(problems)
})

test('les trois calques se superposent, se désactivent au clavier et respectent le mouvement réduit', async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, completedTreasureSave({ cluesFound: FRAGMENT_FLAGS, flags: FRAGMENT_FLAGS }))
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)

  await page.getByRole('button', { name: 'Calques de la carte' }).click()
  await expect(page.getByRole('dialog', { name: 'Calques de la carte' })).toBeVisible()
  for (const label of ['Tracé d\'origine', "Corrections d'Étienne", 'Corrections de Marie']) {
    await expect(page.getByRole('checkbox', { name: new RegExp(label) })).toBeChecked()
  }
  await expect(page.locator('[data-map-layer]')).toHaveCount(3)

  const marie = page.getByRole('checkbox', { name: /Corrections de Marie/ })
  await marie.focus()
  await page.keyboard.press('Space')
  await expect(marie).not.toBeChecked()
  await expect(page.locator('[data-map-layer="marie"]')).toHaveCount(0)
  await expect(page.locator('[data-map-layer]')).toHaveCount(2)

  const origine = page.getByRole('checkbox', { name: /Tracé d'origine/ })
  await origine.focus()
  await page.keyboard.press('Space')
  await expect(page.locator('[data-map-layer]')).toHaveCount(1)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  const group = page.locator('[data-map-layer="etienne"]')
  await expect(group).toHaveCount(1)
  expect(await group.evaluate((element) => getComputedStyle(element).animationName)).toBe('none')
  expect(await group.evaluate((element) => getComputedStyle(element).strokeDashoffset)).toBe('0px')

  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Calques de la carte' })).toHaveCount(0)
  expectNoProblems(problems)
})

test('la faille du calque de Marie ouvre la chapelle basse après une première fin', async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, completedTreasureSave({
    currentView: 'scene',
    currentZone: 'chapelle_memoires',
    discoveredZones: ['plage', 'foret', 'chapelle_memoires'],
    unlockedZones: ['plage', 'foret', 'chapelle_memoires'],
    visitCount: { chapelle_memoires: 1 },
    flags: ['serment_chapelle', 'fragment_corrections_marie'],
    cluesFound: ['fragment_corrections_marie'],
  }))
  await page.goto('./', { waitUntil: 'networkidle' })
  await expect(page.getByRole('heading', { name: 'Chapelle des Mémoires' })).toBeVisible()
  await skipSceneText(page)

  const route = page.getByRole('button', { name: 'Descendre par la faille du calque de Marie' })
  await expect(route).toBeVisible()
  await route.click()
  await expect(page.getByRole('heading', { name: 'Chapelle Basse' })).toBeVisible()

  const save = await readSave(page)
  expect(save.flags).toContain('route_chapelle_basse')
  expect(save.discoveredZones).toContain('chapelle_basse')
  expect(save.endingHistory).toEqual(['tresor_trouve'])
  expectNoProblems(problems)
})

test('la faille reste cachée avant la première fin ou sans le troisième fragment', async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, freshSave({
    currentView: 'scene',
    currentZone: 'chapelle_memoires',
    discoveredZones: ['plage', 'foret', 'chapelle_memoires'],
    unlockedZones: ['plage', 'foret', 'chapelle_memoires'],
    visitCount: { chapelle_memoires: 1 },
    flags: ['serment_chapelle', 'fragment_corrections_marie'],
    cluesFound: ['fragment_corrections_marie'],
  }))
  await page.goto('./', { waitUntil: 'networkidle' })
  await expect(page.getByRole('heading', { name: 'Chapelle des Mémoires' })).toBeVisible()
  await skipSceneText(page)
  await expect(page.getByRole('button', { name: 'Descendre par la faille du calque de Marie' })).toHaveCount(0)
  expectNoProblems(problems)
})

test('les calques tiennent en 320 px sans débordement', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 568 } })
  const page = await context.newPage()
  const problems = collectProblems(page)
  await context.addInitScript(({ key, value }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value))
  }, {
    key: 'ile_aux_secrets_v2_save',
    value: completedTreasureSave({ cluesFound: FRAGMENT_FLAGS, flags: FRAGMENT_FLAGS }),
  })
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)

  await page.getByRole('button', { name: 'Calques de la carte' }).click()
  await expect(page.getByRole('dialog', { name: 'Calques de la carte' })).toBeVisible()
  await expect(page.getByRole('checkbox', { name: /Corrections de Marie/ })).toBeVisible()
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(1)
  expectNoProblems(problems)
  await context.close()
})
