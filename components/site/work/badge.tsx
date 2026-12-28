'use client'
import { useEffect, useRef, useState } from 'react'
import { badge } from '@/lib/work'

const limit = (angle:number) => Math.max(-.36,Math.min(.36,angle))

function hang(pass:HTMLElement) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const controller = new AbortController()
  const {signal} = controller
  let angle = 0, velocity = 0, frame = 0, last = 0, origin = 0
  let visible = false, arrived = false, dragging = false
  function draw() { pass.style.transform = 'rotate('+angle+'rad)' }
  function tick(time:number) {
    const dt = last ? Math.max(0,Math.min(.04,(time-last)/1000)) : 0
    last = time
    velocity -= (46*Math.sin(angle)+3.5*velocity)*dt
    angle = limit(angle+velocity*dt)
    if (Math.abs(angle)+Math.abs(velocity)<.002) {
      angle = velocity = 0
      frame = 0
    } else frame = requestAnimationFrame(tick)
    draw()
  }
  function settle() {
    cancelAnimationFrame(frame)
    if (calm.matches) {
      angle = velocity = 0
      draw()
    } else if (visible && !document.hidden && !dragging) {
      last = 0
      frame = requestAnimationFrame(tick)
    }
  }
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible && !arrived) {
      arrived = true
      angle = -.16
    }
    settle()
  })
  view.observe(pass)
  calm.addEventListener('change',settle,{signal})
  document.addEventListener('visibilitychange',settle,{signal})
  pass.addEventListener('pointerdown',e=>{
    if (calm.matches || e.button!==0) return
    cancelAnimationFrame(frame)
    dragging = true
    pass.setPointerCapture(e.pointerId)
    origin = e.clientX+angle*300
    velocity = 0
    last = e.timeStamp
  },{signal})
  pass.addEventListener('pointermove',e=>{
    if (!pass.hasPointerCapture(e.pointerId) || calm.matches) return
    const next = limit((origin-e.clientX)/300)
    velocity = Math.max(-1.5,Math.min(1.5,(next-angle)*1000/Math.max(8,e.timeStamp-last)))
    last = e.timeStamp
    angle = next
    draw()
  },{signal})
  pass.addEventListener('lostpointercapture',()=>{ dragging = false; settle() },{signal})
  return () => { controller.abort(); view.disconnect(); cancelAnimationFrame(frame) }
}

export function BadgeCard({company=badge.company}:{company?:string}) {
  const line = useRef<HTMLSpanElement>(null)
  useEffect(()=>{
    const el = line.current!
    if (typeof ResizeObserver === 'undefined') return
    function fit() {
      if (!el.clientWidth) return
      el.style.fontSize = '25px'
      el.style.whiteSpace = 'nowrap'
      const size = 25*el.clientWidth/el.scrollWidth
      el.style.whiteSpace = ''
      // Prefer one line. Give long names two balanced lines at a readable size.
      el.style.fontSize = size >= 15 ? size+'px' : '20px'
      if (el.offsetHeight > 46) el.style.fontSize = '15px'
    }
    const observer = new ResizeObserver(fit)
    observer.observe(el.parentElement!)
    return () => observer.disconnect()
  },[company])
  return <div className="wk-card">
        <div className="wk-hole"/>
        <strong>{badge.name}</strong>
        <div>{badge.title}</div>
        <b><span ref={line}>{company}</span></b>
        <div className="wk-barcode"/>
      </div>
}

export function Badge() {
  const [name,setName] = useState('')
  const pass = useRef<HTMLDivElement>(null)
  useEffect(()=> typeof IntersectionObserver !== 'undefined' ? hang(pass.current!) : undefined,[])
  const company = name.trim() || badge.company
  return <div className="wk-id">
    <div className="wk-pass" ref={pass}>
      <BadgeCard company={company}/>
    </div>
    <label htmlFor="wk-company">{badge.label}</label>
    <input id="wk-company" maxLength={24} autoComplete="off" value={name} aria-describedby="wk-hint"
      onChange={event => setName(event.target.value.slice(0,24))}/>
    <div id="wk-hint">{badge.hint}</div>
  </div>
}
