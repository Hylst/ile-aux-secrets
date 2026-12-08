import { expect, test } from '@playwright/test'
import {
  baseSave,
  collectProblems,
  expectNoProblems,
  finishEnding,
  readSave,
  seedSave,
  skipSceneText,
} from './helpers'

const chapterZones = ['archives_publiques', 'bureau_conservateur', 'salle_audience', 'cour_capitainerie']

function chapterSave(overrides: Record<string, unknown> = {}) {
  return baseSave({
    currentView: 'scene',
    currentZone: 'maison_capitainerie',
    discoveredZones: ['maison_capitainerie', ...chapterZones],
    unlockedZones: ['maison_capitainerie', ...chapterZones],
    visitCount: { maison_capitainerie: 1 },
    flags: ['registre_radiation_lu'],
    gameCompleted: true,
    completedEndingId: 'tresor_trouve',
    endingHistory: ['tresor_trouve'],
    chapterId: 'consequences',
    ...overrides,
  })
}

const courFlags = [
  'conservatrice_rencontree',
  'inventaire_fonds_moreau',
  'registre_communications',
  'copie_marie_1961',
  'demande_musee_1986',
  'refus_famille_2004',
  'acte_notoriete',
  'enigme_dates_resolue',
  'enigme_cachets_resolue',
]

async function readHotspot(page: import('@playwright/test').Page, name: string | RegExp) {
  await page.getByRole('button', { name }).first().click()
  await page.getByRole('button', { name: 'Continuer', exact: true }).click()
}

test.describe('le procès des cartes', () => {
  test('ouvre le chapitre après la radiation, résout les deux énigmes et publie les copies', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, chapterSave())
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: 'La Maison de la Capitainerie' })).toBeVisible()
    await skipSceneText(page)

    const convocation = page.getByRole('button', { name: /Suivre la convocation aux archives publiques/ })
    await expect(convocation).toHaveAttribute('aria-disabled', 'true')

    await page.evaluate(() => {
      const key = 'ile_aux_secrets_v2_save'
      const current = JSON.parse(localStorage.getItem(key) ?? '{}')
      current.flags = [...new Set([...(current.flags ?? []), 'radiation_choisie'])]
      localStorage.setItem(key, JSON.stringify(current))
    })
    await page.reload({ waitUntil: 'networkidle' })
    await skipSceneText(page)
    await page.getByRole('button', { name: /Suivre la convocation aux archives publiques/ }).click()
    await expect(page.getByRole('heading', { name: 'Les Archives Publiques' })).toBeVisible()
    await skipSceneText(page)

    await readHotspot(page, /Inventaire du fonds Moreau/)
    await readHotspot(page, /Registre des communications/)
    await readHotspot(page, /Copie manuscrite de 1961/)

    await expect(page.locator('[data-document="dates"]').first()).toBeVisible()
    await page.locator('[data-document="dates"][data-document-id="communications"]').click()
    await expect(page.getByText(/Les dates ne s'enchaînent pas ainsi/)).toBeVisible()
    for (const id of ['inventaire', 'copie', 'communications']) {
      await page.locator(`[data-document="dates"][data-document-id="${id}"]`).click()
    }
    await expect(page.getByText(/1897, 1961, 1986/)).toBeVisible()

    await page.getByRole('button', { name: /Entrer dans le bureau de la conservatrice/ }).click()
    await expect(page.getByRole('heading', { name: 'Le Bureau de la Conservatrice' })).toBeVisible()
    await skipSceneText(page)
    await readHotspot(page, /Hélène Vautier, conservatrice/)
    await readHotspot(page, /Demande de communication de 1986/)
    await readHotspot(page, /Refus de 2004/)

    await page.getByRole('button', { name: /Entrer dans la salle d'audience/ }).click()
    await expect(page.getByRole('heading', { name: "La Salle d'Audience" })).toBeVisible()
    await skipSceneText(page)
    await readHotspot(page, /Acte de notoriété/)

    await expect(page.locator('[data-document="cachets"]').first()).toBeVisible()
    for (const id of ['port', 'musee', 'archives']) {
      await page.locator(`[data-document="cachets"][data-document-id="${id}"]`).click()
    }
    await expect(page.getByText(/Le port a expédié, le musée a reçu, les archives ont classé/)).toBeVisible()

    await page.getByRole('button', { name: /Descendre dans la cour de la capitainerie/ }).click()
    await expect(page.getByRole('heading', { name: 'La Cour de la Capitainerie' })).toBeVisible()
    await skipSceneText(page)
    await page.getByRole('button', { name: /Publier les copies/ }).click()
    await expect(page.locator('[data-map-marker]')).toHaveCount(18)

    const saved = await readSave(page)
    expect(saved.flags).toEqual(expect.arrayContaining([
      'enigme_dates_resolue',
      'enigme_cachets_resolue',
      'verdict_choisi',
      'verdict_publie',
    ]))
    expect(saved.choiceHistory).toContain('verdict_copies')
    expect(saved.cluesFound).toEqual(expect.arrayContaining([
      'inventaire_fonds_moreau',
      'registre_communications',
      'copie_marie_1961',
      'demande_musee_1986',
      'refus_famille_2004',
      'acte_notoriete',
    ]))
    expect((saved.journalEntries as Array<{ text?: string }>).some((entry) => entry.text?.includes('je publie les copies'))).toBe(true)
    expect(saved.endingHistory).toEqual(['tresor_trouve'])
    expectNoProblems(problems)
  })

  test('rend les trois verdicts exclusifs une fois la décision prise', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, chapterSave({
      currentZone: 'cour_capitainerie',
      visitCount: { cour_capitainerie: 1 },
      flags: [...courFlags, 'verdict_choisi', 'verdict_publie'],
      choiceHistory: ['verdict_copies'],
    }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: 'La Cour de la Capitainerie' })).toBeVisible()
    await skipSceneText(page)

    for (const label of [/Publier les copies/, /Protéger les originaux/, /Rendre les copies à la famille/]) {
      await expect(page.getByRole('button', { name: label })).toHaveAttribute('aria-disabled', 'true')
    }
    await expect(page.getByRole('button', { name: /Rester et tenir la salle ouverte/ })).toHaveAttribute('aria-disabled', 'false')

    const saved = await readSave(page)
    expect(saved.choiceHistory).toEqual(['verdict_copies'])
    expectNoProblems(problems)
  })

  test('enregistre Le Dernier Veilleur comme cinquième fin sans effacer les quatre autres', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, chapterSave({
      currentZone: 'cour_capitainerie',
      visitCount: { cour_capitainerie: 1 },
      flags: courFlags,
      endingHistory: ['tresor_trouve', 'explorateur_complet', 'depart_sans_tresor', 'la_passeuse'],
    }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: 'La Cour de la Capitainerie' })).toBeVisible()
    await skipSceneText(page)

    await page.getByRole('button', { name: /Rester et tenir la salle ouverte/ }).click()
    await expect(page.getByRole('heading', { name: 'Le Dernier Veilleur' })).toBeVisible({ timeout: 20_000 })
    await finishEnding(page)
    await expect(page.getByText('5/5 fins')).toBeVisible()
    await expect(page.getByText('Le Dernier Veilleur', { exact: true }).first()).toBeVisible()

    const saved = await readSave(page)
    expect(saved.endingHistory).toEqual([
      'tresor_trouve',
      'explorateur_complet',
      'depart_sans_tresor',
      'la_passeuse',
      'le_dernier_veilleur',
    ])
    expect(saved.completedEndingId).toBe('le_dernier_veilleur')
    expectNoProblems(problems)
  })
})
