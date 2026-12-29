import { test, expect } from '@playwright/test'
import { gotoHydrated } from './helpers'

// Check the rendered frame at rest, then check scroll width separately with motion.
const ROUTES = ['/newsletter', '/resources', '/', '/writing', '/writing/cross-chain-credential-verification', '/projects', '/work-with-me', '/resume', '/speaking']
const WIDTHS = [320, 360, 375, 500, 768, 820, 1024, 1180, 1366, 1440, 1920]


for (const width of WIDTHS) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    test.setTimeout(120_000) // seven routes per width
    await page.setViewportSize({ width, height: 900 })
    // test.use({ reducedMotion }) is not applied by this setup; emulate directly
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const route of ROUTES) {
      if (route === '/') await page.goto(route)
      else await gotoHydrated(page, route)
      const offenders = await page.evaluate(() => {
        const limit = window.innerWidth + 1
        return [...document.querySelectorAll('body *')]
          .filter((el) => {
            if (el.closest('[aria-hidden="true"], .animate-marquee, pre, .ln-full [role=region], .table-scroll, iframe, [data-design-lab]')) return false
            const box = el.getBoundingClientRect()
            return box.width > 0 && box.right > limit
          })
          .slice(0, 5)
          .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} → ${Math.round(el.getBoundingClientRect().right)}px`)
      })
      expect(offenders, `${route} at ${width}px`).toEqual([])
    }
  })
}

// With motion on, animated pieces may travel past the edge, but <main> and the
// footer clip them: the page itself must never scroll sideways.
test.describe('motion never widens the page', () => {
  const MOVING = ['/', '/about', '/projects', '/work-with-me', '/writing', '/resources', '/speaking', '/newsletter']
  for (const route of MOVING)
  for (const width of [320, 1280]) {
    test(`${route} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      if (route === '/') await page.goto(route)
      else await gotoHydrated(page, route)
      const widths = await page.evaluate(async () => {
        const out: number[] = []
        const total = document.documentElement.scrollHeight
        for (let y = 0; y <= total; y += Math.round(innerHeight * 0.6)) {
          window.scrollTo({ top: y, behavior: 'instant' })
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
          out.push(document.documentElement.scrollWidth - innerWidth)
        }
        return out
      })
      expect(Math.max(...widths)).toBeLessThanOrEqual(0)
    })
  }
})

for (const width of [320, 375, 768, 1152, 2000]) {
  test('resume paper and dock fit at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await gotoHydrated(page, '/resume')
    await page.locator('.rs[data-ready]').waitFor()
    for (const mode of ['line', 'page', 'everything']) {
      await page.locator('[data-mode=' + mode + ']').click()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    await page.locator('.rs-projects').scrollIntoViewIfNeeded()
    await expect(page.locator('.rs-printer')).toHaveAttribute('data-docked', '')
    expect(await page.locator('.rs-printer').evaluate((el) => el.getBoundingClientRect().top)).toBe(0)
  })
}

for (const width of WIDTHS) test('shared frame at '+width, async ({page})=>{
  test.setTimeout(120_000)
  await page.setViewportSize({width,height:width===1366?700:900})
  await page.emulateMedia({reducedMotion:'reduce'})
  for (const route of [...ROUTES,'/about','/projects/herald-social-post-agent','/page-not-found-preview']){
    await page.goto(route)
    await page.evaluate(()=>document.fonts.ready)
    const edge=Math.max(16,Math.min(76,width*.04))
    const head=await page.locator('.site-head').boundingBox()
    expect(head?.height,route).toBe(width<=640?96:68)
    expect((await page.locator('.site-me').boundingBox())!.x,route).toBeCloseTo(edge,0)
    const menu=page.locator('.site-head nav a')
    await expect(menu).toHaveCount(4)
    for(const link of await menu.all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    const footer=await page.locator('footer').boundingBox()
    expect(footer!.x,route).toBeCloseTo(edge,0)
    expect(footer!.x+footer!.width,route).toBeCloseTo(width-edge,0)
  }
})
