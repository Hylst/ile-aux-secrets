import { expect, test } from '@playwright/test'
import { baseSave, collectProblems, expectNoProblems, seedSave } from './helpers'

const VOICE_FLAGS = ['message_radio', 'appel_chapelle', 'voix_etienne']

async function openJournal(page: import('@playwright/test').Page): Promise<void> {
  await page.goto('./', { waitUntil: 'networkidle' })
  await page.keyboard.press('j')
  await expect(page.getByRole('dialog', { name: 'Journal de bord' })).toBeVisible()
}

test.describe('voix et carnet sonore', () => {
  test('le message radio se lit, se met en pause et s arrete a la fermeture', async ({ page }) => {
    const problems = collectProblems(page)
    const mp3Requests: string[] = []
    page.on('request', (request) => {
      if (request.url().endsWith('.mp3')) mp3Requests.push(request.url())
    })
    await seedSave(page, baseSave({
      currentView: 'map',
      volume: 0.6,
      sfxEnabled: true,
      flags: ['message_radio'],
      cluesFound: ['message_radio'],
    }))
    await openJournal(page)
    await page.getByRole('tab', { name: /^Indices/ }).click()

    const article = page.locator('article', {
      has: page.getByRole('heading', { name: 'Le message de la station' }),
    })
    const play = article.getByRole('button', { name: /^Écouter le message/ })
    const audio = article.locator('[data-voice-audio]')

    await expect(audio).toHaveCount(1)
    expect(await audio.evaluate((element) => (element as HTMLAudioElement).paused)).toBe(true)
    expect(await audio.evaluate((element) => (element as HTMLAudioElement).volume)).toBeCloseTo(0.57, 2)

    await play.click()
    await expect(article.getByRole('button', { name: /^Mettre en pause/ })).toBeVisible()
    await page.waitForTimeout(700)
    expect(await audio.evaluate((element) => (element as HTMLAudioElement).paused)).toBe(false)
    expect(await audio.evaluate((element) => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(0.2)
    expect(mp3Requests.some((url) => url.includes('radio-static.mp3'))).toBe(true)

    const pause = article.getByRole('button', { name: /^Mettre en pause/ })
    await pause.click()
    expect(await audio.evaluate((element) => (element as HTMLAudioElement).paused)).toBe(true)
    expect(await audio.evaluate((element) => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(0.2)

    await article.getByRole('button', { name: /^Reprendre/ }).click()
    expect(await audio.evaluate((element) => (element as HTMLAudioElement).paused)).toBe(false)

    await page.evaluate(() => {
      ;(window as unknown as { __voiceAudio: HTMLAudioElement }).__voiceAudio =
        document.querySelector('[data-voice-audio]') as HTMLAudioElement
    })
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog', { name: 'Journal de bord' })).toHaveCount(0)
    expect(await page.evaluate(() => (window as unknown as { __voiceAudio: HTMLAudioElement }).__voiceAudio.paused)).toBe(true)
    expectNoProblems(problems)
  })

  test('le carnet sonore garde les transcriptions et l attribution', async ({ page }) => {
    const problems = collectProblems(page)
    const mp3Requests: string[] = []
    page.on('request', (request) => {
      if (request.url().endsWith('.mp3')) mp3Requests.push(request.url())
    })
    await seedSave(page, baseSave({
      currentView: 'map',
      sfxEnabled: true,
      flags: VOICE_FLAGS,
      cluesFound: VOICE_FLAGS,
    }))
    await openJournal(page)
    await page.getByRole('tab', { name: /^Voix \(3\)/ }).click()

    await expect(page.getByRole('heading', { name: 'Carnet sonore' })).toBeVisible()
    await expect(page.getByText('Voix attribuée, identité non confirmée').first()).toBeVisible()
    await expect(page.getByText('Le gardien ne doit pas être sauvé contre son gré')).toBeVisible()
    await expect(page.getByText("Le gardien n'est pas prisonnier. Il est celui qui dit non.")).toBeVisible()
    await expect(page.getByText("Nous t'avons entendu. Maintenant, choisis ce que le monde mérite de savoir.")).toBeVisible()

    const lagune = page.locator('[data-voice-player="lagune-porte"]')
    await lagune.getByRole('button', { name: /^Écouter la voix/ }).click()
    await page.waitForTimeout(500)
    expect(mp3Requests.some((url) => url.includes('lagoon-breath.mp3'))).toBe(true)

    const marie = page.locator('[data-voice-player="marie-cloche"]')
    await marie.getByRole('button', { name: /^Écouter la voix/ }).click()
    const audio = marie.locator('[data-voice-audio]')
    expect(await audio.evaluate((element) => (element as HTMLAudioElement).paused)).toBe(false)

    await page.evaluate(() => {
      ;(window as unknown as { __voiceAudio: HTMLAudioElement }).__voiceAudio =
        document.querySelector('[data-voice-audio]') as HTMLAudioElement
    })
    await page.getByRole('tab', { name: /^Lieux/ }).click()
    expect(await page.evaluate(() => (window as unknown as { __voiceAudio: HTMLAudioElement }).__voiceAudio.paused)).toBe(true)

    await page.getByRole('tab', { name: /^Voix \(3\)/ }).click()
    await expect(page.getByRole('heading', { name: 'La voix sous la cloche' })).toBeVisible()
    expectNoProblems(problems)
  })

  test('le volume du jeu coupe la voix quand il est a zero', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, baseSave({
      currentView: 'map',
      volume: 0,
      flags: ['message_radio'],
      cluesFound: ['message_radio'],
    }))
    await openJournal(page)
    await page.getByRole('tab', { name: /^Indices/ }).click()
    const article = page.locator('article', {
      has: page.getByRole('heading', { name: 'Le message de la station' }),
    })
    await article.getByRole('button', { name: /^Écouter le message/ }).click()
    const audio = article.locator('[data-voice-audio]')
    expect(await audio.evaluate((element) => (element as HTMLAudioElement).volume)).toBe(0)
    expectNoProblems(problems)
  })

  test('le carnet sonore ne revele pas les voix avant leur indice', async ({ page }) => {
    const problems = collectProblems(page)
    await seedSave(page, baseSave({ currentView: 'map', flags: [], cluesFound: [] }))
    await openJournal(page)
    await page.getByRole('tab', { name: /^Voix \(0\)/ }).click()
    await expect(page.getByText("Les voix apparaîtront ici")).toBeVisible()
    await expect(page.locator('[data-voice-player]')).toHaveCount(0)
    expectNoProblems(problems)
  })

  test('le carnet sonore tient en 320 px sans debordement', async ({ page }) => {
    const problems = collectProblems(page)
    await page.setViewportSize({ width: 320, height: 568 })
    await seedSave(page, baseSave({
      currentView: 'map',
      flags: VOICE_FLAGS,
      cluesFound: VOICE_FLAGS,
    }))
    await openJournal(page)
    await page.getByRole('tab', { name: /^Voix \(3\)/ }).click()
    await expect(page.getByRole('heading', { name: 'Carnet sonore' })).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    const play = page.locator('[data-voice-player="etienne-radio"] button').first()
    const box = await play.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.width).toBeGreaterThanOrEqual(44)
    expect(box!.height).toBeGreaterThanOrEqual(44)
    expectNoProblems(problems)
  })

  test('le bouton est nomme, atteint 44 px et se commande au clavier', async ({ page }) => {
    const problems = collectProblems(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await seedSave(page, baseSave({
      currentView: 'map',
      flags: ['message_radio'],
      cluesFound: ['message_radio'],
    }))
    await openJournal(page)
    await page.getByRole('tab', { name: /^Indices/ }).click()
    const article = page.locator('article', {
      has: page.getByRole('heading', { name: 'Le message de la station' }),
    })
    const play = article.getByRole('button', { name: /^Écouter le message/ })
    await play.focus()
    await page.keyboard.press('Enter')
    await expect(article.getByRole('button', { name: /^Mettre en pause/ })).toBeVisible()
    const box = await play.boundingBox()
    expect(box).not.toBeNull()
    expect(box!.width).toBeGreaterThanOrEqual(44)
    expect(box!.height).toBeGreaterThanOrEqual(44)
    expectNoProblems(problems)
  })
})
