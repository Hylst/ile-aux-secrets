import { expect, test } from '@playwright/test'
import { baseSave, collectProblems, expectNoProblems } from './helpers'

const SLOT_1_KEY = 'ile_aux_secrets_v2_save'
const SLOT_2_KEY = 'ile_aux_secrets_v2_save:slot2'
const ACTIVE_SLOT_KEY = 'ile_aux_secrets_v2_save:active-slot'

test.describe('deux emplacements de sauvegarde', () => {
  test('commence dans l’emplacement 2, garde l’emplacement 1 et recharge le bon', async ({ page }) => {
    const problems = collectProblems(page)
    await page.goto('./', { waitUntil: 'networkidle' })
    await page.evaluate(() => localStorage.clear())
    await page.reload({ waitUntil: 'networkidle' })

    await page.getByRole('button', { name: "Commencer dans l'emplacement 2" }).click()
    await page.locator('#player-name').fill('Noé')
    await page.getByText("L'aventure", { exact: true }).click()
    await page.getByRole('button', { name: 'Ouvrir le carnet' }).click()
    await page.getByRole('button', { name: "Passer l'introduction" }).click()
    await expect(page.locator('[data-map-marker]')).toHaveCount(18)

    await expect.poll(async () => page.evaluate((key) => localStorage.getItem(key), SLOT_2_KEY)).not.toBeNull()
    expect(await page.evaluate((key) => localStorage.getItem(key), ACTIVE_SLOT_KEY)).toBe('2')
    const slot2 = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), SLOT_2_KEY)
    expect(slot2.playerName).toBe('Noé')

    await page.evaluate(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), {
      key: SLOT_1_KEY,
      value: baseSave({ playerName: 'Ancienne' }),
    })
    await page.reload({ waitUntil: 'networkidle' })
    await page.keyboard.press('Escape')
    await page.getByRole('dialog', { name: 'Menu pause' }).getByRole('button', { name: 'Écran titre' }).click()

    await expect(page.getByText('Emplacement 2 · actif')).toBeVisible()
    await expect(page.getByText('Noé', { exact: false })).toBeVisible()
    await expect(page.getByText('Ancienne', { exact: false })).toBeVisible()

    await page.getByRole('button', { name: "Reprendre l'emplacement 1" }).click()
    await expect(page.locator('[data-map-marker]')).toHaveCount(18)
    expect(await page.evaluate((key) => localStorage.getItem(key), ACTIVE_SLOT_KEY)).toBe('1')

    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog', { name: 'Menu pause' }).getByText('Emplacement 1 actif')).toBeVisible()
    expectNoProblems(problems)
  })
})
