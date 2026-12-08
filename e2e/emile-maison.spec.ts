import { expect, test } from '@playwright/test'
import {
  closeDialog,
  collectProblems,
  completedTreasureSave,
  expectNoProblems,
  freshSave,
  openHotspot,
  readSave,
  seedSave,
  skipSceneText,
} from './helpers'

const ACTE_FLAGS = [
  'serment_chapelle',
  'choix_transmission',
  'fresque_observee',
  'initiales_dechiffrees',
  'acte_naissance_emile',
]

async function openVillage(page: import('@playwright/test').Page): Promise<void> {
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  await page.locator('[data-map-marker="village"]').click()
  await expect(page.getByText('Que faites-vous ?')).toBeVisible()
  await skipSceneText(page)
}

async function openThreshold(page: import('@playwright/test').Page): Promise<void> {
  await openVillage(page)
  await page.getByRole('button', { name: "Monter jusqu'à la maison d'Émile" }).click()
  await expect(page.getByRole('heading', { name: 'Le Seuil de la Maison' })).toBeVisible()
  await skipSceneText(page)
  await expect(page.getByText('Que faites-vous ?')).toBeVisible()
}

test('la maison d Émile garde les registres, les deux lettres et l historique des fins', async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, completedTreasureSave({ flags: ACTE_FLAGS }))
  await openThreshold(page)

  await expect(page.getByRole('button', { name: 'Frapper et entrer' })).toHaveAttribute('aria-disabled', 'false')
  await openHotspot(page, 'Enveloppe sur le seuil')
  await expect(page.getByText('3 mars 1963', { exact: false }).first()).toBeVisible()
  await expect(page.getByText('Aucun nom de père', { exact: false }).first()).toBeVisible()
  await closeDialog(page)

  await page.getByRole('button', { name: 'Frapper et entrer' }).click()
  await expect(page.getByRole('heading', { name: "La Maison d'Émile" })).toBeVisible()
  await skipSceneText(page)
  await expect(page.getByText('Que faites-vous ?')).toBeVisible()
  await expect(page.getByText('Il vous appelle « Test »', { exact: false }).first()).toBeVisible()

  await openHotspot(page, 'Émile à la table')
  await expect(page.getByText("Ce n'est pas à moi de te donner un nom", { exact: false }).first()).toBeVisible()
  await closeDialog(page)
  await openHotspot(page, "Lettre d'Émile à Marie")
  await expect(page.getByText('3 mars 1987', { exact: false }).first()).toBeVisible()
  await closeDialog(page)

  await page.getByRole('button', { name: 'Poser les registres sur la table' }).click()
  await expect(page.getByRole('heading', { name: 'Village Abandonné' })).toBeVisible()
  await expect(page.getByText('Émile pose la main sur les pages', { exact: false }).first()).toBeVisible()

  const save = await readSave(page)
  expect(save.flags).toEqual(expect.arrayContaining([
    'lettre_marie_emile',
    'emile_rencontre',
    'lettre_emile_marie',
    'emile_registres',
  ]))
  expect(save.endingHistory).toEqual(['tresor_trouve'])
  expect(save.completedEndingId).toBe('tresor_trouve')
  expect(save.gameCompleted).toBe(true)
  expect(save.discoveredZones).toEqual(expect.arrayContaining(['maison_emile_seuil', 'maison_emile']))
  expect(save.journalEntries).toEqual(expect.arrayContaining([
    expect.objectContaining({ text: expect.stringContaining('Ce que je choisis de raconter') }),
  ]))

  await page.keyboard.press('j')
  await page.getByRole('tab', { name: /Événements/ }).click()
  await expect(page.getByText('Ce que je choisis de raconter', { exact: false }).first()).toBeVisible()

  await page.getByRole('tab', { name: /^Hypothèses/ }).click()
  await expect(page.getByText('Que faut-il raconter à Émile ?')).toBeVisible()

  await page.getByRole('tab', { name: /^Objectifs/ }).click()
  await expect(page.getByText('Après la première traversée')).toBeVisible()
  await expect(page.getByText('Retrouver le seuil').locator('xpath=ancestor::li')).toHaveAttribute('data-objective-done', 'true')
  await expect(page.getByText('Poser les registres sur la table').locator('xpath=ancestor::li')).toHaveAttribute('data-objective-done', 'true')
  await page.getByRole('button', { name: 'Fermer le journal' }).click()

  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForTimeout(1_000)
  const reloaded = await readSave(page)
  expect(reloaded.flags).toContain('emile_registres')
  expect(reloaded.endingHistory).toEqual(['tresor_trouve'])
  expect(reloaded.journalEntries).toEqual(expect.arrayContaining([
    expect.objectContaining({ text: expect.stringContaining('Ce que je choisis de raconter') }),
  ]))
  expectNoProblems(problems)
})

test('la version apaisée est enregistrée sans effacer la fin obtenue', async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, completedTreasureSave({ flags: ACTE_FLAGS }))
  await openThreshold(page)
  await page.getByRole('button', { name: 'Frapper et entrer' }).click()
  await expect(page.getByRole('heading', { name: "La Maison d'Émile" })).toBeVisible()
  await skipSceneText(page)

  await page.getByRole('button', { name: 'Raconter une version apaisée' }).click()
  await expect(page.getByRole('heading', { name: 'Village Abandonné' })).toBeVisible()
  await expect(page.getByText('Émile vous écoute jusqu', { exact: false }).first()).toBeVisible()

  const save = await readSave(page)
  expect(save.flags).toContain('emile_version_apaisee')
  expect(save.endingHistory).toEqual(['tresor_trouve'])
  expect(save.completedEndingId).toBe('tresor_trouve')
  expect(save.journalEntries).toEqual(expect.arrayContaining([
    expect.objectContaining({ text: expect.stringContaining('version apaisée') }),
  ]))

  await expect(page.getByText('Que faites-vous ?')).toBeVisible()
  await page.getByRole('button', { name: 'Consulter la carte' }).click()
  await expect(page.locator('[data-map-marker]')).toHaveCount(18)
  expectNoProblems(problems)
})

test('sans acte de naissance, Émile ne se montre pas et le départ est consigné', async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, completedTreasureSave())
  await openThreshold(page)

  const door = page.getByRole('button', { name: 'Frapper et entrer' })
  await expect(door).toHaveAttribute('aria-disabled', 'true')
  await expect(page.getByText("Sans l'acte de naissance d'Émile", { exact: false }).first()).toBeVisible()
  await expect(page.getByRole('heading', { name: "La Maison d'Émile" })).toHaveCount(0)

  await page.getByRole('button', { name: 'Repartir sans le voir' }).click()
  await expect(page.getByRole('heading', { name: 'Village Abandonné' })).toBeVisible()

  const save = await readSave(page)
  expect(save.flags).toContain('emile_sans_voir')
  expect(save.discoveredZones).not.toContain('maison_emile')
  expect(save.endingHistory).toEqual(['tresor_trouve'])
  expect(save.journalEntries).toEqual(expect.arrayContaining([
    expect.objectContaining({ text: expect.stringContaining('je suis reparti sans frapper') }),
  ]))
  expectNoProblems(problems)
})

test('les objectifs post-jeu restent à faire après la première fin', async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, completedTreasureSave())
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.keyboard.press('j')
  await page.getByRole('tab', { name: /^Hypothèses/ }).click()
  await expect(page.getByText('Que faut-il raconter à Émile ?')).toHaveCount(0)

  await page.getByRole('tab', { name: /^Objectifs/ }).click()
  await expect(page.getByText('Après la première traversée')).toBeVisible()
  await expect(page.getByText('La maison derrière la taverne')).toBeVisible()
  await expect(page.getByText('Retrouver le seuil').locator('xpath=ancestor::li')).toHaveAttribute('data-objective-done', 'false')
  await expect(page.getByText("Entrer dans la cuisine avec l'acte de naissance").locator('xpath=ancestor::li')).toHaveAttribute('data-objective-done', 'false')
  await expect(page.getByText('La Passeuse').first()).toBeVisible()
  expectNoProblems(problems)
})

test('la maison reste hors de la carte avant la première fin mais son seuil est annoncé', async ({ page }) => {
  const problems = collectProblems(page)
  await seedSave(page, freshSave())
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  await page.locator('[data-map-marker="village"]').click()
  await expect(page.getByText('Que faites-vous ?')).toBeVisible()
  await skipSceneText(page)
  await expect(page.getByRole('button', { name: "Monter jusqu'à la maison d'Émile" })).toHaveCount(0)

  await page.getByText("Prendre le temps d'observer").click()
  await expect(page.getByText('Derrière la taverne, une maison basse', { exact: false })).toBeVisible()
  await openHotspot(page, 'Maison derrière la taverne')
  await expect(page.locator('#scene-dialog-title')).toContainText("La porte ne s'ouvre pas encore")
  await closeDialog(page)

  const save = await readSave(page)
  expect(save.flags).toContain('piste_maison_emile')
  expect(save.journalEntries).toEqual(expect.arrayContaining([
    expect.objectContaining({ text: expect.stringContaining('maison de famille') }),
  ]))
  expectNoProblems(problems)
})

test('le seuil et la cuisine tiennent en 320 px sans débordement', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 320, height: 568 } })
  const page = await context.newPage()
  const problems = collectProblems(page)
  const overflow = async () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

  await context.addInitScript(({ key, value }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value))
  }, { key: 'ile_aux_secrets_v2_save', value: completedTreasureSave({ flags: ACTE_FLAGS }) })

  await openVillage(page)
  expect(await overflow(), 'debordement du village').toBeLessThanOrEqual(1)
  await page.getByRole('button', { name: "Monter jusqu'à la maison d'Émile" }).click()
  await expect(page.getByRole('heading', { name: 'Le Seuil de la Maison' })).toBeVisible()
  expect(await page.locator('[data-scene-root]').evaluate((element) => element.scrollTop), 'défilement du seuil').toBe(0)
  await skipSceneText(page)
  expect(await overflow(), 'debordement du seuil').toBeLessThanOrEqual(1)

  await page.getByRole('button', { name: 'Frapper et entrer' }).click()
  await expect(page.getByRole('heading', { name: "La Maison d'Émile" })).toBeVisible()
  expect(await page.locator('[data-scene-root]').evaluate((element) => element.scrollTop), 'défilement de la cuisine').toBe(0)
  await skipSceneText(page)
  expect(await overflow(), 'debordement de la cuisine').toBeLessThanOrEqual(1)
  await expect(page.getByRole('button', { name: 'Poser les registres sur la table' })).toBeVisible()

  expectNoProblems(problems)
  await context.close()
})
