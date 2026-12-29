import { expect, test } from '@playwright/test'
import { gotoHydrated } from './helpers'

test('the sign pulls back and the keyboard can revisit each stop', async ({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'})
  await gotoHydrated(page,'/blog')
  const stage=page.locator('.lost-stage')
  await expect(stage).toHaveAttribute('data-step','0')
  await expect(page.locator('.lost-guess')).toHaveAttribute('href','/writing')
  await page.getByRole('button',{name:'Zoom out'}).click()
  await expect(stage).toHaveAttribute('data-step','4')
  await expect(page.getByText('You are not here')).toBeVisible()
  for(const step of [3,2,1,0]){
    await page.keyboard.press('+')
    await expect(stage).toHaveAttribute('data-step',String(step))
  }
  await page.keyboard.press('-')
  await expect(stage).toHaveAttribute('data-step','1')
  await page.keyboard.press('Escape')
  await expect(stage.locator('nav a')).toHaveCount(9)
  await expect(stage.locator('nav a').first()).toBeVisible()
})

test('scroll pulls back and reduced motion starts on the map',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'})
  await gotoHydrated(page,'/project/x')
  await expect(page.locator('.lost-stage')).toHaveAttribute('data-step','0')
  await page.mouse.wheel(0,60)
  await expect(page.locator('.lost-stage')).toHaveAttribute('data-step','4')
  await page.emulateMedia({reducedMotion:'reduce'})
  await gotoHydrated(page,'/writing/cross-chain-credential-verificatio')
  await expect(page.locator('.lost-guess')).toHaveAttribute('href','/writing/cross-chain-credential-verification')
  await expect(page.locator('.lost-stage button')).toBeHidden()
  await expect(page.locator('.lost-stage nav')).toBeVisible()
})

test('the complete map is in the response with scripts off',async({browser,baseURL})=>{
  const page=await browser.newPage({javaScriptEnabled:false,baseURL})
  for(const url of ['/missing','/writing/missing','/projects/missing']){
    expect((await page.goto(url))?.status()).toBe(404)
    await expect(page.locator('.lost-stage nav a:visible')).toHaveCount(9)
    await expect(page.locator('.lost-stage button')).toBeHidden()
    await page.locator('summary').click()
    await expect(page.locator('details a').first()).toBeVisible()
    await expect(page.locator('footer a[href="#top"]')).toBeVisible()
  }
  await page.close()
})

for(const [width,height] of [[320,640],[360,740],[500,900],[1024,768],[1366,700],[1440,813],[2000,1100]]){
  test('map bounds at '+width,async({page})=>{
    await page.setViewportSize({width,height})
    await page.emulateMedia({reducedMotion:'reduce'})
    await gotoHydrated(page,'/missing')
    const issues=await page.locator('.lost-stage').evaluate(async stage=>{
      await document.fonts.ready
      const box=stage.getBoundingClientRect()
      const items=Array.from(stage.querySelectorAll('a,.lost-sign,strong'),el=>el.getBoundingClientRect())
      return document.documentElement.scrollWidth>innerWidth || items.some((a,i)=>
        a.left<box.left || a.right>box.right || a.top<box.top || a.bottom>box.bottom ||
        (i<9 && (a.height<44 || a.width<44 || items.slice(i+1).some(b=>
          a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top))))
    })
    expect(issues).toBe(false)
  })
}
