import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'
import Resume from '@/app/(site)/resume/page'
import { mountResume } from '@/components/site/resume/engine'
import { resume as r, RESUME_TOPICS } from '@/lib/resume'
import { escapeTex, resumeTex } from '@/lib/resume-tex'

const html = renderToStaticMarkup(<Resume />)
const doc = new DOMParser().parseFromString(html, 'text/html')
const tex = resumeTex(readFileSync('scripts/resume-preamble.tex', 'utf8'))
const lines = [...r.jobs.flatMap((j) => j.roles.flatMap((role) => role.lines)), ...r.projects]
afterEach(() => {
  vi.unstubAllGlobals()
  history.replaceState(null, '', '/')
  document.body.replaceChildren()
})

it('serves all zoom targets, one shared sentence and the complete document without scripts', () => {
  expect(doc.querySelector('main')?.dataset.zoom).toBe('page')
  for (const { id, label } of r.zooms) {
    expect(doc.getElementById(id)).toBeTruthy()
    expect(doc.querySelector('[data-mode="' + id + '"]')?.textContent).toBe(label)
    expect(html).toContain('href="#' + id + '"')
  }
  expect(doc.querySelector('.rs-line')?.textContent).toBe(r.line)
  const sheet = doc.querySelector('.rs-sheet')!.cloneNode(true) as HTMLElement
  for (const item of lines) {
    expect(sheet.textContent).toContain(item.text)
    expect(tex).toContain(escapeTex(item.text))
  }
  sheet.querySelectorAll('.rs-full').forEach((el) => el.remove())
  for (const item of lines) expect(sheet.textContent!.includes(item.text)).toBe(!!item.page)
})

it('keeps the two downloadable sources in sync and escapes TeX characters', () => {
  expect(escapeTex('A&B $2_#%{}^~\\')).toBe(
    String.raw`A\&B \$2\_\#\%\{\}\textasciicircum{}\textasciitilde{}\textbackslash{}`,
  )
  for (const folder of ['public/resume', 'resume']) {
    expect(readFileSync(folder + '/neel-banker-resume.tex', 'utf8')).toBe(tex)
  }
  for (const text of [html, tex])
    expect(text).not.toMatch(/Principal|Engineering Lead|Ranked|Distributed Systems|[–—]/)
})

it('marks exactly the visible matching lines at each zoom and toggles off', () => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {} }))
  document.body.innerHTML = html
  const root = document.querySelector<HTMLElement>('.rs')!
  const cleanup = mountResume(root)
  const click = (selector: string) => root.querySelector<HTMLElement>(selector)!.click()
  try {
    click('[data-mode=line]')
    click('[data-pen=ai]')
    expect(root.dataset.zoom).toBe('page')
    click('[data-clear]')
    for (const mode of ['page', 'everything']) {
      click('[data-mode=' + mode + ']')
      for (const { id } of RESUME_TOPICS) {
        const selector = '[data-pen=' + id + ']'
        click(selector)
        const expected =
          lines.filter((l) => (mode === 'everything' || l.page) && l.topics.includes(id)).length +
          r.skills.filter((s) => s.topics.includes(id)).length
        expect(root.querySelectorAll('[data-hit]')).toHaveLength(expected)
        expect(root.querySelector('[aria-live]')?.textContent).toBe(r.found(expected))
        click(selector)
        expect(root.querySelectorAll('[data-hit]')).toHaveLength(0)
      }
    }
  } finally {
    cleanup()
  }
})

it('restores a fragment, copies the exact line and switches without motion', async () => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {} }))
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  history.replaceState(null, '', '/resume#line')
  document.body.innerHTML = html
  const root = document.querySelector<HTMLElement>('.rs')!
  const cleanup = mountResume(root)
  try {
    expect(root.dataset.zoom).toBe('line')
    root.querySelector<HTMLButtonElement>('.rs-copy')!.click()
    await Promise.resolve()
    expect(writeText).toHaveBeenCalledWith(r.line)
    expect(root.querySelector('.rs-copy')?.textContent).toBe(r.copied)
    history.replaceState(null, '', '/resume#everything')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    expect(root.dataset.zoom).toBe('everything')
    expect(root.querySelector('[data-mode=everything]')?.getAttribute('aria-pressed')).toBe('true')
  } finally {
    cleanup()
  }
})
