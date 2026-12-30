'use client'

import { useEffect } from 'react'

function mount(desk: HTMLElement) {
  const events = new AbortController()
  const {signal} = events
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) finish()
  })
  let cleanup: (() => void) | undefined
  function finish() {
    cleanup?.()
    cleanup = undefined
    for (const animation of desk.getAnimations({subtree:true})) animation.finish()
  }
  motion.addEventListener('change', finish, {signal})
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) finish()
  }, {signal})
  observer.observe(desk)
  desk.dataset.ready = ''

  for (const reader of desk.querySelectorAll<HTMLElement>('.bk-reader')) {
    const article = reader.closest('article')!
    const cover = article.querySelector('a')!
    const pages = Array.from(reader.querySelectorAll<HTMLElement>('.bk-page'))
    const back = reader.querySelector<HTMLButtonElement>('[data-back]')!
    const next = reader.querySelector<HTMLButtonElement>('[data-next]')!
    const corner = reader.querySelector<HTMLButtonElement>('.bk-corner')!
    const heading = reader.querySelector('h2')!
    let current = 0
    let start: number | undefined
    let distance = 0
    let width = 1

    function show(index:number) {
      current = index
      pages.forEach((page,i) => { page.hidden = i !== index })
      reader.querySelector('span')!.textContent = `Page ${index+1} of ${pages.length}`
      back.disabled = index === 0
      next.disabled = corner.hidden = index === pages.length-1
    }

    function open() {
      const from = cover.getBoundingClientRect()
      article.dataset.open = ''
      cover.inert = true
      show(0)
      heading.focus({preventScroll:true})
      reader.scrollIntoView({block:'center'})
      if (motion.matches) return
      const to = reader.getBoundingClientRect()
      const x = from.x - to.x + (from.width-to.width)/2
      const y = from.y - to.y + (from.height-to.height)/2
      const zoom = `translate(${x}px,${y}px) scale(${from.width/to.width},${from.height/to.height})`
      reader.animate([{transform:zoom},{transform:'none'}],{duration:430,easing:'ease-out'})
      const fly = cover.animate([
        {transform:zoom,transformOrigin:'center',offset:0}, {transform:'none',transformOrigin:'left center',offset:.46},
        {transform:'perspective(1400px) rotateY(-118deg)',opacity:0}
      ],{duration:900,easing:'ease-in-out'})
      cover.style.visibility = 'visible'
      const hide = () => {
        fly.onfinish = null
        cover.style.visibility = ''
      }
      fly.onfinish = hide
      cleanup = hide
    }

    function close() {
      finish()
      reset()
      cover.inert = false
      delete article.dataset.open
      cover.focus()
      cover.scrollIntoView({block:'center'})
    }

    function turn(delta:number, progress = 0) {
      const target = current + delta
      if (!pages[target]) return
      finish()
      reset()
      const old = pages[current]
      show(target)
      if (document.activeElement?.matches(':disabled,[hidden]') || reader.contains(document.activeElement) === false)
        heading.focus({preventScroll:true})
      if (reader.getBoundingClientRect().top < 0) reader.scrollIntoView()
      if (motion.matches) return
      const leaf = delta > 0 ? old : pages[target]
      const under = delta > 0 ? pages[target] : old
      old.hidden = false
      old.inert = true
      leaf.style.zIndex = '1'
      under.style.zIndex = '0'
      const fold = 'perspective(1400px) rotateY(-104deg)'
      const flat = `perspective(1400px) rotateY(${-70*progress}deg)`
      const animation = leaf.animate({transform:delta > 0 ? [flat,fold] : [fold,'none']},
        {duration:460,easing:'cubic-bezier(.3,.1,.25,1)'})
      const clean = () => {
        animation.onfinish = null
        animation.oncancel = null
        old.hidden = true
        old.inert = false
        leaf.style.zIndex = under.style.zIndex = ''
      }
      cleanup = clean
      animation.onfinish = clean
      animation.oncancel = clean
    }

    cover.addEventListener('click', e => { e.preventDefault(); open() }, {signal})
    reader.querySelector('[data-close]')!.addEventListener('click', close, {signal})
    back.addEventListener('click', () => turn(-1), {signal})
    next.addEventListener('click', () => turn(1), {signal})
    document.addEventListener('keydown', e => {
      if (!article.hasAttribute('data-open') || e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'Escape') close()
      if (e.target instanceof HTMLInputElement) return
      if (['ArrowRight','ArrowLeft'].includes(e.key)) {
        e.preventDefault()
        turn(e.key === 'ArrowRight' ? 1 : -1)
      }
    }, {signal})
    corner.addEventListener('pointerdown', e => {
      corner.setPointerCapture(e.pointerId)
      finish()
      width = reader.clientWidth
      start = e.clientX
    }, {signal})
    corner.addEventListener('pointermove', e => {
      if (start === undefined) return
      distance = Math.max(0,Math.min(1,(start-e.clientX)/width))
      if (motion.matches) return
      const beneath = pages[current+1]
      if (!beneath) return
      beneath.hidden = false
      beneath.inert = true
      pages[current].style.zIndex = '1'
      pages[current].style.transform = `perspective(1400px) rotateY(${-70*distance}deg)`
    }, {signal})
    function reset() {
      if (start !== undefined && pages[current+1]) {
        pages[current+1].hidden = true
        pages[current+1].inert = false
        pages[current].style.zIndex = ''
      }
      start = undefined
      pages[current].style.transform = ''
      distance = 0
    }
    corner.addEventListener('pointercancel', reset, {signal})
    corner.addEventListener('click', () => {
      turn(1, distance)
    }, {signal})
    if (location.hash === cover.hash) open()
  }
  return () => { events.abort(); observer.disconnect(); delete desk.dataset.ready }
}

export function Reader() {
  useEffect(() => mount(document.getElementById('available')!), [])
  return null
}
