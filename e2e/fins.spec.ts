import { expect, test } from '@playwright/test'
import {
  closeDialog,
  collectProblems,
  completedTreasureSave,
  expectNoProblems,
  finishEnding,
  freshSave,
  mountainSave,
  openHotspot,
  readSave,
  seedSave,
  skipSceneText,
} from './helpers'

test('la cale de 1782 mene a la fin La Passeuse depuis une premiere fin', async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, completedTreasureSave())
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  await page.locator('[data-map-marker="plage"]').click()
  await expect(page.getByText('Que faites-vous ?')).toBeVisible()

  await expect(page.getByRole('button', { name: 'Descendre dans la cale révélée par la marée' })).toHaveCount(1)
  await page.getByRole('button', { name: 'Descendre dans la cale révélée par la marée' }).click()
  await expect(page.getByText('Que faites-vous ?')).toBeVisible()

  await openHotspot(page, 'Livre de bord, page de route')
  await expect(page.getByText('14 mars 1782', { exact: false }).first()).toBeVisible()
  await expect(page.getByText('page_route_1782', { exact: false })).toHaveCount(0)
  await closeDialog(page)

  await page.getByRole('button', { name: 'Monter dans le carré du capitaine' }).click()
  await expect(page.getByText('Que faites-vous ?')).toBeVisible()
  await openHotspot(page, 'Page de cargaison')
  await expect(page.getByText('Yves Le Goff', { exact: false }).first()).toBeVisible()
  await closeDialog(page)
  await page.getByRole('button', { name: 'Régler le compas sur la marée de 1782' }).click()
  await expect(page.getByText('Que faites-vous ?')).toBeVisible()

  await openHotspot(page, 'Note en marge')
  await expect(page.getByText('Ne faites confiance qu', { exact: false }).first()).toBeVisible()
  await closeDialog(page)
  await page.getByRole('button', { name: 'Suivre le passage vers la chapelle basse' }).click()
  await expect(page.getByText('Que faites-vous ?')).toBeVisible()

  await openHotspot(page, 'Horloge des marées')
  await expect(page.getByText('pas un destin', { exact: false }).first()).toBeVisible()
  await closeDialog(page)
  await openHotspot(page, 'Les deux plaques')
  await expect(page.getByText('protéger le pacte', { exact: false }).first()).toBeVisible()
  await closeDialog(page)
  await page.getByRole('button', { name: "Régler l'horloge sur la marée de 1782" }).click()
  await expect(page.getByText('Que faites-vous ?')).toBeVisible()
  await page.getByRole('button', { name: 'Ouvrir la dernière porte et reprendre le flambeau' }).click()

  await expect(page.getByRole('heading', { name: 'La Passeuse' })).toBeVisible({ timeout: 20_000 })
  await expect(page.getByText('Fin supplémentaire : Ce qui reste à transmettre')).toBeVisible()
  await finishEnding(page)
  await expect(page.getByText('2/5 fins')).toBeVisible()
  await expect(page.getByText('Trésor découvert', { exact: true })).toBeVisible()
  await expect(page.getByText('La Passeuse', { exact: true }).first()).toBeVisible()

  const save = await readSave(page)
  expect(save.endingHistory).toEqual(['tresor_trouve', 'la_passeuse'])
  expect(save.completedEndingId).toBe('la_passeuse')
  expect(save.inventory).toContain('livre_bord_1782')

  await page.getByRole('button', { name: 'Retour à la carte' }).click()
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForTimeout(1_200)
  const reloaded = await readSave(page)
  expect(reloaded.endingHistory).toEqual(['tresor_trouve', 'la_passeuse'])
  await page.keyboard.press('j')
  await expect(page.getByRole('tab', { name: /Fins/ })).toBeVisible()
  await page.getByRole('tab', { name: /Fins/ }).click()
  await expect(page.getByText(/La Passeuse/).first()).toBeVisible()
  await page.getByRole('button', { name: 'Fermer le journal' }).click()
  expectNoProblems(problems)
})

test('la route de la cale reste masquee avant la premiere fin', async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, freshSave())
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  await page.locator('[data-map-marker="plage"]').click()
  await expect(page.getByText('Que faites-vous ?')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Descendre dans la cale révélée par la marée' })).toHaveCount(0)
  expectNoProblems(problems)
})

test("l'Explorateur accompli se declenche depuis la montagne", async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, mountainSave({
    flags: ['fresque_observee', 'initiales_dechiffrees', 'sequence_pierres', 'ordre_lanternes'],
  }))
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.waitForTimeout(900)
  await skipSceneText(page)
  await page.locator('button[aria-label*="Entrée secrète"]').first().click()
  await page.getByRole('button', { name: 'Confirmer' }).click()
  await expect(page.getByRole('heading', { name: "L'Explorateur Accompli" })).toBeVisible({ timeout: 20_000 })
  await finishEnding(page)
  await expect(page.getByText('1/5 fins')).toBeVisible()
  expectNoProblems(problems)
})

test("le tresor decouvert se declenche depuis la montagne sans les deux enigmes", async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, mountainSave())
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.waitForTimeout(900)
  await skipSceneText(page)
  await page.locator('button[aria-label*="Entrée secrète"]').first().click()
  await page.getByRole('button', { name: 'Confirmer' }).click()
  await expect(page.getByRole('heading', { name: "Le Trésor de l'Île" })).toBeVisible({ timeout: 20_000 })
  await finishEnding(page)
  await expect(page.getByText('1/5 fins')).toBeVisible()
  const save = await readSave(page)
  expect(save.endingHistory).toEqual(['tresor_trouve'])
  expect(save.completedEndingId).toBe('tresor_trouve')
  expectNoProblems(problems)
})

test('le depart sans tresor se declenche depuis la montagne', async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, mountainSave())
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.waitForTimeout(900)
  await skipSceneText(page)
  await page.getByRole('button', { name: 'Laisser le médaillon en offrande et repartir' }).click()
  await expect(page.getByRole('heading', { name: 'Un Autre Jour' })).toBeVisible({ timeout: 20_000 })
  await finishEnding(page)
  await expect(page.getByText('1/5 fins')).toBeVisible()
  expectNoProblems(problems)
})
