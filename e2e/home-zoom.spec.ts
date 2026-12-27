import { test, expect } from '@playwright/test'

// The homepage is a static page (public/home/) served at `/` by a rewrite in next.config.ts.
// It has no React, so use page.goto, not gotoHydrated.

test('the story is in the HTML, in order', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('I build software that asks first')
  const ids = await page.locator('#dive section').evaluateAll((els) => els.map((el) => el.id))
  expect(ids).toEqual(['sentence', 'work', 'system', 'function', 'line', 'developer', 'floor', 'people', 'awards', 'tower', 'alchemy', 'hashirai', 'personal', 'city'])
})

test('loads none of the site-wide styles or React chunks', async ({ page }) => {
  const next: string[] = []
  page.on('request', (request) => {
    if (request.url().includes('/_next/')) next.push(request.url())
  })
  await page.goto('/')
  await page.waitForLoadState('load')
  expect(next).toEqual([])
})

test('is light by default even on a dark system, and the choice carries over', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.locator('#theme').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.goto('/about')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

for (const width of [320, 390, 1024]) {
  test(`never scrolls sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
}
