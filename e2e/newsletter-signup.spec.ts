import { test, expect } from '@playwright/test'
import { gotoHydrated, waitForHydration } from './helpers'

test.describe('Newsletter signup', () => {
  test('newsletter form is present on the homepage film', async ({ page }) => {
    await page.goto('/home-film-preview')
    const form = page.locator('form').filter({ has: page.locator('input[type="email"]') }).first()
    await expect(form).toBeVisible()
  })

  test('newsletter page renders with heading', async ({ page }) => {
    await page.goto('/newsletter')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
})

test('keeps the sheet open until a positive JSON answer, including on retry', async ({page}) => {
  let attempts = 0
  await page.route('**/api/subscribe', route => route.fulfill({json:{ok: ++attempts === 2}}))
  await gotoHydrated(page, '/newsletter#join')
  const form = page.locator('.nl form')
  await waitForHydration(form)
  const email = page.getByLabel('Email address')
  await email.fill('reader@example.com')
  await email.press('Enter')
  await expect(form.getByRole('alert')).toBeVisible()
  await expect(form).toBeVisible()
  await email.press('Enter')
  await expect(page.locator('.nl-paper[data-closed]')).toBeVisible()
  await expect(page.getByRole('status')).toBeFocused()
  await page.getByRole('button',{name:/open the letter/i}).click()
  await expect(page.locator('.nl-cover')).toBeFocused()
})

test('newsletter is readable and posts natively without JavaScript', async ({browser}) => {
  const page = await browser.newPage({javaScriptEnabled:false, viewport:{width:320,height:740}})
  await page.route('**/api/subscribe', route => route.fulfill({contentType:'text/plain',body:route.request().method()}))
  await page.goto('/newsletter')
  for (const id of ['fit','what-you-get','join']) await expect(page.locator('#'+id)).toBeVisible()
  await page.getByLabel('Email address').fill('reader@example.com')
  await page.getByRole('button',{name:/subscribe/i}).click()
  await expect(page.locator('body')).toHaveText('POST')
  await page.close()
})

test('the cover and both stamps fit at desktop and phone sizes', async ({page}) => {
  await page.emulateMedia({reducedMotion:'no-preference'})
  await gotoHydrated(page, '/newsletter')
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('#fit')).toHaveCSS('opacity','0')
  await page.locator('.nl-cover').evaluate(el => Promise.allSettled(el.getAnimations().map(a=>a.finished)))
  for (const [width,height] of [[1440,813],[1366,700],[1024,768],[500,900],[360,740],[320,740],[2000,1100]]) {
    await page.setViewportSize({width,height})
    const margins = await page.evaluate(() => {
      const rect = (s:string) => document.querySelector(s)!.getBoundingClientRect()
      const main = rect('.nl'), intro = rect('.nl-intro'), art = rect('.nl-cover')
      const stamp = rect('.nl-cover .nl-stamp')
      return [art.left-main.left, main.right-art.right-8, art.top-main.top,
        innerWidth > 850 ? art.left-intro.right : art.top-intro.bottom,
        stamp.left-art.left, art.right-stamp.right, stamp.top-art.top, art.bottom-stamp.bottom]
    })
    expect(Math.min(...margins), String(width)).toBeGreaterThan(0)
    await page.locator('#join').scrollIntoViewIfNeeded()
    await expect(page.locator('#join')).toHaveCSS('transform','none')
    const stamp = await page.locator('#join .nl-stamp').boundingBox()
    const fold = await page.locator('#join').boundingBox()
    expect(stamp!.x + stamp!.width).toBeLessThan(fold!.x + fold!.width)
    expect(stamp!.y).toBeGreaterThan(fold!.y)
    await page.evaluate(() => scrollTo(0,0))
    await expect(page.locator('#fit')).toHaveCSS('opacity','0')
  }
})
