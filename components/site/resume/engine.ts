export function mountResume(root: HTMLElement) {
  const get = (selector: string) => root.querySelector<HTMLElement>(selector)!
  const all = (selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector))
  const printer = get('.rs-printer')
  const sheet = get('.rs-sheet')
  const keys = all('[data-mode]')
  const pens = all('[data-pen]')
  const rows = all('[data-topics]')
  const parts = all('[data-move]')
  const count = get('[aria-live]')
  const expand = get('.rs-expand')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const listeners = new AbortController()
  const { signal } = listeners
  const running = new Set<Animation>()
  let pen: HTMLElement | undefined
  let timer: number | undefined

  const viewport = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) continue
      for (const animation of running) {
        if ((animation.effect as KeyframeEffect).target === entry.target) {
          animation.cancel()
          running.delete(animation)
        }
      }
    }
  })

  function stop() {
    running.forEach((a) => a.cancel())
    running.clear()
    viewport.disconnect()
  }
  function animate(el: HTMLElement, frames: Keyframe[], duration = 700) {
    const a = el.animate(frames, { duration, easing: 'cubic-bezier(.19,.8,.18,1)' })
    running.add(a)
    viewport.observe(el)
    a.onfinish = () => {
      viewport.unobserve(el)
      running.delete(a)
    }
  }

  // Sweep only the newly visible matches. Once marked, a row stays marked.
  const strokes = new IntersectionObserver((entries) => {
    let order = 0
    for (const entry of entries) {
      const row = entry.target as HTMLElement
      if (!row.hasAttribute('data-hit')) continue
      if (entry.isIntersecting && !row.hasAttribute('data-seen')) {
        row.dataset.seen = ''
        row.style.setProperty('--order', String(order++))
        row.toggleAttribute('data-sweep', !reduce.matches && !document.hidden)
      } else if (!entry.isIntersecting) {
        row.removeAttribute('data-sweep')
      }
    }
  })
  function mark(selected?: HTMLElement) {
    strokes.disconnect()
    pen = selected
    pens.forEach((p) => p.setAttribute('aria-pressed', String(p === pen)))
    root.toggleAttribute('data-marking', !!pen)
    if (pen) root.style.setProperty('--marker', getComputedStyle(pen).getPropertyValue('--pen'))
    let n = 0
    for (const row of rows) {
      const match =
        pen &&
        row.dataset.topics!.split(' ').includes(pen.dataset.pen!) &&
        (!row.classList.contains('rs-full') || root.dataset.zoom === 'everything')
      row.toggleAttribute('data-hit', !!match)
      row.removeAttribute('data-seen')
      row.removeAttribute('data-sweep')
      if (match) {
        n++
        strokes.observe(row)
      }
    }
    count.textContent = n === 1 ? count.dataset.one! : count.dataset.many!.replace('0', String(n))
  }

  function close() {
    printer.removeAttribute('data-open')
    expand.setAttribute('aria-expanded', 'false')
  }

  const visible = (box: DOMRect) => box.height && box.bottom > 0 && box.top < innerHeight
  function zoom(mode: string, initial = false) {
    const key = keys.find((k) => k.dataset.mode === mode) ?? keys[1]
    if (!initial && key.dataset.mode === root.dataset.zoom) return

    // Read the interrupted positions before cancelling. All layout reads are
    // batched at the two endpoints, never on an animation frame.
    const motion = !initial && !reduce.matches && !document.hidden
    const old = !initial ? parts.map((p) => p.getBoundingClientRect()) : []
    stop()
    close()
    root.dataset.zoom = key.dataset.mode
    keys.forEach((k) => k.setAttribute('aria-pressed', String(k === key)))
    get('.rs-display span').textContent = key.textContent
    mark(key === keys[0] ? undefined : pen)
    if (initial) return

    const edge = printer.getBoundingClientRect().bottom
    if (sheet.getBoundingClientRect().top < edge - 20) {
      // Keep the first shared visible line in place when leaving the long roll.
      const anchor = old.findIndex((b, i) => b.top >= edge && visible(b) && parts[i].offsetHeight)
      const delta =
        anchor < 0 || key === keys[0]
          ? sheet.getBoundingClientRect().top - edge
          : parts[anchor].getBoundingClientRect().top - old[anchor].top
      window.scrollBy(0, delta)
    }
    if (!motion) return
    const next = parts.map((p) => p.getBoundingClientRect())
    parts.forEach((el, i) => {
      const a = old[i],
        b = next[i]
      if (!visible(b)) return
      if (!a.width || !visible(a)) {
        animate(el, [
          { opacity: 0, transform: 'translateY(20px)' },
          { opacity: 1, transform: 'none' },
        ])
        return
      }
      const x = a.left - b.left,
        y = a.top - b.top
      animate(el, [
        { transform: `translate(${x}px,${y}px) scale(${a.width / b.width},${a.height / b.height})` },
        { transform: 'none' },
      ])
    })
  }

  function select(mode: string) {
    if (mode === root.dataset.zoom && location.hash === '#' + mode) return
    // On short screens bring the sentence into view before measuring the zoom.
    if (
      printer.getBoundingClientRect().top > 0 &&
      get('.rs-line').getBoundingClientRect().top > innerHeight - 80
    ) {
      printer.scrollIntoView({ block: 'start' })
    }
    if (location.hash !== '#' + mode) history.pushState(null, '', '#' + mode)
    zoom(mode)
  }
  const restore = () => zoom(location.hash.slice(1))
  root.dataset.ready = ''
  zoom(location.hash.slice(1), true)
  window.addEventListener('hashchange', restore, { signal })
  keys.forEach((key) => key.addEventListener('click', () => select(key.dataset.mode!), { signal }))
  pens.forEach((p) =>
    p.addEventListener(
      'click',
      () => {
        const expanded = printer.hasAttribute('data-open')
        if (root.dataset.zoom === 'line') select('page')
        mark(pen === p ? undefined : p)
        if (expanded) {
          close()
          expand.focus({ preventScroll: true })
        }
      },
      { signal },
    ),
  )
  get('[data-clear]').addEventListener('click', () => mark(), { signal })
  expand.addEventListener(
    'click',
    () => {
      expand.setAttribute('aria-expanded', String(printer.toggleAttribute('data-open')))
    },
    { signal },
  )
  get('.rs-print').addEventListener('click', () => window.print(), { signal })
  const copy = get('.rs-copy')
  const label = copy.textContent
  copy.addEventListener(
    'click',
    async () => {
      const line = get('.rs-line')
      try {
        await navigator.clipboard.writeText(line.textContent!.trim())
      } catch {
        const range = document.createRange()
        range.selectNodeContents(line)
        window.getSelection()?.removeAllRanges()
        window.getSelection()?.addRange(range)
        if (!document.execCommand?.('copy')) return
      }
      copy.textContent = copy.dataset.done!
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        copy.textContent = label
      }, 1800)
    },
    { signal },
  )

  // Reserve the full printer height when its controls dock.
  function dock(compact: boolean) {
    if (compact === printer.hasAttribute('data-docked')) return
    close()
    const height = printer.offsetHeight
    printer.toggleAttribute('data-docked', compact)
    printer.style.marginBottom = compact ? height - printer.offsetHeight + 'px' : ''
  }
  const sensor = get('.rs-sensor')
  function measure() {
    dock(false)
    // Switch once the compact controls will meet the paper at the slot.
    sensor.style.height = Math.max(1, printer.offsetHeight - 120) + 'px'
    dock(sensor.getBoundingClientRect().bottom <= 0)
  }
  measure()
  const pin = new IntersectionObserver(([entry]) => {
    dock(entry.boundingClientRect.bottom <= 0)
  })
  pin.observe(sensor)
  window.addEventListener('resize', measure, { signal })

  let printed = false
  const feed = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    if (printed || document.hidden) return
    printed = true
    if (reduce.matches || running.size) return
    animate(sheet, [{ transform: 'translateY(-180px)' }, { transform: 'none' }], 800)
    animate(
      get('.rs-slot i'),
      [{ transform: 'translateX(0)' }, { transform: 'translateX(800%)' }, { transform: 'translateX(0)' }],
      800,
    )
  })
  feed.observe(get('.rs-slot'))
  reduce.addEventListener('change', stop, { signal })
  document.addEventListener('visibilitychange', stop, { signal })
  return () => {
    stop()
    dock(false)
    clearTimeout(timer)
    listeners.abort()
    strokes.disconnect()
    pin.disconnect()
    feed.disconnect()
  }
}
