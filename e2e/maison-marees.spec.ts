import { expect, test } from '@playwright/test'
import { baseSave, collectProblems, expectNoProblems, readSave, seedSave, skipSceneText } from './helpers'

const cuisine = baseSave({
  currentView: 'scene',
  currentZone: 'maison_emile',
  discoveredZones: ['maison_emile', 'village', 'plage', 'foret', 'clairiere', 'grotte', 'montagne', 'chapelle_memoires', 'maison_emile_seuil'],
  unlockedZones: ['maison_emile', 'village', 'plage', 'foret', 'clairiere', 'grotte', 'montagne', 'chapelle_memoires', 'maison_emile_seuil'],
  visitCount: { maison_emile: 1 },
  flags: ['acte_naissance_emile', 'emile_rencontre', 'lettre_emile_marie', 'lettre_marie_emile'],
  gameCompleted: true,
  completedEndingId: 'tresor_trouve',
  endingHistory: ['tresor_trouve'],
  chapterId: 'consequences',
})

async function readHotspot(page: import('@playwright/test').Page, name: RegExp) {
  await page.getByRole('button', { name }).click()
  await page.getByRole('button', { name: 'Continuer', exact: true }).click()
}

test.describe('la maison des marées', () => {
  test('monte à l’atelier, lit le carnet et confie les cartes au musée', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, cuisine)
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: "La Maison d'Émile" })).toBeVisible()
    await skipSceneText(page)

    await page.getByRole('button', { name: /Monter à l'atelier de cartographie/ }).click()
    await expect(page.getByRole('heading', { name: "L'Atelier de Cartographie" })).toBeVisible()
    await skipSceneText(page)

    await readHotspot(page, /Carnet de marées/)
    await readHotspot(page, /Règle de cartographe/)
    await expect(page.getByRole('button', { name: /^Inventaire/ })).toContainText('9/13')
    await readHotspot(page, /Lettre du musée/)
    await readHotspot(page, /Réponse d'Émile au musée/)
    await readHotspot(page, /Caisse de cartes préparée/)

    await page.getByRole('button', { name: /Confier les cartes au musée local/ }).click()
    await expect(page.locator('[data-map-marker]')).toHaveCount(18)

    const saved = await readSave(page)
    expect(saved.flags).toEqual(expect.arrayContaining(['transmission_choisie', 'transmission_musee']))
    expect(saved.flags).not.toContain('transmission_publiee')
    expect(saved.inventory).toContain('regle_cartographe')
    expect(saved.cluesFound).toEqual(expect.arrayContaining([
      'carnet_marees_emile', 'regle_cartographe', 'refus_musee_emile', 'cartes_preparees',
    ]))
    expect(saved.endingHistory).toEqual(['tresor_trouve'])
    expectNoProblems(problems)
  })

  test('garde les transmissions indisponibles avant le carnet et la réponse', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, baseSave({
      ...cuisine,
      flags: ['acte_naissance_emile', 'emile_rencontre', 'lettre_emile_marie'],
    }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await skipSceneText(page)
    await page.getByRole('button', { name: /Monter à l'atelier de cartographie/ }).click()
    await expect(page.getByRole('heading', { name: "L'Atelier de Cartographie" })).toBeVisible()
    await skipSceneText(page)

    for (const name of [/Publier les cartes/, /Confier les cartes au musée/, /Garder les cartes dans la famille/]) {
      await expect(page.getByRole('button', { name })).toHaveAttribute('aria-disabled', 'true')
    }

    await page.getByRole('button', { name: /Descendre au jardin des marées/ }).click()
    await expect(page.getByRole('heading', { name: 'Le Jardin des Marées' })).toBeVisible()
    await skipSceneText(page)
    await readHotspot(page, /Repères de marée/)
    await page.getByRole('button', { name: /Remonter à l'atelier/ }).click()
    await expect(page.getByRole('heading', { name: "L'Atelier de Cartographie" })).toBeVisible()
    expectNoProblems(problems)
  })
})
