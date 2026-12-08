import { expect, test } from '@playwright/test'
import {
  baseSave,
  closeDialog,
  collectProblems,
  completedTreasureSave,
  expectNoProblems,
  freshSave,
  seedSave,
} from './helpers'

test.describe('audit interface, clavier et retours', () => {
  test('le journal se parcourt avec les fleches du clavier', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, freshSave())
    await page.goto('./', { waitUntil: 'networkidle' })
    await page.keyboard.press('j')

    const lieux = page.getByRole('tab', { name: /^Lieux/ })
    await expect(lieux).toBeVisible()
    await lieux.focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('tab', { name: /^Objets/ })).toHaveAttribute('aria-selected', 'true')
    expectNoProblems(problems)
  })

  test('le panneau audio se ferme avec Echap et rend le focus', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, freshSave())
    await page.goto('./', { waitUntil: 'networkidle' })

    const audioButton = page.getByRole('button', { name: /^Réglages audio/ })
    await audioButton.click()
    await expect(page.getByText('Réglages audio', { exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByText('Réglages audio', { exact: true })).toHaveCount(0)
    await expect(audioButton).toBeFocused()
    expectNoProblems(problems)
  })

  test('le mode texte seul se règle au pause, persiste et coupe la machine à écrire', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, freshSave())
    await page.goto('./', { waitUntil: 'networkidle' })
    await page.keyboard.press('Escape')
    const dialog = page.getByRole('dialog', { name: 'Menu pause' })
    await expect(dialog).toBeVisible()

    const toggle = dialog.getByRole('checkbox', { name: 'Texte seul' })
    await expect(toggle).not.toBeChecked()
    await toggle.check()
    await expect(toggle).toBeChecked()
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('ile_aux_secrets_v2_prefs') ?? '{}').textOnlyMode)).toBe(true)

    await page.keyboard.press('Escape')
    await page.reload({ waitUntil: 'networkidle' })

    await page.keyboard.press('Escape')
    const reopened = page.getByRole('dialog', { name: 'Menu pause' })
    await expect(reopened.getByRole('checkbox', { name: 'Texte seul' })).toBeChecked()
    await reopened.getByRole('button', { name: 'Écran titre' }).click()
    await expect(page.getByRole('button', { name: 'Mode texte seul activé' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.particle')).toHaveCount(0)

    await page.getByRole('button', { name: "Continuer l'aventure" }).click()
    await expect(page.locator('[data-map-marker]')).toHaveCount(18)
    await page.locator('[data-map-marker="plage"]').click()
    await expect(page.getByText('Que faites-vous ?')).toBeVisible()
    await expect(page.locator('.animate-typewriter-cursor')).toHaveCount(0)
    await expect(page.getByText('Cliquer pour passer', { exact: true })).toHaveCount(0)
    expectNoProblems(problems)
  })

  test("l'inventaire se ferme avec Echap et rend le focus", async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, baseSave({
      currentView: 'scene',
      currentZone: 'village',
      visitCount: { village: 1 },
    }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: 'Village Abandonné' })).toBeVisible()

    await page.getByRole('button', { name: /^Inventaire/ }).click()
    const item = page.getByRole('button', { name: 'Objet : Pelle rouillée' })
    await item.click()
    await expect(page.getByRole('heading', { name: 'Pelle rouillée' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('heading', { name: 'Pelle rouillée' })).toHaveCount(0)
    await expect(item).toBeFocused()
    await expect(page.getByRole('dialog', { name: 'Menu pause' })).toHaveCount(0)
    expectNoProblems(problems)
  })

  test('le dialogue de nouvelle partie garde le focus dans la modale', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, baseSave({ currentView: 'title' }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Nouvelle partie' }).click()

    const dialog = page.getByRole('alertdialog')
    await expect(dialog).toBeVisible()
    const cancel = dialog.getByRole('button', { name: 'Annuler' })
    const restart = dialog.getByRole('button', { name: 'Recommencer' })
    await expect(cancel).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(restart).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(cancel).toBeFocused()
    expectNoProblems(problems)
  })

  test("le texte narratif termine n'est plus un bouton", async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, baseSave({
      currentView: 'scene',
      currentZone: 'village',
      visitCount: { village: 1 },
    }))
    await page.goto('./', { waitUntil: 'networkidle' })
    const paragraph = page.locator('.scene-narrative-copy p')
    await expect(paragraph).toBeVisible()
    await paragraph.click()
    await expect(paragraph).not.toHaveAttribute('role', 'button')
    await expect(paragraph).not.toHaveAttribute('tabindex', '0')
    expectNoProblems(problems)
  })

  test('un lieu deja examine est nomme au lieu du message generique', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, baseSave({
      currentView: 'scene',
      currentZone: 'crique_lanternes',
      visitCount: { crique_lanternes: 1 },
      flags: ['serment_chapelle', 'choix_transmission', 'fresque_observee', 'initiales_dechiffrees', 'marques_jetee_lues'],
      unlockedZones: [...baseSave().unlockedZones as string[], 'crique_lanternes'],
    }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { name: 'Crique des Lanternes' })).toBeVisible()
    await page.getByRole('button', { name: 'Empreintes dans le sable' }).click()
    await closeDialog(page)
    await page.getByRole('button', { name: 'Empreintes dans le sable' }).click()
    await expect(page.getByRole('dialog')).toContainText('Empreintes dans le sable')
    expectNoProblems(problems)
  })

  test('un choix indisponible explique le manque sans naviguer', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, baseSave({
      currentView: 'scene',
      currentZone: 'village',
      visitCount: { village: 1 },
      inventory: ['pelle', 'cle_rouillee', 'carte_montagne', 'lanterne', 'boussole', 'corde', 'journal_pirate'],
    }))
    await page.goto('./', { waitUntil: 'networkidle' })
    const choice = page.getByRole('button', { name: 'Se diriger vers la montagne du crâne' })
    await expect(choice).toHaveAttribute('aria-disabled', 'true')
    await choice.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog')).toContainText('Il vous faut')
    await expect(page.getByRole('heading', { name: 'Village Abandonné' })).toBeVisible()
    expectNoProblems(problems)
  })

  test("l'aide de la carte recoit le focus et se ferme avec Echap", async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, freshSave())
    await page.goto('./', { waitUntil: 'networkidle' })
    const helpButton = page.getByRole('button', { name: 'Aide' })
    await helpButton.click()
    await expect(page.getByRole('heading', { name: 'Comment jouer' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Fermer' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('heading', { name: 'Comment jouer' })).toHaveCount(0)
    await expect(helpButton).toBeFocused()
    expectNoProblems(problems)
  })

  test("le bouton d'indice de la carte atteint la taille tactile minimale", async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, baseSave({
      visitCount: { foret: 3 },
    }))
    await page.goto('./', { waitUntil: 'networkidle' })
    const hint = page.getByRole('button', { name: /Indice niveau/ }).first()
    await expect(hint).toBeVisible()
    const box = await hint.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.width).toBeGreaterThanOrEqual(24)
    expect(box!.height).toBeGreaterThanOrEqual(24)
    expectNoProblems(problems)
  })

  test('les crédits nomment la direction humaine et les contenus générés par IA', async ({ page }) => {
    const problems = collectProblems(page)
    const credit = 'Graphismes, voix et narration générés par IA, orchestrés / guidés par Geoffroy alias Hylst.'
    await seedSave(page, baseSave({ currentView: 'title' }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await expect(page.getByText(credit, { exact: false })).toBeVisible()

    await page.getByRole('button', { name: "Continuer l'aventure" }).click()
    await page.waitForTimeout(700)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog', { name: 'Menu pause' })).toBeVisible()
    await expect(page.getByText(credit, { exact: false })).toBeVisible()
    expectNoProblems(problems)
  })

  test('la cale de 1782 demande sa musique locale au navigateur', async ({ page }) => {
    const problems = collectProblems(page)
    const mp3Requests: string[] = []
    page.on('request', (request) => {
      if (request.url().endsWith('.mp3')) mp3Requests.push(request.url())
    })
    await seedSave(page, completedTreasureSave({ volume: 0.4, musicEnabled: true }))
    await page.goto('./', { waitUntil: 'networkidle' })
    await page.locator('[data-map-marker="plage"]').click()
    await page.getByRole('button', { name: 'Descendre dans la cale révélée par la marée' }).click()
    await page.waitForTimeout(1_500)
    expect(mp3Requests.some((url) => url.includes('cale-1782.mp3'))).toBe(true)
    expectNoProblems(problems)
  })
})
