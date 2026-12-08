import { expect, test } from '@playwright/test'
import { baseSave, collectProblems, expectNoProblems, seedSave } from './helpers'

const fragments = ['fragment_trace_origine', 'fragment_corrections_etienne', 'fragment_corrections_marie']

test.describe('parcours au clavier', () => {
  test('la carte, les calques et le carnet sonore se commandent sans souris', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, baseSave({ cluesFound: fragments, flags: [...fragments, 'message_radio', 'voix_etienne', 'appel_chapelle'] }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.locator('[data-map-marker]')).toHaveCount(18)
    await expect(page.locator('[data-map-layer]')).toHaveCount(3)

    const layersButton = page.getByRole('button', { name: 'Calques de la carte' })
    await layersButton.focus()
    await page.keyboard.press('Enter')
    const panel = page.getByRole('dialog', { name: 'Calques de la carte' })
    await expect(panel).toBeVisible()
    await expect(panel.getByRole('checkbox').first()).toBeFocused()
    await page.keyboard.press('Space')
    await expect(page.locator('[data-map-layer]')).toHaveCount(2)
    await page.keyboard.press('Escape')
    await expect(panel).toHaveCount(0)
    await expect(layersButton).toBeFocused()

    await page.locator('[data-map-marker="plage"]').focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { name: 'Plage du Naufrage' })).toBeVisible()

    await page.keyboard.press('j')
    const lieux = page.getByRole('tab', { name: /^Lieux/ })
    await expect(page.getByRole('dialog', { name: 'Journal de bord' })).toBeVisible()
    // Le piège de focus du journal place le premier contrôle après l'ouverture.
    await page.waitForTimeout(150)
    await lieux.focus()
    for (const label of ['Objets', 'Personnages', 'Indices', 'Voix']) {
      await page.keyboard.press('ArrowRight')
      await expect(page.getByRole('tab', { name: new RegExp(`^${label}`) })).toBeFocused()
    }
    await expect(page.getByRole('tab', { name: /^Voix/ })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('heading', { name: 'Carnet sonore' })).toBeVisible()

    let reachedPlayer = false
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab')
      const label = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '')
      if (label.startsWith('Écouter')) {
        reachedPlayer = true
        break
      }
    }
    expect(reachedPlayer, 'le bouton de lecture doit être atteignable au clavier').toBe(true)
    await page.keyboard.press('Space')
    await expect.poll(async () => page.evaluate(() => {
      const button = document.activeElement as HTMLElement | null
      return button?.getAttribute('aria-pressed') ?? ''
    })).toBe('true')
    expectNoProblems(problems)
  })
})
