import { test, expect } from '@playwright/test'
import { gotoHydrated } from './helpers'

for (const [width,height] of [[1440,813],[1366,700],[1024,768],[500,900],[360,740],[320,640],[2000,1000]]) {
  test(`stage framing at ${width}`, async ({page}) => {
    await page.setViewportSize({width,height})
    await page.emulateMedia({reducedMotion:'reduce'})
    await gotoHydrated(page,'/speaking')
    const hall = page.locator('.sp-hall')
    await expect(hall).toHaveAttribute('data-distance','hall')
    for (const id of ['frame','chain','ship','consensus','invite']) {
      await page.locator(`#talks a[href="#${id}"]`).focus()
      await page.keyboard.press('Enter')
      await expect(hall).toHaveAttribute('data-focus',id)
      await expect(hall).toHaveAttribute('data-distance','set')
      const fits = await hall.locator(`[data-scene="${id}"] .sp-prop`).evaluate(prop => {
        const art = prop.getBoundingClientRect()
        const box = prop.closest('.sp-window')!.getBoundingClientRect()
        return art.width > box.width*.37 && art.left >= box.left && art.right <= box.right &&
          art.top >= box.top && art.bottom <= box.bottom && !prop.getAnimations({subtree:true}).length &&
          document.documentElement.scrollWidth <= innerWidth
      })
      expect(fits,id).toBe(true)
    }
  })
}

test('scrolling takes the camera through the stage to the set', async ({page}) => {
  await page.setViewportSize({width:1366,height:700})
  await page.emulateMedia({reducedMotion:'no-preference'})
  await gotoHydrated(page,'/speaking')
  const hall = page.locator('.sp-hall')
  await page.locator('#ship').evaluate(el => scrollBy(0,el.getBoundingClientRect().top - innerHeight*.32))
  await expect(hall).toHaveAttribute('data-distance','stage')
  await page.mouse.wheel(0,170)
  await expect(hall).toHaveAttribute('data-distance','set')
  await expect(hall).toHaveAttribute('data-focus','ship')
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(() => hall.evaluate(el => el.getAnimations({subtree:true}).length)).toBe(0)
})

test('the programme works without scripts', async ({browser,baseURL}) => {
  const page = await browser.newPage({javaScriptEnabled:false,baseURL})
  await page.goto('/speaking')
  await page.locator('#talks a[href="#consensus"]').click()
  await expect(page.locator('#consensus h2')).toBeInViewport()
  await expect(page.locator('#consensus .sp-actions span')).toHaveText('Recording not out yet')
  await page.locator('#talks a[href="#invite"]').click()
  await expect(page.locator('#invite h2')).toBeInViewport()
  await expect(page.locator('article a[href*="youtube.com"]')).toHaveCount(3)
  await page.close()
})
