import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { CASE_STUDY_BASE, SOLULAB_CASE_STUDIES } from '@/lib/solulab-case-studies'

// The homepage is static HTML, so it holds a second copy of the list on /projects.
describe('SoluLab case studies', () => {
  it('are the same on the homepage and on /projects', () => {
    const page = new DOMParser().parseFromString(readFileSync('public/home/index.html', 'utf8'), 'text/html')
    const onHome = [...page.querySelectorAll('#cases a')].map((a) => ({
      name: a.querySelector('b')?.textContent,
      what: a.querySelector('span')?.textContent,
      href: a.getAttribute('href'),
    }))
    expect(onHome).toEqual(
      SOLULAB_CASE_STUDIES.map(({ name, what, path }) => ({ name, what, href: `${CASE_STUDY_BASE}${path}/` })),
    )
  })
})
