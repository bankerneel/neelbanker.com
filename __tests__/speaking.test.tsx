import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { Camera } from '@/components/site/speaking/camera'
import sitemap from '@/app/sitemap'
import Speaking, { metadata } from '@/app/(site)/speaking/page'
import { TALKS } from '@/lib/talks'

it('serves every talk, set and destination without a client or media request', () => {
  const doc = new DOMParser().parseFromString(renderToStaticMarkup(<Speaking />), 'text/html')
  expect(metadata.alternates.canonical).toBe('/speaking')
  expect(sitemap().filter(item => item.url.endsWith('/speaking'))).toHaveLength(1)
  expect(doc.querySelector('#sp-heading')?.textContent).toBe('Talks')
  expect(doc.querySelector('#consensus .sp-cue')?.textContent).toContain('04')
  expect(doc.querySelector('#consensus .sp-actions span')?.textContent).toBe('Recording not out yet')
  expect(doc.querySelector('#consensus a:not([href="#talks"])')).toBeNull()
  expect(doc.querySelectorAll('article')).toHaveLength(TALKS.length)
  expect(doc.querySelectorAll('iframe,video,img,canvas')).toHaveLength(0)
  for (const talk of TALKS) {
    const item = doc.getElementById(talk.poster)!
    expect(doc.querySelector(`#talks a[href="#${talk.poster}"]`)?.textContent).toContain(talk.title)
    expect(doc.querySelector(`svg[data-scene="${talk.poster}"] .sp-prop`)).toBeTruthy()
    for (const fact of [talk.title,talk.venue,talk.description,talk.type,...talk.topics]) {
      expect(item.textContent).toContain(fact)
    }
    for (const url of [talk.youtubeUrl,talk.eventUrl].filter(Boolean)) {
      expect(item.querySelector(`a[href="${url}"]`)?.getAttribute('rel')).toBe('noopener noreferrer')
    }
  }
  expect(doc.querySelector('#invite a[href="/work-with-me#enquire"]')).toBeTruthy()
  expect(doc.querySelector('footer a[href="#top"]')).toBeTruthy()
  expect(doc.body.textContent).not.toMatch(/[—–]|Principal/)
})

it('approaches a set on scroll, skips the approach with reduced motion and stops off screen', () => {
  const motion = Object.assign(new EventTarget(), { matches: false })
  let observe!: (entries: { isIntersecting: boolean }[]) => void
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: typeof observe) { observe = callback }
    observe() {}
    disconnect() {}
  })
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('matchMedia', () => motion)
  vi.useFakeTimers()
  const view = render(<>
    <div className="sp-hall" />
    <Camera />
    <div className="sp-script"><nav /><article data-scene="consensus" /></div>
  </>)
  try {
    const hall = view.container.querySelector('.sp-hall')!
    const stop = view.container.querySelector('article')!
    let top = innerHeight
    vi.spyOn(stop,'getBoundingClientRect').mockImplementation(() => new DOMRect(0,top))
    observe([{isIntersecting:true}])
    vi.advanceTimersToNextFrame()
    expect(hall).toHaveAttribute('data-distance','hall')
    top = innerHeight * .32
    window.dispatchEvent(new Event('scroll'))
    vi.advanceTimersToNextFrame()
    expect(hall).toHaveAttribute('data-focus','consensus')
    expect(hall).toHaveAttribute('data-distance','stage')
    motion.matches = true
    motion.dispatchEvent(new Event('change'))
    vi.advanceTimersToNextFrame()
    expect(hall).toHaveAttribute('data-distance','set')
    observe([{isIntersecting:false}])
    expect(hall).not.toHaveAttribute('data-live')
    top = innerHeight
    window.dispatchEvent(new Event('scroll'))
    vi.advanceTimersToNextFrame()
    expect(hall).toHaveAttribute('data-focus','consensus')
  } finally {
    view.unmount()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  }
})
