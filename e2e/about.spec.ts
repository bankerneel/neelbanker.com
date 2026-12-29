import { expect, test } from '@playwright/test'

// /about in the new design: one card that turns, then the plain facts.

test('says who Neel is today, with accurate titles', async ({ page }) => {
  await page.goto('/about')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('I can build any part of it')
  const text = await page.locator('main').innerText()
  // The project story ranks mentors. The medal must never claim a rank.
  expect(text.replace('The first version ranked mentors with a single score.', '')).not.toMatch(/principal|ranked|15\+/i)
  await expect(page.locator('.study')).not.toContainText(/rank|first place|#1/i)
  for (const line of [/^Technical Architect\s*,\s*Hashirai$/, /^Blockchain Architect\s*,\s*Tech Alchemy$/]) {
    await expect(page.getByRole('heading', { name: line })).toBeVisible()
  }
})

test('keeps every side readable without motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/about')
  for (const name of ['The architect', 'The builder', 'The team lead', 'How I got here', 'Just the facts']) {
    await expect(page.getByRole('heading', { name })).toBeVisible()
  }
})

for (const width of [320, 390, 768, 1280]) {
  test(`never scrolls sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/about')
    const widths = await page.evaluate(async () => {
      const out: number[] = []
      for (let y = 0; y <= document.documentElement.scrollHeight; y += Math.round(innerHeight * 0.6)) {
        window.scrollTo({ top: y, behavior: 'instant' })
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
        out.push(document.documentElement.scrollWidth - innerWidth)
      }
      return out
    })
    expect(Math.max(...widths)).toBeLessThanOrEqual(0)
  })
}

test('the theme button switches and is remembered on the homepage', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/about')
  await page.locator('#theme').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})
