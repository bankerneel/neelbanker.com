import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { area, beats, progressAt, trackAt, exchange, scene, selection, slopes, type Pose } from '@/components/site/ace/ace-scene'
import { AceStage } from '@/components/site/ace/ace-stage'
import { mountAce } from '@/components/site/ace/ace-engine'
import { AWARDS, DECISIONS, HAND, HIRING } from '@/lib/about'

function rotate(x: number, y: number, degrees: number) {
  const t = degrees * Math.PI / 180
  return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]
}

const sizes = [[390, 780], [768, 1024], [1024, 640], [1440, 900], [1920, 1080]]
describe.each(sizes)('Ace at %i × %i', (width, height) => {
  const view = { width, height }
  it('scrubs across every boundary in both directions without a jump', () => {
    let previous: Pose[] = []
    let largest = 0
    let nearest = Infinity
    for (let i = 0; i <= 4000; i++) {
      const s = scene(i / 4000, view)
      const cards = [s.main, s.cube, ...s.blocks, ...s.hand, ...s.team]
      cards.forEach((q, j) => {
        const before = previous[j]
        if (before) {
          largest = Math.max(largest, Math.abs(q.x - before.x), Math.abs(q.y - before.y), Math.abs(q.z - before.z),
            Math.abs(q.h - before.h), Math.abs(q.rx - before.rx), Math.abs(q.ry - before.ry),
            Math.abs(q.rz - before.rz), Math.abs(q.twist - before.twist))
        }
        const radius = q.h * Math.hypot(1, j < 11 ? 1.5 : s.teamWidth) / 2
        nearest = Math.min(nearest, (s.camera - q.z - radius) / s.camera)
        if (q.h < 0 || q.h > Math.max(width, height)) throw Error('Invalid scale at ' + i)
      })
      previous = cards
    }
    expect(nearest).toBeGreaterThan(.6)
    expect(largest).toBeLessThanOrEqual(2)
  })
  it('keeps the projected seesaw and selected cards in their reading area', () => {
    function bounds(q: Pose, ratio: number, depth: number, beat: number) {
      const box = area(view, beat)
      const camera = Math.max(width, height) * 2.6
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) {
        let x = q.h * a * ratio / 2, y = q.h * b / 2, z = q.h * c * depth / 2
          ;[x, z] = rotate(x, z, -q.ry)
          ;[x, y] = rotate(x, y, q.twist)
          ;[y, z] = rotate(y, z, q.rx)
          ;[x, y] = rotate(x, y, q.rz)
        const k = camera / (camera - z - q.z)
        const px = box.x + (q.x + x - box.x) * k
        const py = height / 2 + (q.y + y - height / 2) * k
        expect(px).toBeGreaterThanOrEqual(box.left)
        expect(px).toBeLessThanOrEqual(box.left + box.width)
        expect(py).toBeGreaterThanOrEqual(box.top)
        expect(py).toBeLessThanOrEqual(box.top + box.height)
      }
    }
    bounds(scene(0, view).main, .7, .015, 0)
    for (const tilt of slopes) {
      const s = scene(beats[1].stop, view, { tilt })
      bounds(s.main, .7, .015, 1)
      bounds(s.cube, 1, 1, 1)
      s.blocks.forEach(q => bounds(q, 1.5, .3, 1))
    }
    HAND.forEach((_, pick) => bounds(scene(.5, view, { pick }).hand[pick], .7, .005, 2))
  })
})

it('holds the stops, walks the hand, and settles after one dip', () => {
  beats.forEach((beat, i) => {
    expect(progressAt(trackAt(beat.stop))).toBeCloseTo(beat.stop,10)
    if (i) expect(beat.start).toBe(beats[i - 1].end)
    expect(scene(beat.stop, { width: 390, height: 780 }).ground.active).toBe(i)
  })
  expect(new Set(Array.from({ length: 200 }, (_, i) => selection(.43 + i / 1000).pick)).size).toBe(7)
  expect(exchange(-4, -12, .72).tilt).toBeLessThan(-12)
  expect(exchange(-4, -12, 1).tilt).toBe(-12)
  const last = scene(.877, { width: 390, height: 780 })
  expect(last.count).toBe(50)
  expect(last.team.filter(q => q.ry === 180)).toHaveLength(2)
})

function luminance(hex: string) {
  return [1, 3, 5].reduce((sum, offset, i) => {
    const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255
    return sum + [.2126, .7152, .0722][i] * (channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4)
  }, 0)
}

it('keeps text contrast above 4.5 in both palettes', () => {
  const css = ['public/site/site.css', 'components/site/ace/ace.css'].map(file => readFileSync(file, 'utf8')).join('\n')
  const vars: Record<string, string> = { white: '#ffffff' }
  for (const theme of ['light', 'dark']) {
    for (const match of css.matchAll(/([^{}]+)\{([^{}]+)\}/g)) {
      if (match[1].includes('dark') !== (theme === 'dark')) continue
      for (const variable of match[2].matchAll(/--([\w-]+):(?:var\(--)?(#[0-9a-f]{6}|[\w-]+)/gi)) {
        vars[variable[1]] = vars[variable[2]] ?? variable[2]
      }
    }
    for (const [a, b] of [['ink', 'bg'], ['ink', 'a'], ['acc', 'accT'], ['c', 'cT'], ['y', 'yT'], ['team', 'team-t'],
    ['on-blue', 'blue'], ['black', 'paper'], ['black', 'pink'], ['black', 'gold'], ['black', 'mint'],
    ['black', '#ff795f'], ['white', '#004d3c'], ['white', 'black'], ['black', '#91a5ff'], ['pink', 'black']]) {
      const x = luminance(vars[a] ?? a), y = luminance(vars[b] ?? b)
      expect((Math.max(x, y) + .05) / (Math.min(x, y) + .05), theme + ' ' + a + ' ' + b).toBeGreaterThanOrEqual(4.5)
    }
  }
})

function markup() {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(<AceStage header={<header />} />)
  return root.querySelector<HTMLElement>('#ace-track')!
}

it('ships all four chapters and every sentence without JavaScript', () => {
  const root = markup()
  expect(root.querySelectorAll('.ac-copy')).toHaveLength(4)
  expect(root.querySelectorAll('.ac-camera .ac-object')).toHaveLength(61)
  expect(root.querySelectorAll('.ac-main,.ac-skill,.ac-object.ac-person')).toHaveLength(58)
  expect(root.classList.contains('ac-pin')).toBe(false)
  const copy = Array.from(root.querySelectorAll('.ac-copy')).map(el => el.textContent).join(' ')
  for (const sentence of [
    'I can build any part of it',
    'I’m Neel Banker, a technical architect in Ahmedabad, India. Currently working at Hashirai, where I build audit systems that record what AI agents did and why.',
    'With AI beside me, I work across frontend, backend, mobile, DevOps, desktop apps and blockchain.',
    'An ace can play high or low. I work the same way: the whole system one hour, one line of code the next.',
    'Turn the card', 'Just the facts', 'The architect',
    'Every good decision gives something up. I say what it is before we build.',
    'The builder', 'Blockchain is one card in my hand. Pick any of the seven and see something I built with it.',
    'The team lead', 'Blockchain Team Lead at SoluLab, Apr 2021 to May 2024',
    'My team grew from 10 engineers to more than 50. My job changed too, from making the decisions to helping other people make good ones.',
    'How I hired, in this order', AWARDS[0].name + ', 2021 and 2022.', 'What broke on the way to 50',
    ...DECISIONS.flatMap(d => [d.project, d.story, d.question, d.kept, d.gave]),
    ...HAND.flatMap(d => [d.label, d.line, d.project, d.link]),
    ...HIRING.flatMap(d => [d.rule, d.why]),
  ]) expect(copy).toContain(sentence)
  HAND.forEach(d => expect(root.querySelector('a[href="' + d.href + '"]')).toBeTruthy())
})

it('mounts once, seeks, accepts arrows and releases the stage', () => {
  vi.useFakeTimers()
  const root = markup()
  Object.defineProperties(root, { clientWidth: { value: 1440 }, offsetHeight: { value: 9900 } })
  Object.defineProperty(root.querySelector('.ac-stage'), 'clientHeight', { value: 900 })
  const motion = Object.assign(new EventTarget(), { matches: false })
  vi.stubGlobal('matchMedia', () => motion)
  vi.stubGlobal('scrollTo', vi.fn())
  document.body.appendChild(root)
  const cleanup = mountAce(root)
  try {
    window.__ace?.seek('builder')
    vi.advanceTimersByTime(32)
    expect(window.__ace?.state().beat).toBe('builder')
    const skill = root.querySelector<HTMLButtonElement>('#builder button')!
    skill.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
    expect(skill.nextElementSibling?.getAttribute('aria-pressed')).toBe('true')
    window.__ace?.seek('lead', .73)
    vi.advanceTimersByTime(32)
    expect(window.__ace?.state().count).toBe(50)
    const roles = root.querySelectorAll<HTMLButtonElement>('.ac-roles button')
    expect(roles[49].hidden).toBe(false)
    roles[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }))
    expect(document.activeElement).toBe(roles[49])
    motion.matches = true
    motion.dispatchEvent(new Event('change'))
    expect(root.classList.contains('ac-pin')).toBe(false)
    root.querySelectorAll<HTMLButtonElement>('#architect button')[2].click()
    expect(root.querySelector('#architect .ac-selected')?.textContent).toContain(DECISIONS[2].story)
  } finally {
    cleanup()
    root.remove()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  }
  expect(window.__ace).toBeUndefined()
  expect(root.querySelectorAll('[style], .ac-live, .ac-selected, [hidden]')).toHaveLength(0)
})
