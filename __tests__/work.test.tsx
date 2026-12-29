import { afterEach, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import Work, {metadata} from '@/app/(site)/work-with-me/page'
import { ContactForm } from '@/components/site/work/form'
import { fitArt, pose, project, thickness } from '@/components/site/work/pose'
import { mountWork } from '@/components/site/work/engine'
import { Badge } from '@/components/site/work/badge'
import { services, serviceOption, work } from '@/lib/work'

afterEach(() => {
  vi.unstubAllGlobals()
  history.replaceState(null,'','/')
})

it('serves the complete copy, stops and jump destinations without scripts', () => {
  const doc = new DOMParser().parseFromString(renderToStaticMarkup(<Work/>),'text/html')
  expect(metadata.title).toBe('Work with me')
  expect(doc.querySelector('h1')?.textContent).toBe('Work with me')
  expect(doc.body.textContent).toContain(work.summary)
  for (const s of services) {
    const section = doc.getElementById(s.id)!
    expect(section.querySelector('h2')?.textContent).toBe(s.title)
    for (const line of [s.text,...s.items,s.button]) expect(section.textContent).toContain(line)
    expect(doc.querySelector('a[href="#'+s.id+'"]')).toBeTruthy()
  }
  for (const id of ['recruiters','book','enquire']) {
    expect(doc.getElementById(id)).toBeTruthy()
    expect(doc.querySelector('a[href="#'+id+'"]')).toBeTruthy()
  }
  expect(doc.querySelector('iframe')).toBeNull()
})

it('maps only supported query values to the existing form options', () => {
  expect(['call','audit','review','cto','role','other',null].map(serviceOption)).toEqual([
    '1:1 Strategy Call','Smart Contract Audit','Architecture Review','Fractional CTO / Advisor',
    'Leadership / Recruiter Enquiry','','',
  ])
})

it('keeps badge text local, literal and bounded', () => {
  const {container} = render(<Badge/>)
  const input = screen.getByLabelText('Your company’s name')
  fireEvent.change(input,{target:{value:'<img>123456789012345678901'}})
  expect(screen.getByText('<img>1234567890123456789')).toBeVisible()
  expect(container.querySelector('img')).toBeNull()
  fireEvent.change(input,{target:{value:''}})
  expect(screen.getByText('Your company')).toBeVisible()
})

it('links validation messages without submitting', () => {
  const fetch = vi.fn()
  vi.stubGlobal('fetch',fetch)
  render(<ContactForm/>)
  fireEvent.click(screen.getByRole('button'))
  expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Name is required')
  expect(screen.getAllByRole('textbox').filter(el => el.getAttribute('aria-invalid')==='true')).toHaveLength(3)
  expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid','true')
  expect(fetch).not.toHaveBeenCalled()
})

it('preselects from query and links, preserves a failed sheet and focuses success', async () => {
  const fetch = vi.fn().mockResolvedValueOnce({ok:false,json:async()=>({error:'Try again'})}).mockResolvedValueOnce({ok:true,json:async()=>({ok:true})})
  vi.stubGlobal('fetch',fetch)
  history.replaceState(null,'','/?service=role')
  render(<><button data-service="audit">Audit</button><ContactForm/></>)
  expect(screen.getByRole('combobox')).toHaveValue('Leadership / Recruiter Enquiry')
  expect(document.querySelector('.wk-brief .wk-card')).toBeTruthy()
  expect(document.querySelector('.wk-sheet .wk-stamp')).toBeNull()
  fireEvent.click(screen.getByText('Audit'))
  const stamp = document.querySelector('.wk-brief svg.wk-stamp')!
  expect(stamp).toHaveAttribute('aria-hidden','true')
  const audit = stamp.innerHTML
  fireEvent.change(screen.getByRole('combobox'),{target:{value:'Architecture Review'}})
  expect(stamp.innerHTML).not.toEqual(audit)
  fireEvent.change(screen.getByRole('combobox'),{target:{value:serviceOption('call')}})
  expect(stamp.querySelector('.wk-ring')).toBeTruthy()
  fireEvent.change(screen.getByRole('combobox'),{target:{value:serviceOption('cto')}})
  expect(stamp.querySelectorAll('.wk-week')).toHaveLength(4)
  fireEvent.change(screen.getByRole('combobox'),{target:{value:'Not sure yet'}})
  expect(stamp.querySelector('.wk-week,.wk-ring')).toBeNull()
  expect(stamp.querySelectorAll('polygon')).toHaveLength(18)
  fireEvent.click(screen.getByText('Audit'))
  expect(screen.getByRole('combobox')).toHaveValue('Smart Contract Audit')
  for (const [label,value] of [['Name','Test'],['Email','test@example.com'],["Brief description of what you’re building",'Hello there!']])
    fireEvent.change(screen.getByLabelText(label),{target:{value}})
  fireEvent.click(screen.getByText(/Send message/))
  expect(await screen.findByRole('alert')).toHaveTextContent('Try again')
  expect(JSON.parse(fetch.mock.calls[0][1].body).service).toBe('Smart Contract Audit')
  fireEvent.click(screen.getByText(/Send message/))
  expect(await screen.findByRole('status')).toHaveFocus()
  expect(screen.getByText('Thanks for writing.')).toBeVisible()
  expect(screen.queryByRole('combobox')).toBeNull()
})

it('opens only the blockchain drawer, separates the review and closes up for monthly help', () => {
  const [call,audit,review,cto] = [0,1,2,3].map(pose)
  expect(call.zoom).toBeLessThan(review.zoom)
  expect(cto.zoom).toBeGreaterThan(audit.zoom)
  expect(audit.plates.map(p=>p.z)).toEqual([0,0,0,0,156,0])
  expect(review.plates[1].y-review.plates[0].y).toBeGreaterThan(2*thickness)
  expect(cto.plates).toEqual(call.plates)
  for (const [i,p] of [call,audit,review,cto].entries()) {
    expect(p.scenes).toEqual([0,1,2,3].map(k=>Number(k===i)))
    for (const delta of [-.00001,.00001]) {
      const near = pose(i+delta)
      for (const key of ['x','y','zoom','pitch','yaw'] as const) expect(near[key]).toBeCloseTo(p[key],5)
      near.plates.forEach(({y,z},j) => {
        expect(y).toBeCloseTo(p.plates[j].y,5)
        expect(z).toBeCloseTo(p.plates[j].z,5)
      })
    }
  }
  for (let n=0;n<=300;n++) {
    const {plates} = pose(n/100)
    for (let i=1;i<6;i++) expect(plates[i].y-plates[i-1].y).toBeGreaterThan(thickness)
  }
})

it('uses the measured mobile anchors for both the range and reduced-motion poses', () => {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(<Work/>)
  document.body.append(root)
  class Observer { observe() {} disconnect() {} }
  vi.stubGlobal('ResizeObserver', Observer)
  vi.stubGlobal('IntersectionObserver', Observer)
  vi.stubGlobal('matchMedia', () => ({matches:true, addEventListener:vi.fn()}))
  const scrollTo = vi.fn()
  vi.stubGlobal('scrollTo',scrollTo)
  vi.stubGlobal('scrollY',0)
  let draw:FrameRequestCallback = () => {}
  vi.stubGlobal('requestAnimationFrame',(callback:FrameRequestCallback) => { draw=callback; return 1 })
  services.forEach((s,i)=>{
    const section = document.getElementById(s.id)!
    section.style.scrollMarginTop='350px'
    section.getBoundingClientRect=()=>new DOMRect(0,550+600*i,390,600)
  })
  const unmount = mountWork()
  try {
    draw(0)
    const dial = screen.getByRole('slider',{name:work.dial})
    expect(dial).toHaveAttribute('aria-valuetext','One call')
    fireEvent.input(dial,{target:{value:'2'}})
    expect(scrollTo).toHaveBeenCalledWith({top:1400,behavior:'instant'})
    vi.stubGlobal('scrollY',1250)
    fireEvent.scroll(window)
    draw(16)
    expect(dial).toHaveAttribute('aria-valuetext','One system')
    expect(root.querySelectorAll('.wk-scene')[2]).toHaveStyle({opacity:'1'})
    expect(root.querySelectorAll('.wk-plate')[4]).toHaveStyle({transform:'translate3d(0,97.5em,0em)'})
  } finally {
    unmount()
    root.remove()
  }
})

it('keeps the arrival swing bounded even when frame timestamps go backwards', () => {
  let tick:FrameRequestCallback = () => {}
  vi.stubGlobal('IntersectionObserver',class {
    constructor(private show:(entries:{isIntersecting:boolean}[])=>void) {}
    observe() { this.show([{isIntersecting:true}]) }
    disconnect() {}
  })
  vi.stubGlobal('matchMedia',()=>({matches:false,addEventListener:vi.fn()}))
  vi.stubGlobal('requestAnimationFrame',(cb:FrameRequestCallback)=>{ tick=cb; return 1 })
  const {container} = render(<Badge/>)
  const pass = container.querySelector<HTMLElement>('.wk-pass')!
  for (const time of [1200,100,116,132,148,2400]) {
    tick(time)
    const angle = Number(pass.style.transform.slice(7,-4))
    expect(Math.abs(angle)).toBeLessThanOrEqual(.16)
  }
})

// Screen-space outlines including strokes for the call, checks, notes and desk.
const overlays = [
  [[12,35],[408,372]],
  [[0,338],[600,437]],
  [[33,69],[590,379]],
  [[404,4],[597,60],[137,321],[401,433]],
]

function bounds(t:number, turn=0) {
  const p = pose(t)
  p.yaw += turn
  const points = [...(overlays[t] ?? [])]
  for (const {y,z} of p.plates)
    for (const x of [-122,122]) for (const h of [-16,16]) for (const d of [-71,71])
      points.push(project(p,x,y+h,z+d))
  // The tabletop has a hard shadow offset by 14 and 12 in local coordinates.
  for (const x of [-179,193]) for (const z of [-111,123])
    points.push(project(p,x,p.plates[5].y+23,z))
  const xs = points.map(([x])=>x), ys = points.map(([,y])=>y)
  return [Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)]
}

it('keeps projected corners, extended drawer and props inside the 600 by 440 drawing',()=>{
  for (let frame=0; frame<=300; frame++) {
    const t = frame/100
    for (const turn of [-7,0,7]) {
      const [left,right,top,bottom] = bounds(t,turn*pose(t).scenes[2])
      expect(Math.min(left,600-right,top,440-bottom)).toBeGreaterThanOrEqual(0)
    }
  }
})

it.each([[1440,813],[1366,700],[1280,720],[1536,730],[1440,900]])(
  'fits above the dial at %i x %i during intro and pin', (w,h)=>{
    const width = w*.56-27
    const height = h-14-30-24-16-(h<=840 ? 98 : 182)
    for (const stop of [0,1,2,3]) {
      const [left,right,top,bottom] = bounds(stop)
      for (const offset of stop ? [0] : [0,90,180,300,360]) {
        const {shift,scale} = fitArt(width,height,offset)
        expect(scale).toBeGreaterThan(0)
        expect(width/2+(left-300)*scale).toBeGreaterThanOrEqual(0)
        expect(width/2+(right-300)*scale).toBeLessThanOrEqual(width)
        expect(height/2+shift+(top-220)*scale).toBeGreaterThanOrEqual(0)
        expect(height/2+shift+(bottom-220)*scale).toBeLessThanOrEqual(height-offset)
      }
    }
  }
)
