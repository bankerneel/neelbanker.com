import { test, expect } from '@playwright/test'
import { gotoHydrated } from './helpers'

const slug='wamt-token-observability'
const story='/projects/'+slug

test('map, index, lift and the way back',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await gotoHydrated(page,'/projects')
  const house=page.locator('#'+slug)
  await expect(house).toHaveAttribute('href',story)
  await expect(page.locator('#row-'+slug+' a')).toHaveAttribute('href',story)
  await house.click()
  await expect(page).toHaveURL(new RegExp(story+'$'))
  await expect(page.getByRole('heading',{level:1})).toHaveText('Who Ate My Tokens')
  await expect(page.locator('.rm-story h2')).toHaveText(['Problem','Approach','Architecture','Outcome','Lessons'])
  await expect(page.getByRole('link',{name:'Repo'})).toHaveAttribute('href','https://github.com/bankerneel/wamt')
  await expect(page.getByRole('link',{name:'Live demo'})).toHaveAttribute('href','https://whoatemytokens.vercel.app')
  await page.getByRole('link',{name:'Ground Lessons'}).click()
  await expect(page).toHaveURL(/#floor-0$/)
  await page.getByRole('link',{name:'Back to the map'}).click()
  await expect(house).toHaveAttribute('data-mark','')
})

test('filters apply to both sides of the map and survive a reload',async ({page})=>{
  await page.setViewportSize({width:1280,height:860})
  await gotoHydrated(page,'/projects')
  await page.getByRole('button',{name:'My own'}).click()
  await page.getByRole('button',{name:'AI',exact:true}).click()
  await page.getByRole('searchbox').fill('Rust')
  await expect(page.locator('output')).toHaveText('1 of 38 projects')
  await expect(page).toHaveURL(/for=personal&kind=ai&q=Rust/)
  await gotoHydrated(page,page.url())
  await expect(page.locator('#index li:visible')).toHaveCount(1)
  await expect(page.locator('.ct-sheet a:not([inert])')).toHaveAttribute('id',slug)
  await page.getByRole('button',{name:'Clear'}).click()
  await expect(page.locator('#index li:visible')).toHaveCount(38)
})

test('the phone strip and long code fit at 360px',async ({page})=>{
  await page.setViewportSize({width:360,height:800})
  for(const route of ['/projects',story,'/projects/enclave-offline-doc-qa']){
    await gotoHydrated(page,route)
    if(route==='/projects'){
      await page.getByRole('button',{name:'Filter',exact:true}).click()
      await page.getByRole('button',{name:'Wallets'}).click()
      await expect(page.locator('#'+slug)).toHaveAttribute('inert','')
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  }
})
