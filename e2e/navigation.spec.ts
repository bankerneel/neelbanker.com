import { test, expect } from '@playwright/test'
import { gotoHydrated, waitForHydration } from './helpers'

test.describe('desktop nav', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('links navigate and mark the current page', async ({ page }) => {
    await gotoHydrated(page, '/writing')
    const nav = page.getByRole('navigation', { name: 'Main', exact: true })
    await nav.getByRole('link', { name: 'Work' }).click()
    await expect(page).toHaveURL(/\/projects$/, { timeout: 20_000 })
    await expect(page.getByRole('navigation', {name:'Main',exact:true}).getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('navigation', {name:'Main',exact:true}).getByRole('link', { name: 'Writing' })).not.toHaveAttribute('aria-current', 'page')
  })

  test('zoom choices stay pinned while reading', async ({ page }) => {
    await gotoHydrated(page, '/writing/cross-chain-credential-verification')
    await page.evaluate(() => window.scrollTo(0, 1500))
    expect(await page.locator('.ln-bar').evaluate(el => el.getBoundingClientRect().top)).toBe(0)
  })
})

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  test('opens, navigates, and closes with Escape', async ({ page }) => {
    await gotoHydrated(page, '/home-film-preview')
    const toggle = page.getByRole('button', { name: 'Menu' })
    await toggle.click()
    await expect(page.getByRole('button', { name: /Close/ })).toHaveAttribute('aria-expanded', 'true')
    const menu = page.locator('#mobile-menu')
    await expect(menu).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()

    await page.getByRole('button', { name: 'Menu' }).click()
    await menu.getByRole('link', { name: 'About' }).click()
    // generous: in dev, /about may compile on first visit while other workers run
    // /about has its own root layout, so this is a full page load without this menu
    await expect(page).toHaveURL(/\/about$/, { timeout: 20_000 })
    await expect(menu).toHaveCount(0)
  })
})

test.describe('theme', () => {
  test.use({ colorScheme: 'dark' })

  test('is light by default even on a dark system, and the toggle is remembered', async ({ page }) => {
    await gotoHydrated(page, '/writing')
    const html = page.locator('html')
    await expect(html).toHaveAttribute('data-theme', 'light')

    await page.getByRole('button', { name: 'Switch to the dark theme' }).first().click()
    await expect(html).toHaveAttribute('data-theme', 'dark')
    expect(await page.evaluate(() => localStorage.getItem('nb-theme'))).toBe('dark')

    await page.reload()
    await expect(html).toHaveAttribute('data-theme', 'dark')
    await gotoHydrated(page, '/about')
    await expect(html).toHaveAttribute('data-theme', 'dark')
  })

  test('a notFound() page still gets a theme', async ({ page }) => {
    await gotoHydrated(page, '/writing/not-a-real-slug')
    await expect(page.locator('html')).toHaveAttribute('data-theme', /^(light|dark)$/)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await page.locator('#theme').click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await gotoHydrated(page, '/missing')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  })
})

test.describe('writing archive filter', () => {
  test('filters by pillar and keeps the choice in the URL', async ({ page }) => {
    await gotoHydrated(page, '/writing')
    const filters = page.getByRole('group', { name: 'Filter by topic' })
    const ai = filters.getByRole('button', { name: 'AI', exact: true })
    await waitForHydration(ai)
    await ai.click()
    await expect(page).toHaveURL(/\?pillar=ai$/)
    await expect(filters.getByRole('button', { name: 'AI', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText(/^\d+ of \d+ articles$/)).toBeVisible()

    await expect(page.locator('.ln-entry:visible:not([data-pillar=ai])')).toHaveCount(0)
    await expect(page.locator('.ln-entry:visible').first()).toBeVisible()
    await gotoHydrated(page, '/writing?pillar=leadership')
    await expect(filters.getByRole('button', { name: 'Leadership' })).toHaveAttribute('aria-pressed', 'true')
  })
})

test('inside matches open the full section and zoom follows the URL', async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await gotoHydrated(page,'/writing?q=loopback')
  const match=page.locator('.ln-hit[href*="why-i-built-who-ate-my-tokens"]')
  await expect(match).toContainText('loopback')
  await match.click()
  await expect(page).toHaveURL(/#a-night-and-a-day$/)
  await expect(page.locator('.ln-reader')).toHaveAttribute('data-mode','full')
  await page.getByRole('radio',{name:'One sentence'}).check()
  await expect(page).toHaveURL(/\?zoom=sentence$/)
  await expect(page.locator('#a-night-and-a-day')).toBeHidden()
  await page.keyboard.press('+')
  await expect(page).toHaveURL(/\?zoom=short$/)
  await page.locator('#a-night-and-a-day').getByRole('button',{name:'Closer'}).click()
  await expect(page.locator('#a-night-and-a-day .ln-full')).toBeVisible()
})
