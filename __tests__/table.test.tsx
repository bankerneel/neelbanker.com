import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import { Facts } from '@/components/site/table/facts'
import { Move } from '@/components/site/table/move'
import { mountTable } from '@/components/site/table/engine'
import { ruler, slot } from '@/components/site/table/geometry'
import { AWARDS, EDUCATION, JOBS, MOVES, STORY, TABLE } from '@/lib/about'
import { TALKS } from '@/lib/talks'

const now = '2026-12'
it('measures from January 2019 in months, with a local fold and two open ends', () => {
  const scale = ruler(now, JOBS[2].start)
  expect(scale.years).toEqual([2019,2020,2021,2022,2023,2024,2025,2026])
  const [hashirai, alchemy, solu] = JOBS.map(scale.job)
  expect(solu.left).toBeCloseTo(6/95)
  expect(solu.width).toBeCloseTo(58/95)
  expect(solu.crease).toBeCloseTo(21/58)
  expect(solu.left + solu.width * solu.crease).toBeCloseTo(27/95)
  expect(solu.left + solu.width).toBeCloseTo(alchemy.left)
  expect(alchemy.left).toBeCloseTo(64/95)
  expect(hashirai.left).toBeCloseTo(87/95)
  for (const job of [hashirai,alchemy]) expect(job.left + job.width).toBe(1)
  expect(ruler('2027-05',JOBS[2].start).job(JOBS[0]).width).toBeCloseTo(13/100)
})

it.each([320,390,768,900,1024,1141,1440,1800])('keeps resting and raised cards inside the table at %i', width => {
  const pad = width < 600 ? 16 : Math.min(width*.05,72)
  const table = width-2*pad
  // The widest tilted single card on small screens is the video card.
  const cardWidth = width < 900 ? table : table / 2
  const angle = 1.2*Math.PI/180
  expect((cardWidth*.5625+180)*Math.sin(angle)/2+5).toBeLessThan(pad)
  if (width < 900) return
  const slots = MOVES.map((_, i) => slot(i, MOVES.length))
  let edge = 0
  slots.forEach(s => {
    expect(s.left).toBeCloseTo(edge)
    expect(s.center).toBeGreaterThan(s.left)
    expect(s.center).toBeLessThan(s.right)
    const a = Math.abs(s.angle)*(width <= 1140 ? .55 : 1)*Math.PI/180
    const radius = (width*.17*Math.cos(a)+Math.max(310,width*.25)*Math.sin(a))/2
    expect(s.center*width-radius).toBeGreaterThan(5)
    expect(s.center*width+radius).toBeLessThan(width-5)
    edge = s.right
  })
  expect(edge).toBe(1)
})

function markup() {
  const root = document.createElement('main')
  root.innerHTML = renderToStaticMarkup(<><Facts now={now}/><Move/></>)
  return root
}
it('prints each fact once on its face and ships every destination without hydration', () => {
  const root = markup()
  function rows(selector: string, expected: string[][]) {
    const cards = root.querySelectorAll(selector)
    expect(cards).toHaveLength(expected.length)
    cards.forEach((card,i) => {
      for (const sentence of expected[i]) expect(card.textContent.split(sentence)).toHaveLength(2)
    })
  }
  rows('.career li', JOBS.map(j=>[j.company,j.title,j.note,...('promotion' in j ? [j.promotion] : [])]))
  rows('#story li', STORY.map(line=>[line]))
  rows('.study li', [...AWARDS.map(a=>[a.name,a.from,...(a.year ? [a.year] : [])]),
    ...EDUCATION.map(e=>[e.degree,e.school,...('note' in e ? [e.note] : [])])])
  rows('.talks li', TALKS.map(t=>[t.title,t.venue]))
  rows('.contact', [[TABLE.email,TABLE.location,TABLE.contact]])
  rows('.fan li', MOVES.map(m=>[m.name,m.line,m.back]))
  expect(Array.from(root.querySelectorAll('time')).map(t=>t.dateTime)).toEqual(
    ['2026-04','2024-05','2019-07','2021-04','2024-05','2021','2022','2021-10','2023-11','2016','2019'])
  root.querySelectorAll<HTMLAnchorElement>('.talks a').forEach((link,i)=>{
    if (!TALKS[i].youtubeUrl) {
      expect(link.getAttribute('href')).toBe('/speaking#'+TALKS[i].poster)
      expect(link.querySelector('img, .poster i')).toBeNull()
      expect(link.querySelector('h4')?.textContent).toBe(TALKS[i].title)
      return
    }
    expect(link.href).toBe(TALKS[i].youtubeUrl)
    expect(link.target).toBe('_blank')
    expect(link.querySelector('h4')?.textContent).toBe(TABLE.watch+TALKS[i].title)
    expect(link.querySelector('img')?.src).toBe('https://i.ytimg.com/vi/'+link.href.split('=')[1]+'/hqdefault.jpg')
    expect(link.querySelector('.poster svg')).toBeTruthy()
  })
  expect(Array.from(root.querySelectorAll('.fan a')).map(a=>a.getAttribute('href'))).toEqual(MOVES.map(m=>m.href))
})

function luminance(hex: string) {
  return [.2126,.7152,.0722].reduce((sum,weight,i) => {
    const v = parseInt(hex.slice(1+i*2,3+i*2),16)/255
    return sum + weight*(v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4)
  },0)
}

it('keeps text at 4.5:1 across both table palettes, including the fold and contact controls', () => {
  const css = ['public/site/site.css','components/site/table/table.css'].map(p=>readFileSync(p,'utf8')).join('\n')
  const vars: Record<string,string> = {}
  for (const dark of [false,true]) {
    for (const [,selector,body] of css.matchAll(/([^{}]+)\{([^{}]+)\}/g)) {
      if (selector.includes('dark')!==dark) continue
      for (const [,key,color] of body.matchAll(/--([\w-]+):\s*(#[\da-f]{6})/gi)) vars[key]=color
    }
    expect(vars.blue).toBe(dark?'#2f41a0':'#193fff')
    for (const [fg,bg] of [['ink','a'],['ink','bg'],['on-blue','blue'],['on-blue','black'],['mint','green'],
      ['mint','lead'],...['paper','gold','pink','mint','coral'].map(color=>['black',color])]) {
      const a=luminance(vars[fg]), b=luminance(vars[bg])
      expect((Math.max(a,b)+.05)/(Math.min(a,b)+.05),[dark,fg,bg].join(' ')).toBeGreaterThanOrEqual(4.5)
    }
  }
})

it('turns on focus, restores the hand, preserves modified clicks and releases controls', async () => {
  const root = markup()
  const media = Object.assign(new EventTarget(), {matches:false})
  vi.stubGlobal('matchMedia',()=>media)
  vi.useFakeTimers()
  document.body.append(root)
  const flip = vi.fn()
  const release = mountTable(root.querySelector('#facts')!,root.querySelector('#move')!,flip)
  const link = root.querySelector<HTMLAnchorElement>('.fan a')!
  const night = root.querySelector<HTMLButtonElement>('.night-card')!
  const copy = root.querySelector<HTMLButtonElement>('.contact button')!
  try {
    link.focus()
    vi.advanceTimersByTime(210)
    expect(link.closest('.turned')).toBeTruthy()
    window.dispatchEvent(new Event('pageshow'))
    expect(root.querySelector('.chosen,.turned')).toBeNull()
    link.addEventListener('click', e => {
      expect(e.defaultPrevented).toBe(false)
      e.preventDefault()
    })
    link.dispatchEvent(new MouseEvent('click',{ctrlKey:true,cancelable:true}))
    night.click()
    expect(flip).toHaveBeenCalledOnce()
    const writeText=vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator',{clipboard:{writeText}})
    copy.click()
    await Promise.resolve()
    expect(writeText).toHaveBeenCalledWith(TABLE.email)
    expect(copy.textContent).toBe(TABLE.copied)
    vi.advanceTimersByTime(2000)
    expect(copy.textContent).toBe(TABLE.copy)
    writeText.mockRejectedValueOnce(new Error())
    copy.click()
    await Promise.resolve()
    expect(window.getSelection()?.toString()).toBe(TABLE.email)
  } finally {
    release()
    root.remove()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  }
  expect(copy.hidden && night.hidden).toBe(true)
  night.click()
  expect(flip).toHaveBeenCalledOnce()
})

it('plays a plain click once, cancels on return, and lets reduced motion navigate directly', () => {
  const root = markup()
  const media = Object.assign(new EventTarget(), {matches:false})
  vi.stubGlobal('matchMedia',()=>media)
  vi.useFakeTimers()
  const link = root.querySelector<HTMLAnchorElement>('.fan a')!
  const cancel = vi.fn()
  const animate = vi.fn().mockReturnValue({cancel})
  link.animate = animate
  const release = mountTable(root.querySelector('#facts')!,root.querySelector('#move')!,vi.fn())
  try {
    const click = () => new MouseEvent('click',{cancelable:true})
    expect(link.dispatchEvent(click())).toBe(false)
    expect(animate.mock.calls[0][1].duration).toBeLessThan(450)
    expect(link.closest('.playing')).toBeTruthy()
    window.dispatchEvent(new Event('pageshow'))
    expect(cancel).toHaveBeenCalledOnce()
    expect(link.closest('.playing')).toBeNull()
    expect(vi.getTimerCount()).toBe(0)
    media.matches = true
    media.dispatchEvent(new Event('change'))
    link.addEventListener('click', e => {
      expect(e.defaultPrevented).toBe(false)
      e.preventDefault()
    })
    link.dispatchEvent(click())
    expect(animate).toHaveBeenCalledOnce()
  } finally {
    release()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  }
})
