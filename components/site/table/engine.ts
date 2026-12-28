import { dealFrames, playFrames } from './geometry'

export function mountTable(facts: HTMLElement, move: HTMLElement, flipTheme: () => void) {
  const controller = new AbortController()
  const { signal } = controller
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const mobile = matchMedia('(max-width:899px)')
  const copy = facts.querySelector('button')!
  const email = facts.querySelector<HTMLAnchorElement>('a[href^="mailto:"]')!
  const night = move.querySelector('button')!
  const original = copy.textContent
  let reset = 0
  copy.hidden = night.hidden = false
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email.textContent)
      if (signal.aborted) return
      copy.textContent = copy.dataset.copied!
      clearTimeout(reset)
      reset = window.setTimeout(() => copy.textContent = original, 1900)
    } catch {
      if (signal.aborted) return
      const range = document.createRange()
      range.selectNodeContents(email)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
    }
  }, {signal})
  let nightTurn: Animation | undefined
  night.addEventListener('click', () => {
    flipTheme()
    if (!document.startViewTransition && !calm.matches && typeof night.animate === 'function') {
      nightTurn?.cancel()
      nightTurn = night.animate([{transform:'rotateY(90deg)'},{transform:'rotateY(0deg)'}], {duration:280})
    }
  }, {signal})

  // Visible HTML is the default. An observer can start a deal once, never gate the text.
  const deals = new Map<HTMLElement, Animation[]>()
  const timers = new Set<number>()
  let lastY = scrollY, lastTime = performance.now(), fastUntil = 0
  function finish(card: HTMLElement) {
    deals.get(card)?.forEach(a => a.cancel())
    deals.delete(card)
  }
  function settle() {
    deals.forEach((_, card) => finish(card))
  }
  function skip() {
    fastUntil = performance.now() + 180
    settle()
  }
  window.addEventListener('scroll', () => {
    const now = performance.now()
    if (Math.abs(scrollY-lastY) > Math.min(innerHeight*.4, Math.max(80,(now-lastTime)*3))) skip()
    lastTime = now
    lastY = scrollY
  }, {signal, passive:true})
  window.addEventListener('hashchange', skip, {signal})
  window.addEventListener('beforeprint', skip, {signal})
  if (location.hash) skip()

  const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const row = entry.target
      observer?.unobserve(row)
      if (!HTMLElement.prototype.animate || signal.aborted || calm.matches || performance.now() < fastUntil || entry.boundingClientRect.top < innerHeight*.35) continue
      const cards = Array.from(row.querySelectorAll<HTMLElement>('[data-card]'))
      const boxes = cards.map(card => card.getBoundingClientRect())
      const timer = window.setTimeout(() => {
        cards.forEach(finish)
        timers.delete(timer)
      }, 1500)
      timers.add(timer)
      cards.forEach((card,i) => {
        const box = boxes[i]
        const roll = card.querySelector<HTMLElement>('.roll i')
        const frames = dealFrames(innerWidth/2-box.left-box.width/2, entry.boundingClientRect.top-box.top-box.height/2-64)
        const timing: KeyframeAnimationOptions = {duration:600,delay:75*i,fill:'backwards',easing:'ease-out'}
        const stock = card.querySelector<HTMLElement>('.stock')!
        const shade = card.querySelector<HTMLElement>('.cast')!
        if (roll) {
          // Only the paper edge and shadow travel. The print stays at its true width.
          const edge = roll.animate([
            { transform:'translateX(0)' }, { transform:'translateX(19%)',offset:.24 },
            { transform:'translateX(100%)',offset:.92 }, { transform:'translateX(100%)' },
          ], timing)
          const shadow = shade.animate([
            {transform:'translate(0,0) scaleX(0)'}, {transform:'translate(4px,10px) scaleX(.97)',offset:.86},
            {transform:'translate(4px,5px) scaleX(1)'},
          ], timing)
          deals.set(card,[edge,shadow])
          edge.onfinish = () => finish(card)
          return
        }
        const shadow = frames.map((frame,j) => ({...frame,transform:
          `translate3d(${j<3?14:4}px,${j<3?20:5}px,-2px) `+frame.transform}))
        const turn = stock.animate(frames,timing)
        deals.set(card,[turn,shade.animate(shadow,timing)])
        turn.onfinish = () => finish(card)
      })
    }
  })
  facts.querySelectorAll('[data-row]').forEach(row => observer?.observe(row))

  // Measure the stationary wrapper once on entry. Coalesce mouse events to one paint.
  let frame = 0
  let active: HTMLElement | undefined
  let bounds: DOMRect
  let x = 0, y = 0
  function rest() {
    cancelAnimationFrame(frame)
    frame = 0
    active?.classList.remove('lift')
    active?.style.removeProperty('transform')
    active = undefined
  }
  function tilt() {
    frame = 0
    if (!active) return
    const angle = (n:number) => Math.min(6,Math.max(-6,12*(n-.5)))
    active.style.transform = `perspective(1400px) translateY(-5px) rotateX(${angle(y)}deg) rotateY(${-angle(x)}deg) rotate(var(--slant,0deg))`
  }
  facts.querySelectorAll<HTMLElement>('[data-card]').forEach(card => {
    const wrapper = card.parentElement!
    wrapper.addEventListener('focusin', () => finish(card), {signal})
    wrapper.addEventListener('pointerenter', e => {
      finish(card)
      if (e.pointerType !== 'mouse' || calm.matches) return
      rest()
      bounds = wrapper.getBoundingClientRect()
      active = card
      active.classList.add('lift')
    }, {signal})
    wrapper.addEventListener('pointermove', e => {
      if (active !== card) return
      x = (e.clientX-bounds.left)/bounds.width
      y = (e.clientY-bounds.top)/bounds.height
      if (!frame) frame = requestAnimationFrame(tilt)
    }, {signal})
    wrapper.addEventListener('pointerleave', rest, {signal})
  })

  const fan = move.querySelector<HTMLElement>('.fan')!
  const slots = Array.from(fan.querySelectorAll('li'))
  let hover = -1, focus = -1, chosen = -1, turnTimer = 0
  let play: Animation | undefined, navigation = 0
  function select() {
    const next = mobile.matches ? -1 : focus >= 0 ? focus : hover
    if (play || next === chosen) return
    chosen = next
    clearTimeout(turnTimer)
    slots.forEach((li,i) => {
      li.classList.toggle('chosen',i===next)
      li.classList.remove('turned')
      const distance = i-next
      if (!calm.matches && next >= 0 && Math.abs(distance)===1 ) {
        li.style.setProperty('--shift', distance*(i===0 || i===slots.length-1 ? .85 : 1.65)+'cqw')
      } else li.style.removeProperty('--shift')
    })
    if (next >= 0) turnTimer = window.setTimeout(() => slots[next].classList.add('turned'),200)
  }
  function restore() {
    clearTimeout(navigation)
    clearTimeout(turnTimer)
    play?.cancel()
    play = undefined
    slots.forEach(li => {
      li.classList.remove('playing')
      li.querySelector('a')!.style.removeProperty('transform-origin')
    })
    hover = focus = -1
    select()
    rest()
    settle()
  }
  slots.forEach((li,i) => {
    const link = li.querySelector('a')!
    link.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') { hover = i; select() }
    }, {signal})
    link.addEventListener('pointerleave', () => { hover = -1; select() }, {signal})
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) { focus = i; select() }
    }, {signal})
    link.addEventListener('blur', () => { focus = -1; select() }, {signal})
    link.addEventListener('click', e => {
      if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey ||
          calm.matches || link.target || !link.animate) return
      e.preventDefault()
      if (play) return
      clearTimeout(turnTimer)
      const box = link.querySelector('.held')!.getBoundingClientRect()
      const slot = link.getBoundingClientRect()
      link.style.transformOrigin = (box.left + box.width/2 - slot.left)+'px '+(box.top + box.height/2 - slot.top)+'px'
      const target = move.querySelector('.invitation')!.getBoundingClientRect()
      const duration = mobile.matches ? 245 : 395
      const x = innerWidth/2-box.left-box.width/2
      const y = (mobile.matches ? Math.max(94,box.top-38) : target.bottom+box.height*.29)-box.top-box.height/2
      li.classList.add('playing')
      play = link.animate(playFrames(x,y,mobile.matches),{duration,fill:'forwards',easing:'ease-in-out'})
      navigation = window.setTimeout(() => window.location.assign(link.href),duration)
    }, {signal})
  })
  window.addEventListener('pageshow', restore, {signal})
  window.addEventListener('pagehide', restore, {signal})
  function change() {
    if (play) play.finish()
    else restore()
  }
  calm.addEventListener('change', change, {signal})
  mobile.addEventListener('change', change, {signal})
  return () => {
    controller.abort()
    nightTurn?.cancel()
    observer?.disconnect()
    timers.forEach(timer => clearTimeout(timer))
    clearTimeout(reset)
    copy.textContent = original
    copy.hidden = night.hidden = true
    restore()
  }
}
