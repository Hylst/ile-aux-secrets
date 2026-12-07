import { expect, test } from '@playwright/test'
import {
  choose,
  closeDialog,
  collectProblems,
  expectNoProblems,
  goToZone,
  openHotspot,
  readSave,
  skipSceneText,
  startNewGame,
} from './helpers'

test('parcours complet vers l Explorateur accompli, deux enigmes comprises', async ({ page }) => {
  const problems = collectProblems(page)
  await startNewGame(page)

  await goToZone(page, 'plage')
  await openHotspot(page, 'Pelle rouillée')
  await closeDialog(page)
  await openHotspot(page, 'Bouteille échouée')
  await closeDialog(page)
  await openHotspot(page, 'Coffre enfoui dans le sable')
  await closeDialog(page)
  let save = await readSave(page)
  expect(save.inventory).toContain('carte_montagne')
  expect(save.flags).toContain('message_bouteille_lu')

  await openHotspot(page, 'Épave du navire')
  await page.waitForTimeout(600)
  await skipSceneText(page)
  await openHotspot(page, 'Caisse en bois')
  await closeDialog(page)
  save = await readSave(page)
  expect(save.inventory).toContain('cle_rouillee')
  expect(save.discoveredZones).toContain('interieur_epave')

  await goToZone(page, 'foret')
  await openHotspot(page, 'Lanterne dans la boue')
  await closeDialog(page)
  await openHotspot(page, 'Arbre aux initiales gravées')
  await closeDialog(page)
  await openHotspot(page, 'Arbre creux')
  await closeDialog(page)
  save = await readSave(page)
  expect(save.inventory).toContain('lanterne')
  expect(save.inventory).toContain('medaillon')

  await choose(page, 'Prendre le sentier de gauche vers la clairière')
  await openHotspot(page, 'Vieil ermite Anselmo')
  await closeDialog(page)
  await openHotspot(page, "Corde au pied d'un menhir")
  await closeDialog(page)
  await openHotspot(page, 'Puits ancien')
  await closeDialog(page)
  save = await readSave(page)
  expect(save.inventory).toContain('corde')
  expect(save.inventory).toContain('boussole')

  await choose(page, 'Se diriger vers le village abandonné')
  await openHotspot(page, 'Journal sous les décombres')
  await closeDialog(page)
  await openHotspot(page, 'Fil bleu dans les ronces')
  await closeDialog(page)
  save = await readSave(page)
  expect(save.inventory).toContain('journal_pirate')
  expect(save.flags).toContain('trace_marie')

  await goToZone(page, 'grotte')
  await openHotspot(page, 'Fresque rupestre')
  await closeDialog(page)
  await page.locator('section[aria-labelledby="stone-puzzle-title"]').waitFor({ timeout: 8_000 })
  for (const label of ['Pierre Spirale', 'Pierre Lune', 'Pierre Œil', 'Pierre Soleil']) {
    await page.getByRole('button', { name: label }).click()
    await page.waitForTimeout(150)
  }
  await expect(page.locator('section[aria-label="Puzzle résolu"]')).toHaveCount(1)

  await goToZone(page, 'phare')
  await openHotspot(page, 'Lentille du phare')
  await closeDialog(page)
  save = await readSave(page)
  expect(save.flags).toContain('lettre_marie')

  await goToZone(page, 'crique_lanternes')
  await openHotspot(page, 'Rangée de lanternes')
  await closeDialog(page)
  await page.locator('section[aria-labelledby="lantern-puzzle-title"]').waitFor({ timeout: 8_000 })
  for (const label of ['Lanterne Marée basse', 'Lanterne Marée montante', 'Lanterne Marée haute', 'Lanterne Marée descendante']) {
    await page.getByRole('button', { name: label }).click()
    await page.waitForTimeout(150)
  }
  await expect(page.locator('section[aria-label="Énigme des lanternes résolue"]')).toHaveCount(1)
  await closeDialog(page)

  await goToZone(page, 'archives_maritimes')
  await openHotspot(page, 'Registre des veilleurs')
  await closeDialog(page)
  await openHotspot(page, 'Registre des naissances')
  await closeDialog(page)
  save = await readSave(page)
  expect(save.flags).toContain('registre_veilleurs')
  expect(save.flags).toContain('acte_naissance_emile')

  await goToZone(page, 'observatoire')
  await openHotspot(page, 'Disque astronomique')
  await closeDialog(page)
  save = await readSave(page)
  expect(save.flags).toContain('constellation_lue')

  await goToZone(page, 'montagne')
  await openHotspot(page, 'Entrée secrète dans la roche')
  const confirmation = page.getByRole('alertdialog')
  await expect(confirmation).toHaveCount(1)
  await confirmation.getByRole('button', { name: 'Confirmer' }).click()
  await expect(page.getByRole('heading', { name: "L'Explorateur Accompli" })).toBeVisible({ timeout: 20_000 })

  const finalSave = await readSave(page)
  expect(finalSave.flags).toContain('sequence_pierres')
  expect(finalSave.flags).toContain('ordre_lanternes')
  expect(finalSave.gameCompleted).toBe(true)
  expect(finalSave.completedEndingId).toBe('explorateur_complet')
  expectNoProblems(problems)
})
