import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import {
  baseSave,
  collectProblems,
  expectNoProblems,
  readSave,
  seedSave,
  skipSceneText,
} from './helpers'

const finaleZones = ['plage_aube', 'chapelle_memoires_fin', 'quai_derniere_maree']

function finaleSave(overrides: Record<string, unknown> = {}) {
  return baseSave({
    currentView: 'scene',
    currentZone: 'plage',
    discoveredZones: ['plage', ...finaleZones],
    unlockedZones: ['plage', ...finaleZones],
    visitCount: { plage: 1 },
    gameCompleted: true,
    completedEndingId: 'tresor_trouve',
    endingHistory: ['tresor_trouve'],
    chapterId: 'consequences',
    ...overrides,
  })
}

async function readHotspot(page: import('@playwright/test').Page, name: string | RegExp) {
  await page.getByRole('button', { name }).first().click()
  await page.getByRole('button', { name: 'Continuer', exact: true }).click()
}

test.describe('la dernière marée', () => {
  test('va de la plage au quai, scelle la page et l’exporte en texte', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, finaleSave())
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.getByText('Plage du Naufrage', { exact: true }).first()).toBeVisible()
    await skipSceneText(page)

    await page.getByRole('button', { name: /Suivre la dernière marée/ }).click()
    await expect(page.getByText('La Plage au petit matin', { exact: true }).first()).toBeVisible()
    await skipSceneText(page)
    await readHotspot(page, /La boîte de laiton/)

    await page.getByRole('button', { name: /Monter à la chapelle des Mémoires/ }).click()
    await expect(page.getByText('La Chapelle des Mémoires, à sec', { exact: true }).first()).toBeVisible()
    await skipSceneText(page)
    await readHotspot(page, /La plume de laiton/)

    await page.getByRole('button', { name: /Descendre au quai/ }).click()
    await expect(page.getByText('Le Quai, dernière marée', { exact: true }).first()).toBeVisible()
    await skipSceneText(page)
    await readHotspot(page, /Le sceau des veilleurs/)

    await page.getByRole('button', { name: /Partir avec la page/ }).click()
    await expect(page.locator('[data-map-marker]')).toHaveCount(18)

    const saved = await readSave(page)
    expect(saved.flags).toEqual(expect.arrayContaining(['derniere_maree_choisie', 'derniere_maree_partir']))
    expect(saved.choiceHistory).toContain('derniere_maree')
    expect(saved.inventory).toEqual(expect.arrayContaining(['page_derniere_maree', 'plume_laiton', 'sceau_veilleurs']))

    await page.keyboard.press('j')
    await expect(page.getByRole('dialog', { name: 'Journal de bord' })).toBeVisible()
    await page.getByRole('tab', { name: 'Page finale' }).click()
    await expect(page.getByRole('heading', { name: 'La dernière marée' })).toBeVisible()
    await expect(page.getByText('Épilogue', { exact: true })).toBeVisible()
    await expect(page.getByText(/Vous partez\./).first()).toBeVisible()

    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Exporter la page finale en texte' }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toMatch(/^ile-aux-secrets-page-finale-\d{4}-\d{2}-\d{2}\.txt$/)
    const path = await download.path()
    const text = await readFile(path!, 'utf8')
    expect(text).toContain('Journal de la dernière marée')
    expect(text).toContain('Décision : Partir avec la page')
    expect(text).toContain("Le sort d'Étienne reste ouvert")
    expect(text).not.toMatch(/[—–]/)

    expectNoProblems(problems)
  })

  test('garde les trois gestes exclusifs une fois la page scellée', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, finaleSave({
      currentZone: 'quai_derniere_maree',
      visitCount: { quai_derniere_maree: 1 },
      inventory: [...baseSave().inventory as string[], 'sceau_veilleurs'],
      flags: ['sceau_veilleurs_pris', 'derniere_maree_choisie', 'derniere_maree_rester'],
      choiceHistory: ['derniere_maree'],
    }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.getByText('Le Quai, dernière marée', { exact: true }).first()).toBeVisible()
    await skipSceneText(page)

    for (const label of [/Rester et tenir la veille/, /Partir avec la page/, /Laisser la page et revenir/]) {
      await expect(page.getByRole('button', { name: label })).toHaveAttribute('aria-disabled', 'true')
    }
    await expect(page.getByText('Cette option a déjà été choisie.').first()).toBeVisible()
    expectNoProblems(problems)
  })

  test('exige le sceau en main pour les trois gestes finaux', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, finaleSave({
      currentZone: 'quai_derniere_maree',
      visitCount: { quai_derniere_maree: 1 },
      flags: ['sceau_veilleurs_pris'],
    }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.getByText('Le Quai, dernière marée', { exact: true }).first()).toBeVisible()
    await skipSceneText(page)

    for (const label of [/Rester et tenir la veille/, /Partir avec la page/, /Laisser la page et revenir/]) {
      await expect(page.getByRole('button', { name: label })).toHaveAttribute('aria-disabled', 'true')
    }
    await expect(page.getByText('Objet requis : Sceau des veilleurs').first()).toBeVisible()
    expectNoProblems(problems)
  })

  test('n’affiche pas la page finale avant la décision', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, baseSave({ currentView: 'map' }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await page.keyboard.press('j')
    await expect(page.getByRole('dialog', { name: 'Journal de bord' })).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Page finale' })).toHaveCount(0)
    expectNoProblems(problems)
  })
})
