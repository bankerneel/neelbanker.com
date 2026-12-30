import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { FOOTER_LINKS } from '@/lib/site-links'

describe('site links', () => {
  it('match the footer of the static homepage', () => {
    const html = readFileSync(join(process.cwd(), 'public/home/index.html'), 'utf8')
    const footer = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'))
    const links = [...footer.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(([, href, label]) => ({ href, label }))
    expect(links).toEqual(FOOTER_LINKS)
  })
})
