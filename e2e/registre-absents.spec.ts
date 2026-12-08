import { expect, test } from '@playwright/test'
import { baseSave, collectProblems, expectNoProblems, readSave, seedSave, skipSceneText } from './helpers'

const archives = baseSave({
  currentView: 'scene',
  currentZone: 'archives_maritimes',
  discoveredZones: ['archives_maritimes', 'crique_lanternes', 'plage', 'foret', 'village', 'montagne', 'chapelle_memoires'],
  unlockedZones: ['archives_maritimes', 'crique_lanternes', 'plage', 'foret', 'village', 'montagne', 'chapelle_memoires'],
  visitCount: { archives_maritimes: 1 },
  flags: ['registre_veilleurs', 'serment_chapelle', 'fresque_observee', 'initiales_dechiffrees'],
  gameCompleted: true,
  completedEndingId: 'tresor_trouve',
  endingHistory: ['tresor_trouve'],
  chapterId: 'consequences',
})

async function readHotspot(page: import('@playwright/test').Page, name: RegExp) {
  await page.getByRole('button', { name }).click()
  await page.getByRole('button', { name: 'Continuer', exact: true }).click()
}

test.describe('registre des absents', () => {
  test('parcourt le greffe, les douanes et le quai, puis publie la radiation', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, archives)
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: 'Archives Maritimes' })).toBeVisible()
    await skipSceneText(page)

    await page.getByRole('button', { name: /Ouvrir la porte du greffe maritime/ }).click()
    await expect(page.getByRole('heading', { name: 'Le Greffe Maritime' })).toBeVisible()
    await skipSceneText(page)

    await readHotspot(page, /Jeanne Vasseur/)
    await readHotspot(page, /Registre des radiations/)
    await readHotspot(page, /Note de service/)
    await readHotspot(page, /Cachet de la capitainerie/)

    await page.getByRole('button', { name: /Passer à la salle des douanes/ }).click()
    await expect(page.getByRole('heading', { name: 'La Salle des Douanes' })).toBeVisible()
    await skipSceneText(page)
    await readHotspot(page, /Bordereau de douane/)
    await readHotspot(page, /Liste des navires/)

    await page.getByRole('button', { name: /Sortir sur le quai des lettres/ }).click()
    await expect(page.getByRole('heading', { name: 'Le Quai des Lettres' })).toBeVisible()
    await skipSceneText(page)
    await readHotspot(page, /Lettre de rappel/)
    await readHotspot(page, /Photographie du quai/)
    await readHotspot(page, /Registre des absences/)

    await page.getByRole('button', { name: /Monter à la maison de la capitainerie/ }).click()
    await expect(page.getByRole('heading', { name: 'La Maison de la Capitainerie' })).toBeVisible()
    await skipSceneText(page)
    await readHotspot(page, /Bureau du capitaine/)

    await page.getByRole('button', { name: /Rendre la radiation publique/ }).click()
    await expect(page.locator('[data-map-marker]')).toHaveCount(18)

    const saved = await readSave(page)
    expect(saved.flags).toEqual(expect.arrayContaining(['radiation_choisie', 'radiation_publique']))
    expect(saved.endingHistory).toEqual(['tresor_trouve'])
    expect(saved.cluesFound).toEqual(expect.arrayContaining([
      'registre_radiation', 'note_service_1986', 'cachet_capitainerie', 'bordereau_douane',
      'liste_navires', 'lettre_rappel', 'photo_quai_1986', 'registre_absences',
    ]))
    expect((saved.journalEntries as Array<{ text?: string }>).some((entry) => entry.text?.includes('rendue publique'))).toBe(true)
    expectNoProblems(problems)
  })

  test('remet la radiation à Émile quand la rencontre a eu lieu', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, baseSave({
      currentView: 'scene',
      currentZone: 'maison_capitainerie',
      discoveredZones: ['maison_capitainerie', 'greffe_maritime', 'quai_lettres'],
      unlockedZones: ['maison_capitainerie', 'greffe_maritime', 'quai_lettres'],
      visitCount: { maison_capitainerie: 1 },
      flags: ['registre_radiation_lu', 'registre_absences_lu', 'emile_rencontre'],
      gameCompleted: true,
      completedEndingId: 'tresor_trouve',
      endingHistory: ['tresor_trouve'],
      chapterId: 'consequences',
    }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: 'La Maison de la Capitainerie' })).toBeVisible()
    await skipSceneText(page)

    await page.getByRole('button', { name: /Remettre la radiation à Émile sans la lire/ }).click()
    await expect(page.locator('[data-map-marker]')).toHaveCount(18)
    const saved = await readSave(page)
    expect(saved.flags).toEqual(expect.arrayContaining(['radiation_choisie', 'radiation_emile']))
    expectNoProblems(problems)
  })

  test('garde le geste vers Émile indisponible sans la rencontre, puis archive la radiation', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, baseSave({
      currentView: 'scene',
      currentZone: 'maison_capitainerie',
      discoveredZones: ['maison_capitainerie', 'greffe_maritime', 'quai_lettres'],
      unlockedZones: ['maison_capitainerie', 'greffe_maritime', 'quai_lettres'],
      visitCount: { maison_capitainerie: 1 },
      flags: ['registre_radiation_lu', 'registre_absences_lu', 'jeanne_rencontre'],
      gameCompleted: true,
      completedEndingId: 'tresor_trouve',
      endingHistory: ['tresor_trouve'],
      chapterId: 'consequences',
    }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: 'La Maison de la Capitainerie' })).toBeVisible()
    await skipSceneText(page)

    const toEmile = page.getByRole('button', { name: /Remettre la radiation à Émile sans la lire/ })
    await expect(toEmile).toHaveAttribute('aria-disabled', 'true')
    await page.getByRole('button', { name: /Laisser la radiation dans les archives/ }).click()
    await expect(page.locator('[data-map-marker]')).toHaveCount(18)

    const saved = await readSave(page)
    expect(saved.flags).toEqual(expect.arrayContaining(['radiation_choisie', 'radiation_archivee']))
    expect(saved.flags).not.toContain('radiation_emile')
    expectNoProblems(problems)
  })
})
