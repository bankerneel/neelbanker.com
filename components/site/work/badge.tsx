'use client'
import { useEffect, useRef, useState } from 'react'
import { badge } from '@/lib/work'

function hang(pass:HTMLElement) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const controller = new AbortController()
  const {signal} = controller
  let angle = 0, velocity = 0, frame = 0, last = 0, origin = 0
  let visible = false, arrived = false, dragging = false
  function draw() { pass.style.transform = 'rotate('+angle+'rad)' }
  function tick(time:number) {
    const dt = Math.min(.04,(time-last)/1000)
    last = time
    velocity -= (46*Math.sin(angle)+3.5*velocity)*dt
    angle += velocity*dt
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
      last = performance.now()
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
    const next = Math.max(-.36,Math.min(.36,(origin-e.clientX)/300))
    velocity = Math.max(-1.5,Math.min(1.5,(next-angle)*1000/Math.max(8,e.timeStamp-last)))
    last = e.timeStamp
    angle = next
    draw()
  },{signal})
  pass.addEventListener('lostpointercapture',()=>{ dragging = false; settle() },{signal})
  return () => { controller.abort(); view.disconnect(); cancelAnimationFrame(frame) }
}

export function Badge() {
  const [name,setName] = useState('')
  const pass = useRef<HTMLDivElement>(null)
  useEffect(()=> typeof IntersectionObserver !== 'undefined' ? hang(pass.current!) : undefined,[])
  const company = name.trim() || badge.company
  return <div className="wk-id">
    <div className="wk-pass" ref={pass}>
      <div className="wk-card">
        <div className="wk-hole"/>
        <strong>{badge.name}</strong>
        <div>{badge.title}</div>
        <b style={{fontSize:Math.min(25,215/company.length)+'px'}}>{company}</b>
        <div className="wk-barcode"/>
      </div>
    </div>
    <label htmlFor="wk-company">{badge.label}</label>
    <input id="wk-company" maxLength={24} autoComplete="off" value={name} aria-describedby="wk-hint"
      onChange={event => setName(event.target.value.slice(0,24))}/>
    <div id="wk-hint">{badge.hint}</div>
  </div>
}
