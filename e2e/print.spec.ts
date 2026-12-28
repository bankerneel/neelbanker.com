import { test, expect } from '@playwright/test'
import { gotoHydrated } from './helpers'
import { resume } from '../lib/resume'

for (const zoom of resume.zooms) {
  test('resume prints a clean document at ' + zoom.label, async ({ page }) => {
    await gotoHydrated(page, '/resume#' + zoom.id)
    await expect(page.locator('.rs[data-ready]')).toHaveAttribute('data-zoom', zoom.id)
    await page.evaluate(() => (document.documentElement.dataset.theme = 'dark'))
    if (zoom.id !== 'line') await page.locator('[data-pen=ai]').click()
    await page.emulateMedia({ media: 'print' })
    await expect(
      page.locator('body>header:visible,footer:visible,button:visible,.rs-printer:visible,.rs-ruler:visible'),
    ).toHaveCount(0)
    const sheet = page.locator('.rs-sheet')
    await expect(sheet.locator('header')).toContainText(resume.contact.phone)
    await expect(sheet).toHaveCSS('color', 'rgb(0, 0, 0)')
    await expect(sheet.locator('.rs-jobs')).toBeVisible()
    await expect(sheet.locator('section').last()).toBeVisible({ visible: zoom.id === 'everything' })
    for (const format of ['A4', 'Letter']) {
      const pdf = await page.pdf({ format, printBackground: true })
      const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length
      expect(zoom.id === 'everything' ? [2, 3] : [1], format).toContain(pages)
    }
  })
}
