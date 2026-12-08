import { readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { baseSave, collectProblems, expectNoProblems, seedSave, skipSceneText } from './helpers'

declare global {
  interface Window {
    axe: {
      run: (context: Document, options: { runOnly: { type: string; values: string[] } }) => Promise<{
        violations: Array<{ id: string; nodes: Array<{ target: string[]; failureSummary?: string }> }>
      }>
    }
  }
}

const axeSource = readFileSync(path.join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js'), 'utf8')

async function expectReadableContrast(page: Page, label: string) {
  await page.addScriptTag({ content: axeSource })
  const result = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'rule', values: ['color-contrast'] } }))
  const details = result.violations.flatMap((violation) =>
    violation.nodes.map((node) => `${node.target.join(' ')} ${node.failureSummary ?? ''}`),
  )
  expect(details, `contraste insuffisant : ${label}`).toEqual([])
}

test.describe('contrastes mesurés', () => {
  test('carte, états verrouillés, scène, journal et fiches restent lisibles', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, baseSave({
      flags: ['message_radio', 'voix_etienne', 'appel_chapelle', 'serment_chapelle', 'fresque_observee'],
      cluesFound: ['message_radio', 'voix_etienne', 'appel_chapelle'],
      journalEntries: [
        { id: 'lieu-plage', text: 'La plage garde les traces du naufrage.', timestamp: Date.now(), category: 'lieu', zoneId: 'plage' },
        { id: 'objet-pelle', text: 'La pelle rouillée a servi à creuser.', timestamp: Date.now(), category: 'objet', itemId: 'pelle' },
      ],
    }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.locator('[data-map-marker]')).toHaveCount(18)
    await expectReadableContrast(page, 'carte et lieux verrouillés')

    await page.locator('[data-map-marker="plage"]').focus()
    await page.keyboard.press('Enter')
    await expect(page.getByText('Que faites-vous ?')).toBeVisible()
    await skipSceneText(page)
    await expectReadableContrast(page, 'scène')

    await page.keyboard.press('j')
    await expect(page.getByRole('dialog', { name: 'Journal de bord' })).toBeVisible()
    await page.waitForTimeout(450)
    await page.getByRole('tab', { name: /^Indices/ }).click()
    await expect(page.getByRole('heading', { name: /message de la station|Le message/i }).first()).toBeVisible()
    await expectReadableContrast(page, 'fiches d’indice')

    await page.getByRole('tab', { name: /^Voix/ }).click()
    await expect(page.getByRole('heading', { name: 'Carnet sonore' })).toBeVisible()
    await expectReadableContrast(page, 'carnet sonore')

    for (const tab of ['Lieux', 'Objets', 'Personnages', 'Hypothèses', 'Événements', 'Fins', 'Objectifs']) {
      await page.getByRole('tab', { name: new RegExp(`^${tab}`) }).click()
      await page.waitForTimeout(100)
      await expectReadableContrast(page, `onglet ${tab}`)
    }

    expectNoProblems(problems)
  })
})
