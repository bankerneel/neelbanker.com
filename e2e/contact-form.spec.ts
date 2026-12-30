import { test, expect } from '@playwright/test'
import { gotoHydrated, waitForHydration } from './helpers'

test.beforeEach(async ({ page }) => {
  await page.route('https://**cal.com/**', route => route.abort())
  await page.route('**/api/contact', route => route.abort())
})

test('the dial follows anchors and the keyboard selects a distance', async ({ page }) => {
  await page.emulateMedia({ reducedMotion:'reduce' })
  await gotoHydrated(page, '/work-with-me#audit')
  const dial = page.getByRole('slider', { name:'How closely should we work?' })
  await expect(dial).toHaveAttribute('aria-valuetext','One contract')
  await dial.press('ArrowRight')
  await expect(dial).toHaveAttribute('aria-valuetext','One system')
  await expect(page.locator('#review h2')).toBeInViewport()
  await page.getByRole('link',{name:'Every month'}).click()
  await expect(dial).toHaveAttribute('aria-valuetext','Every month')
})

test('mobile stops clear the pinned stage and links preselect the sheet', async ({ page }) => {
  await page.setViewportSize({width:390,height:844})
  await gotoHydrated(page, '/work-with-me?service=role')
  const service = page.getByRole('combobox')
  await expect(service).toHaveValue('Leadership / Recruiter Enquiry')
  await page.getByRole('link',{name:'One contract'}).click()
  await expect(page.locator('#wk-dial')).toHaveAttribute('aria-valuetext','One contract')
  expect(await page.locator('#audit').evaluate(el =>
    el.getBoundingClientRect().top - document.querySelector('.wk-stage')!.getBoundingClientRect().bottom
  )).toBeGreaterThanOrEqual(-1)
  await page.getByRole('link',{name:'Write to me about an audit'}).click()
  await expect(service).toHaveValue('Smart Contract Audit')
})

test('contact form requires valid email', async ({ page }) => {
  await gotoHydrated(page, '/work-with-me#enquire')
  const email = page.getByLabel('Email',{exact:true})
  await waitForHydration(email)
  await email.fill('not-an-email')
  await page.getByRole('button',{name:/send message/i}).click()
  await expect(email).toHaveAccessibleDescription('Enter a valid email address')
})
