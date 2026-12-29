import { test, expect } from '@playwright/test'
import { getAllResourceMeta } from '../lib/mdx'
import { gotoHydrated } from './helpers'

const books = getAllResourceMeta()
test('only published books open without scripts', async ({browser}) => {
  const page = await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:700}})
  await page.goto('/resources')
  for (const book of books) {
    const article = page.locator('article').filter({hasText:book.title})
    await expect(article.locator('form')).toHaveCount(book.comingSoon ? 0 : 1)
    if (book.comingSoon) {
      await expect(article.getByText('Coming soon')).toBeVisible()
      await expect(article.locator('a,button,input,.bk-reader')).toHaveCount(0)
    }
  }
  await page.close()
})

for (const reducedMotion of ['reduce','no-preference'] as const) {
  test('turn the checklist by corner and keyboard with '+reducedMotion, async ({page}) => {
    test.skip(books.find(book => book.slug === 'smart-contract-security-checklist')?.comingSoon === true,'Checklist is closed')
    await page.emulateMedia({reducedMotion})
    await page.route('**/api/download',route => route.fulfill({status:500,json:{}}))
    await gotoHydrated(page,'/resources')
    const book = page.locator('[data-ready] .bk-check')
    await book.getByRole('link',{name:/Open Smart/}).click()
    await expect(book.getByText('Access Control')).toBeVisible()
    const corner = book.getByRole('button',{name:'Turn page'})
    await corner.scrollIntoViewIfNeeded()
    await corner.hover()
    const box = (await corner.boundingBox())!
    await page.mouse.down()
    await page.mouse.move(box.x-120,box.y,{steps:5})
    await page.mouse.up()
    await expect(book.getByText('Oracle Risk')).toBeVisible()
    await page.keyboard.press('ArrowRight')
    await book.getByLabel('Email').fill('test@example.com')
    await book.getByRole('button',{name:/Download guide/}).click()
    await expect(book.getByRole('status')).toContainText('try again')
    await book.getByRole('button',{name:'Previous page'}).click()
    await expect(book.getByText('Oracle Risk')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(book.locator('.bk-book')).toBeFocused()
  })
}

test('covers, illustrations and stationery fit the desk', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'})
  await gotoHydrated(page,'/resources')
  await expect(page.locator('.bk-credit b')).toHaveCount(books.filter(book => book.comingSoon).length)
  await expect(page.locator('main form')).toHaveCount(books.filter(book => !book.comingSoon).length)
  await page.evaluate(() => document.fonts.ready)
  for (const [width,height] of [[1440,813],[1366,700],[1024,768],[500,900],[360,740],[320,640],[2000,1200]]) {
    await page.setViewportSize({width,height})
    const bounds = await page.evaluate(() => {
      const desk = document.querySelector('.bk-desk')!.getBoundingClientRect()
      const art = document.querySelectorAll('.bk-book, .bk-face svg, .bk-credit b, .bk-tools svg')
      return Array.from(art).flatMap(piece => {
        const rect = piece.getBoundingClientRect()
        if (!rect.width) return []
        const box = piece.closest('.bk-face')?.getBoundingClientRect() ?? desk
        return [rect.left-box.left,rect.top-box.top,box.right-rect.right,box.bottom-rect.bottom]
      })
    })
    expect(bounds.length).toBeGreaterThanOrEqual(16)
    expect(Math.min(...bounds),String(width)).toBeGreaterThan(0)
  }
})
