import { expect, test } from '@playwright/test'
import { collectProblems, expectNoProblems, seedSave, completedTreasureSave, skipSceneText } from './helpers'

const viewports = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
]

test('l ecran titre tient en 320 px avec les deux emplacements', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 568 } })
  const page = await context.newPage()
  const problems = collectProblems(page)
  const overflow = async () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

  await context.addInitScript(({ key, value }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value))
  }, { key: 'ile_aux_secrets_v2_save', value: completedTreasureSave({ currentView: 'title', playerName: 'Camille' }) })
  await context.addInitScript(() => {
    const key = 'ile_aux_secrets_v2_save:slot2'
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
      schemaVersion: 6, currentView: 'map', playerName: 'Noé', discoveredZones: [], inventory: [], unlockedZones: ['plage', 'foret'],
    }))
  })

  await page.goto('./', { waitUntil: 'networkidle' })
  await expect(page.getByText('Camille', { exact: false })).toBeVisible()
  await expect(page.getByText('Noé', { exact: false })).toBeVisible()
  expect(await overflow(), 'debordement de l ecran titre').toBeLessThanOrEqual(1)

  expectNoProblems(problems)
  await context.close()
})

test('le zoom 200 % ne cree pas de debordement horizontal', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  const problems = collectProblems(page)
  const overflow = async () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

  await context.addInitScript(({ key, value }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value))
  }, { key: 'ile_aux_secrets_v2_save', value: completedTreasureSave() })

  await page.goto('./', { waitUntil: 'networkidle' })
  await expect(page.locator('[data-map-marker]')).toHaveCount(18)
  await page.evaluate(() => { document.documentElement.style.zoom = '2' })
  await page.waitForTimeout(300)
  expect(await overflow(), 'debordement de la carte au zoom 200 %').toBeLessThanOrEqual(1)

  await page.locator('[data-map-marker="plage"]').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Que faites-vous ?')).toBeVisible()
  await skipSceneText(page)
  expect(await overflow(), 'debordement de la scene au zoom 200 %').toBeLessThanOrEqual(1)

  await page.keyboard.press('j')
  await expect(page.getByRole('tab').first()).toBeVisible()
  expect(await overflow(), 'debordement du journal au zoom 200 %').toBeLessThanOrEqual(1)

  expectNoProblems(problems)
  await context.close()
})

for (const viewport of viewports) {
  test(`cinq viewports sans debordement, ${viewport.width} x ${viewport.height}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport })
    const page = await context.newPage()
    const problems = collectProblems(page)
    const overflow = async () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

    await context.addInitScript(({ key, value }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value))
    }, { key: 'ile_aux_secrets_v2_save', value: completedTreasureSave() })

    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.locator('[data-map-marker]')).toHaveCount(18)
    expect(await overflow(), 'debordement de la carte').toBeLessThanOrEqual(1)

    await page.locator('[data-map-marker="plage"]').click()
    await expect(page.getByText('Que faites-vous ?')).toBeVisible()
    await skipSceneText(page)
    expect(await overflow(), 'debordement de la scene').toBeLessThanOrEqual(1)

    await page.keyboard.press('j')
    await expect(page.getByRole('tab').first()).toBeVisible()
    expect(await overflow(), 'debordement du journal').toBeLessThanOrEqual(1)
    await page.getByRole('button', { name: 'Fermer le journal' }).click()

    expectNoProblems(problems)
    await context.close()
  })
}
