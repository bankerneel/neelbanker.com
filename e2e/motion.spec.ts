import { test, expect } from '@playwright/test'
import { gotoHydrated } from './helpers'

// The homepage film (app/(bazaar)/motion.css + components/motion/motion-stage.tsx).

test('the page is split into bands with shaped edges', async ({ page }) => {
  await page.goto('/home-film-preview')
  const bands = page.locator('[data-band]')
  await expect(bands).toHaveCount(4)
  expect(await page.locator('[data-band] > .band-edge').count()).toBeGreaterThanOrEqual(4)
})

test('the opening hook ends with the headline uncovered', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await gotoHydrated(page, '/home-film-preview')
  // every paper strip has ripped away and is hidden once the hook finishes
  await expect
    .poll(() => page.$$eval('.hook-strip', (els) => els.every((el) => getComputedStyle(el).visibility === 'hidden')), { timeout: 5000 })
    .toBe(true)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Building\s*what.s\s*Next\./)
})

test('reduced motion shows every final frame at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await gotoHydrated(page, '/home-film-preview')
  const state = await page.evaluate(() => ({
    running: document.getAnimations().filter((a) => a.playState === 'running').length,
    strips: [...document.querySelectorAll('.hook-strip')].every((el) => getComputedStyle(el).display === 'none'),
    hidden: [...document.querySelectorAll('[data-reveal], [data-sd]')].filter((el) => getComputedStyle(el).opacity !== '1').length,
    sticky: getComputedStyle(document.querySelector('.stack-item')!).position,
  }))
  expect(state.strips).toBe(true)
  expect(state.hidden).toBe(0)
  expect(state.sticky).toBe('static')
  // only the ticker tapes may run, and the global reduced-motion guard
  // collapses them to a single 0.01ms iteration
  expect(state.running).toBeLessThanOrEqual(2)
})

test('revealed sections are never left invisible after scrolling through', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1280, height: 800 })
  await gotoHydrated(page, '/home-film-preview')
  await page.evaluate(async () => {
    const total = document.documentElement.scrollHeight
    for (let y = 0; y <= total; y += 400) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await new Promise((r) => setTimeout(r, 60))
    }
  })
  await expect
    .poll(() => page.$$eval('[data-reveal]', (els) => els.filter((el) => !('shown' in (el as HTMLElement).dataset)).length))
    .toBe(0)
})

test('the living sky starts after load, and never under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await gotoHydrated(page, '/home-film-preview')
  const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl'))
  test.skip(!webgl, 'no WebGL in this browser')
  await expect(page.locator('canvas.sky-canvas')).toHaveCount(1, { timeout: 10_000 })

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await gotoHydrated(page, '/home-film-preview')
  await page.waitForTimeout(3000)
  await expect(page.locator('canvas.sky-canvas')).toHaveCount(0)
})

test('stat counters keep their real values for screen readers', async ({ page }) => {
  await page.goto('/home-film-preview')
  const stats = page.getByRole('list', { name: 'At a glance' })
  await expect(stats).toContainText('7+')
  await expect(stats).toContainText('50+')
  await expect(stats).toContainText('15+')
})

// Neel's do / don't (AGENTS.md "Motion"): reading surfaces stay still.
for (const route of ['/writing/cross-chain-credential-verification']) {
  test(`${route} stays still`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await gotoHydrated(page, route)
    await page.waitForTimeout(3000)
    const found = await page.evaluate(() => ({
      // the footer's end card is site chrome and plays everywhere; the page itself must not move
      film: document.querySelectorAll('main :is(.film-progress, .intro-motion, [data-sd], [data-reveal])').length,
      sky: document.querySelectorAll('canvas.sky-canvas').length,
      hidden: [...document.querySelectorAll('main *:not(.ln-dial input,.ln-body h2 a,.ln-body h3 a)')].filter((el) => getComputedStyle(el).opacity === '0').length,
    }))
    expect(found).toEqual({ film: 0, sky: 0, hidden: 0 })
  })
}

test('newsletter opens on scroll and stays open with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await gotoHydrated(page, '/newsletter')
  const first = page.locator('#fit')
  await expect(first).toHaveCSS('opacity', '0')
  await page.evaluate(() => scrollTo(0, document.querySelector('#fit')!.getBoundingClientRect().top))
  await expect(first).toHaveCSS('transform', 'none')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(() => scrollTo(0, 0))
  for (const panel of await page.locator('.nl-fold').all()) {
    await expect(panel).toHaveCSS('opacity', '1')
    await expect(panel).toHaveCSS('transform', 'none')
  }
})

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test('resume zoom and ink with ' + reducedMotion, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await gotoHydrated(page, '/resume')
    await page.locator('.rs[data-ready]').waitFor()
    const moving = await page.evaluate(() => {
      document.querySelector<HTMLButtonElement>('[data-mode=everything]')!.click()
      return document.querySelector('.rs-sheet h2')!.getAnimations().length
    })
    expect(moving).toBe(reducedMotion === 'reduce' ? 0 : 1)
    await page.locator('[data-pen=ai]').click()
    const hit = page.locator('[data-hit]').first()
    await hit.scrollIntoViewIfNeeded()
    await expect(hit).toHaveAttribute('data-seen', '')
    expect(await hit.evaluate((el) => el.hasAttribute('data-sweep'))).toBe(reducedMotion !== 'reduce')
  })
}
