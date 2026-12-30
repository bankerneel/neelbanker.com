import { services } from '@/lib/work'
import { camera, fitArt, plate, pose } from './pose'

export function mountWork() {
  const stage = document.querySelector<HTMLElement>('.wk-stage')!
  const controller = new AbortController()
  const {signal} = controller
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const dial = stage.querySelector('input')!
  const knob = stage.querySelector<HTMLElement>('.wk-knob')!
  const pointer = knob.querySelector('i')!
  const links = Array.from(stage.querySelectorAll('a'))
  const sections = services.map(s => document.getElementById(s.id)!)
  const model = stage.querySelector<HTMLElement>('.wk-camera')!
  const plates = stage.querySelectorAll<HTMLElement>('.wk-plate')
  const scenes = stage.querySelectorAll<HTMLElement>('.wk-scene')
  const table = stage.querySelector<HTMLElement>('.wk-table')!
  let anchors:number[] = []
  let frame = 0, selected = -1, turn = 0
  let visible = false, targetTurn = 0
  let width = 0, height = 0
  const art = stage.querySelector<HTMLElement>('.wk-model')!
  function visibility() {
    stage.toggleAttribute('data-live', visible && !document.hidden && !calm.matches)
    if (visible) schedule()
  }
  function paint() {
    frame = 0
    const y = window.scrollY
    let t = 0
    for (let i=1;i<anchors.length;i++) {
      if (y <= anchors[i-1]) break
      t = i-1 + Math.min(1,(y-anchors[i-1])/(anchors[i]-anchors[i-1]))
    }
    // Allow time to read each stop before the next transition starts.
    const base = Math.floor(t)
    t = base + Math.min(1,Math.max(0,(t-base-.18)/.64))
    const stop = Math.round(t)
    if (height) {
      const offset = Math.max(0,anchors[0]-y)
      const {scale,shift} = fitArt(width,height,calm.matches && offset ? anchors[0] : offset)
      art.style.transform = `translate(-50%,-50%) translateY(${shift}px) scale(${scale})`
    } else art.style.transform = ''
    if (visible && !document.hidden && !calm.matches && Math.abs(targetTurn-turn)>.01) {
      turn += (targetTurn-turn)*.12
      schedule()
    }
    const p = pose(calm.matches ? stop : t)
    model.style.transform = camera(p,calm.matches ? 0 : p.scenes[2]*turn)
    plates.forEach((el,i) => { el.style.transform = plate(p.plates[i]) })
    table.style.transform = `translateY(${p.plates[5].y+23}em) rotateX(90deg)`
    scenes.forEach((el,i) => { el.style.opacity = String(p.scenes[i]) })
    if (stop !== selected) {
      selected = stop
      stage.dataset.stop = String(stop)
      dial.value = String(stop)
      dial.setAttribute('aria-valuetext',services[stop].stop)
      pointer.style.transform = `rotate(${stop*80-120}deg)`
      links.forEach((a,i) => {
        if (i === stop) a.setAttribute('aria-current','step')
        else a.removeAttribute('aria-current')
      })
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint)
  }
  function measure() {
    width = art.parentElement!.clientWidth
    height = window.innerWidth >= 1000 ? art.parentElement!.clientHeight : 0
    stage.toggleAttribute('data-fit',height>0)
    anchors = sections.map(s => s.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(s).scrollMarginTop)||0))
    schedule()
  }
  function seek(stop:number) {
    window.scrollTo({top:anchors[stop],behavior:'instant'})
    schedule()
  }
  dial.addEventListener('input',()=>seek(dial.valueAsNumber),{signal})
  // The track is circular for pointers. The native range owns keyboard and AT input.
  let centerX = 0, centerY = 0
  function drag(event:PointerEvent) {
    const x = event.clientX-centerX, y = event.clientY-centerY
    if (Math.hypot(x,y)<8) return
    const angle = Math.atan2(x,-y)*180/Math.PI
    if (Math.abs(angle)>158) return
    const stop = Math.max(0,Math.min(3,Math.round((angle+120)/80)))
    if (stop !== selected) seek(stop)
  }
  knob.addEventListener('pointerdown',e=>{
    if (e.button !== 0) return
    e.preventDefault()
    const box = knob.getBoundingClientRect()
    centerX = box.left+box.width/2
    centerY = box.top+box.height/2
    knob.setPointerCapture(e.pointerId)
    dial.focus({preventScroll:true})
    drag(e)
  },{signal})
  knob.addEventListener('pointermove',e=>{
    if (knob.hasPointerCapture(e.pointerId)) drag(e)
  },{signal})
  stage.addEventListener('pointermove',e=>{
    if (e.pointerType==='mouse' && !calm.matches) {
      targetTurn = (e.clientX/window.innerWidth-.28)*24
      if (selected===2) schedule()
    }
  },{signal})
  stage.querySelector('.wk-ring')!.addEventListener('animationend',()=>{
    stage.setAttribute('data-rang','')
  },{signal,once:true})
  const resize = new ResizeObserver(measure)
  for (const el of [stage,art.parentElement!,...sections,document.body]) resize.observe(el)
  const view = new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; visibility() })
  view.observe(stage)
  window.addEventListener('scroll',schedule,{signal,passive:true})
  window.addEventListener('resize',measure,{signal})
  document.addEventListener('visibilitychange',visibility,{signal})
  calm.addEventListener('change',()=>{visibility();schedule()},{signal})
  measure()
  return () => {
    stage.removeAttribute('data-fit')
    art.style.transform = ''
    controller.abort()
    resize.disconnect()
    view.disconnect()
    cancelAnimationFrame(frame)
  }
}
