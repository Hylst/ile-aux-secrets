import { expect, test } from '@playwright/test'
import { collectProblems, expectNoProblems, seedSave, completedTreasureSave, skipSceneText } from './helpers'

const viewports = [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
]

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
