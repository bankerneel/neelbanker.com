'use client'

import { useEffect } from 'react'

// Collapse each panel onto the last fold, then shrink the stack to the blue stop.
export async function closeLetter(paper: HTMLElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const last = paper.querySelector<HTMLElement>('#join')!
  const box = last.getBoundingClientRect()
  if (reduced.matches || box.top >= innerHeight || box.bottom <= 0 || !last.animate) return
  const stop = document.querySelector('.nl h1 i')!.getBoundingClientRect()
  // On a phone the headline has scrolled away. Keep the stop in the visible fold.
  const inView = stop.top >= 0 && stop.bottom <= innerHeight
  const dx = inView ? stop.left + stop.width/2 - box.left - box.width/2 : 0
  const dy = inView ? stop.top - box.top : box.height/2
  const panels = Array.from(paper.children) as HTMLElement[]
  const animations = panels.map((panel, index) => {
    const y = last.offsetTop - panel.offsetTop
    const scale = box.height / panel.offsetHeight
    const pin = `translateY(${y}px) perspective(1200px)`
    const square = `scale(${stop.width / box.width},${stop.height / panel.offsetHeight})`
    const blue = {transformOrigin: 'top', background: 'var(--acc)', borderColor: 'transparent', boxShadow: 'none'}
    return panel.animate([
      { transform: 'none', transformOrigin: 'top' },
      { transform: pin + ` rotateX(${index % 2 ? -86 : -74}deg) scaleY(${scale})`, transformOrigin: 'top', offset: .42 },
      { transform: pin + ` scaleY(${scale})`, transformOrigin: 'top', offset: .58 },
      { ...blue, transform: pin + ` translateY(${box.height/2}px) ${square}`, offset: .8 },
      { ...blue, transform: pin + ` translate(${dx}px,${dy}px) ${square}` },
    ], {duration: 900, easing: 'ease-in-out', fill: 'forwards'})
  })
  // Leave the solid blue square visible as the printed face folds away.
  const cover = panels[0]
  animations.push(cover.firstElementChild!.animate(
    [{opacity:1,offset:.55},{opacity:0,offset:.85}], {duration:900,fill:'forwards'}
  ))
  const cancel = () => animations.forEach(animation => animation.cancel())
  const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) cancel() })
  observer.observe(last)
  reduced.addEventListener('change', cancel)
  await Promise.allSettled(animations.map(a => a.finished))
  observer.disconnect()
  reduced.removeEventListener('change', cancel)
  cancel()
}

export function LetterMotion() {
  useEffect(() => {
    const paper = document.querySelector<HTMLElement>('.nl-paper')!
    const cover = paper.querySelector<HTMLElement>('.nl-cover')!
    const face = cover.firstElementChild as HTMLElement
    const folds = Array.from(paper.querySelectorAll<HTMLElement>('.nl-fold'))
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let visible = false
    let opening: Animation[] = []

    function draw() {
      frame = 0
      if (paper.hasAttribute('data-closed')) return
      if (scrollY > 0 && opening.length) {
        opening.forEach(a => a.cancel())
        opening = []
      }
      const top = paper.getBoundingClientRect().top
      const distances = folds.map(fold => top + fold.offsetTop)
      const range = Math.min(320, innerHeight * .4)
      const progress = distances.map(y => Math.min(1, Math.max(0, (innerHeight - y) / range)))
      // The first hinge rests closed until the reader approaches the letter.
      const approach = Math.min(1, Math.max(0, scrollY / 200))
      cover.style.setProperty('--hint', String(Math.max(0, 1 - approach * 6)))
      cover.style.transform = `rotate(${-6 * Math.max(0, 1 - approach * 3)}deg)`
      folds.forEach((fold, i) => {
        const open = distances[i] > innerHeight || fold.matches(':focus-within')
          ? 1 : Math.min(progress[i], approach)
        fold.style.transform = open === 1 ? '' : `perspective(1400px) rotateX(${-88 * (1-open)}deg)`
        fold.style.opacity = String(Math.min(1, open * 3))
      })
    }
    function schedule() {
      if (visible && !frame && !reduced.matches) frame = requestAnimationFrame(draw)
    }
    function reset() {
      cancelAnimationFrame(frame)
      frame = 0
      opening.forEach(a => a.cancel())
      cover.style.removeProperty('--hint')
      for (const el of [cover,...folds]) {
        el.style.transform = ''
        el.style.opacity = ''
      }
      schedule()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (!visible) opening.forEach(a => a.cancel())
      schedule()
    })
    observer.observe(paper)
    if (typeof cover.animate === 'function' && !reduced.matches && !scrollY && !location.hash) {
      const dot = document.querySelector('.nl h1 i')!.getBoundingClientRect()
      const box = cover.getBoundingClientRect()
      if (box.top < innerHeight) {
        const x = dot.x + dot.width/2 - box.x - box.width/2
        const y = dot.y + dot.height/2 - box.y - box.height/2
        const timing = { duration: 900, easing: 'cubic-bezier(.22,.7,.22,1)' }
        opening = [
          cover.animate([
            {transform:`translate(${x}px,${y}px) scale(${dot.width/box.width},${dot.height/box.height})`, background: 'var(--acc)'},
            {transform:'rotate(4deg) scale(.42,.63)',background:'var(--acc)',offset:.46},
            {transform:'rotate(-6deg)'},
          ],timing),
          face.animate([{opacity:0},{opacity:0,offset:.4},{opacity:1,offset:.8},{opacity:1}],timing),
        ]
      }
    }
    const resize = new ResizeObserver(schedule)
    resize.observe(paper)
    window.addEventListener('scroll', schedule)
    window.addEventListener('resize', schedule)
    paper.addEventListener('focusin', schedule)
    reduced.addEventListener('change', reset)
    return () => {
      visible = false
      reset()
      observer.disconnect()
      resize.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      paper.removeEventListener('focusin', schedule)
      reduced.removeEventListener('change', reset)
    }
  }, [])
  return null
}
