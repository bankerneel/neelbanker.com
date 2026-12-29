import { beats, clamp, progressAt, trackAt, screens, ease, exchange, mix, scene, selection, slopes, type Beat, type Pose, type View } from './ace-scene'

type State = { beat: Beat; progress: number; pick: number; decision: number; count: number; pinned: boolean }
declare global {
  interface Window {
    __ace?: { seek: (beat: Beat | number, p?: number) => void; state: () => State }
  }
}

const grounds = ['var(--bg)', 'var(--c)', 'var(--y)', 'var(--team)', 'var(--a)']
const letters = ['var(--ink)', 'var(--cT)', 'var(--yT)', 'var(--team-t)', 'var(--ink)']
function transform(q: Pose, unit = 400, stretch = 1) {
  return `translate3d(${q.x}px,${q.y}px,${q.z}px) rotateZ(${q.rz}deg) rotateX(${q.rx}deg) rotateZ(${q.twist}deg) rotateY(${q.ry}deg) scale3d(${stretch * q.h / unit},${q.h / unit},${q.h / unit})`
}

export function mountAce(track: HTMLElement) {
  const one = (selector: string) => track.querySelector<HTMLElement>(selector)!
  const all = (selector: string) => Array.from(track.querySelectorAll<HTMLElement>(selector))
  const stage = one('.ac-stage'), camera = one('.ac-camera')
  const copies = all('.ac-copy'), nav = all('.ac-nav button'), hint = one('.ac-nav span')
  const choices = [all('#architect button'), all('#builder button')]
  const answers = [all('#architect .ac-answers>div'), all('#builder .ac-answers>div')]
  const still = all('#builder .ac-still>div')
  const main = one('.ac-main'), front = one('.ac-main .ac-blue'), faces = all('.ac-main .ac-blue svg'), cube = one('.ac-cube')
  const blocks = all('.ac-block'), values = blocks.map(el => Array.from(el.querySelectorAll('span')))
  const team = all('.ac-object.ac-person'), hand = all('.ac-skill'), shades = all('.ac-shades i')
  const wipes = all('.ac-wipe i'), count = one('.ac-count')
  const roles = all('.ac-roles button')
  const centers = roles.map(() => ({ x: 0, y: 0 }))
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const { signal } = events
  let view: View = { width: 0, height: 0 }
  let pinned = false, offset = 0, distance = 1, progress = 0, frame = 0, last = 0
  let decision = 0, pick: number | undefined, hover = -1, active = -1, hintTimer = 0
  let changing = -Infinity, oldDecision = 0, oldTilt = slopes[0] as number
  let picking = -Infinity, previous = selection(0).weights
  const flips = team.map(() => -Infinity)
  let yaw = 0, pitch = 0, targetYaw = 0, targetPitch = 0
  let drag: { id: number; x: number; y: number; start: number; moved: boolean } | undefined
  let state: State = { beat: 'ace', progress: 0, pick: 0, decision: 0, count: 10, pinned: false }

  function schedule() {
    if (!frame && !signal.aborted) frame = requestAnimationFrame(draw)
  }
  function select(group: number, index: number) {
    choices[group].forEach((button, i) => {
      const selected = i === index
      if (button.tabIndex === (selected ? 0 : -1) && answers[group][i].classList.contains('ac-selected') === selected &&
        button.getAttribute('aria-pressed') === String(selected)) return
      button.tabIndex = selected ? 0 : -1
      button.setAttribute('aria-pressed', String(selected))
      answers[group][i].classList.toggle('ac-selected', selected)
      if (group) still[i].classList.toggle('ac-selected', selected)
    })
  }
  function choose(group: number, i: number) {
    if (group) {
      previous = weights(performance.now())
      pick = i
      picking = performance.now()
    } else if (i !== decision) {
      const now = performance.now()
      oldTilt = exchange(oldTilt, slopes[decision], (now - changing) / 760).tilt
      if (now - changing > 245) oldDecision = decision
      decision = i
      changing = now
    }
    select(group, i)
    schedule()
  }
  function weights(now: number) {
    const next = selection(progress, pick).weights
    return next.map((k, i) => mix(previous[i], k, ease(now - picking, 0, 320)))
  }

  function place(el: HTMLElement, q: Pose, visible: boolean, unit = 400, stretch = 1) {
    if (el.style.display !== (visible ? '' : 'none')) el.style.display = visible ? '' : 'none'
    if (visible) el.style.transform = transform(q, unit, stretch)
  }
  function shadow(i: number, q: Pose, visible: boolean, flat: number, width = .7) {
    const el = shades[i]
    if (el.style.display !== (visible ? '' : 'none')) el.style.display = visible ? '' : 'none'
    if (!visible) return
    const scale = q.h / 400
    el.style.transform = `translate(${q.x + q.h * (.08 - .05 * flat)}px,${q.y + q.h * (.49 - 2.02 * Math.min(.18, flat) - .1 * Math.max(0, flat - .18))}px) rotate(${q.rz}deg) skewX(${-36 + flat * 30}deg) scale(${scale * width / .7},${scale * (.09 + .77 * flat)})`
  }

  function draw(now: number) {
    frame = 0
    const dt = Math.min(64, now - last)
    last = now
    const id = pinned ? progress : 0
    const move = (val: number, to: number) => {
      if (Math.abs(val - to) < .025) return to
      schedule()
      return mix(val, to, 1 - Math.exp(-dt / 93))
    }
    yaw = move(yaw, targetYaw)
    pitch = move(pitch, targetPitch)
    const t = (now - changing) / 760
    const action = exchange(oldTilt, slopes[decision], t)
    const turns = flips.map(start => {
      const time = now - start
      if (time < 1100) schedule()
      return ease(time, 0, 275) - ease(time, 825, 1100)
    })
    if (pinned && (t < 1 || now - picking < 320)) schedule()
    const s = scene(id, view, { ...action, yaw: yaw % 360, pitch, pick, weights: weights(now), hover, flips: turns })
    const { active: index, from, wipe, text } = s.ground
    state = { beat: beats[index].id, progress: id, decision, pick: s.pick, count: s.count, pinned }
    select(1, s.pick)
    if (!pinned) return
    stage.style.setProperty('--ground', grounds[from])
    stage.style.setProperty('--nav', grounds[wipe > .5 ? Math.min(4, from + 1) : from])
    /* A phone that hides its browser bar shows a strip of the track under the stage. */
    track.style.setProperty('--below', grounds[wipe > .5 ? Math.min(4, from + 1) : from])
    stage.style.setProperty('--next', grounds[from + 1] ?? grounds[from])
    stage.style.setProperty('--letter', letters[wipe > .5 ? Math.min(4, from + 1) : from])
    wipes.forEach(el => el.style.transform = `scaleX(${wipe})`)
    if (active !== index) {
      active = index
      copies.forEach((copy, i) => {
        copy.inert = i !== index
        copy.classList.toggle('ac-live', i === index)
      })
      nav.forEach((button, i) => {
        button.tabIndex = i === Math.min(3, index) ? 0 : -1
        if (i === index) button.setAttribute('aria-current', 'step')
        else button.removeAttribute('aria-current')
      })
    }
    if (index === 3 && !s.shown[roles.findIndex(button => button.tabIndex === 0)]) {
      roles.forEach((button, i) => button.tabIndex = i ? -1 : 0)
    }
    if (copies[index]) {
      copies[index].style.opacity = String(text)
      copies[index].inert = text <= 0
      copies[index].classList.toggle('ac-live', text > 0)
    }
    count.style.opacity = index === 3 ? String(text) : '0'
    const total = s.count === 50 ? '50+' : String(s.count)
    if (count.textContent !== total) count.textContent = total
    hint.style.visibility = !index && !hintTimer ? 'visible' : 'hidden'

    stage.classList.toggle('ac-gather', id >= .93)
    const showMain = id < .395 || id >= .9755
    place(main, s.main, showMain)
    main.style.pointerEvents = id < .063 ? 'auto' : 'none'
    const picture = id > .25 && id < .8 ? 1 : 0
    front.classList.toggle('ac-suit-0', picture === 1)
    faces.forEach((el, i) => el.style.display = picture === i ? '' : 'none')
    const flat = ease(id, .12, .204) * (1 - ease(id, .302, .371))
    shadow(0, s.main, showMain, flat * .18, .68 + .23 * flat)
    place(cube, { ...s.cube, h: s.cube.h * flat }, flat > 0)
    blocks.forEach((el, i) => {
      const old = t < .32
      values[i].forEach((span, j) => {
        const selected = j === (old ? oldDecision : decision)
        if (span.hidden === selected) span.hidden = !selected
      })
      const k = ease(id, .162, .175) * (1 - ease(id, .295, .318)) * (old ? 1 - action.slide : ease(action.drop, 0, .15))
      place(el, { ...s.blocks[i], h: s.blocks[i].h * k }, k > 0)
    })
    hand.forEach((el, i) => {
      const visible = id >= .395 && id < .654
      place(el, s.hand[i], visible)
      shadow(1 + i, s.hand[i], visible, 0)
    })
    team.forEach((el, i) => {
      const q = s.team[i], visible = id >= .654 && id < .9755 && s.shown[i]
      place(el, q, visible, 100, s.phone ? s.teamWidth / 2.1 : 1)
      shadow(8 + i, q, visible, .94, s.teamWidth)
      if (roles[i].hidden === visible) roles[i].hidden = !visible
      if (!visible) return
      const k = s.camera / (s.camera - q.z)
      const center = centers[i]
      center.x = s.origin.x + (q.x - s.origin.x) * k
      center.y = view.height / 2 + (q.y - view.height / 2) * k
      roles[i].style.transform = `translate(${center.x}px,${center.y}px)`
      if (i === 22 || i === 27) {
        el.classList.toggle('ac-flip', s.award < .5 || turns[i] > .5)
      }
    })
  }

  function go(i: number, local?: number, smooth = false) {
    const beat = beats[i]
    if (!beat) return
    if (!pinned) {
      copies[i]?.scrollIntoView()
      return
    }
    const p = local === undefined ? beat.stop : mix(beat.start, beat.end, clamp(local))
    window.scrollTo({ top: offset + trackAt(p) * distance, behavior: smooth ? 'smooth' : 'instant' })
    if (!smooth) { progress = p; schedule() }
  }
  function hash() {
    const i = copies.findIndex(el => '#' + el.id === location.hash)
    if (i >= 0) go(i)
  }
  function scroll() {
    if (!pinned) return
    const next = progressAt((scrollY - offset) / distance)
    if (next === progress && next === 1) return
    progress = next
    if (progress > .063) {
      drag = undefined
      targetYaw = yaw = targetPitch = pitch = 0
    }
    quietHint()
    schedule()
  }
  function quietHint() {
    if (pinned && progress < .115) {
      if (!hintTimer) schedule()
      clearTimeout(hintTimer)
      hintTimer = window.setTimeout(() => { hintTimer = 0; schedule() }, 6000)
    }
  }
  function measure() {
    const before = pinned
    const width = track.clientWidth
    pinned = !calm.matches
    track.classList.toggle('ac-pin', pinned)
    active = -1
    const height = stage.clientHeight
    const heights = copies.map(el => el.offsetHeight)
    const header = stage.querySelector('header')?.offsetHeight || 68
    const tops = heights.map(n => n + header + 8)
    tops[0] += 22
    if (width < 900 ? Math.max(...tops) > height - 166 : Math.max(...heights) > height - 144) pinned = false
    track.classList.toggle('ac-pin', pinned)
    view = { width, height, tops }
    offset = track.getBoundingClientRect().top + scrollY
    distance = Math.max(1, track.offsetHeight - height * .34)
    const x = width < 900 ? width / 2 : width * .7275
    camera.style.perspective = Math.max(width, height) * 2.6 + 'px'
    camera.style.perspectiveOrigin = `${x}px ${height / 2}px`
    wipes[0].style.width = x + .5 + 'px'
    wipes[1].style.width = width - x + .5 + 'px'
    if (!pinned) {
      copies.forEach(el => { el.inert = false; el.style.removeProperty('opacity') })
      progress = 0
    } else if (before && scrollY > offset && progress < 1) {
      window.scrollTo({ top: offset + trackAt(progress) * distance, behavior: 'instant' })
    } else progress = progressAt((scrollY - offset) / distance)
    schedule()
  }

  function flip(i: number) {
    flips[i] = performance.now()
    schedule()
  }
  all('[data-group]').forEach(group => {
    const buttons = Array.from(group.querySelectorAll('button'))
    const invoke = (i: number) => {
      switch (group.dataset.group) {
        case 'Decision': choose(0, i); break
        case 'Skill': choose(1, i); break
        case 'Team':
          if (!scene(progress, view).shown[i]) go(3, .68)
          flip(i)
          break
        case 'About': go(i, undefined, true)
      }
    }
    buttons.forEach((button, i) => {
      button.tabIndex = i ? -1 : 0
      button.addEventListener('click', event => {
        if (group.dataset.group !== 'Team' || !event.detail) return invoke(i)
        // On phones adjacent 44px targets overlap. Resolve the tap by distance.
        let nearest = i, best = Infinity
        centers.forEach(({ x, y }, j) => {
          if (roles[j].hidden) return
          const d = (x - event.clientX) ** 2 + (y - event.clientY) ** 2
          if (d < best) { best = d; nearest = j }
        })
        flip(nearest)
      }, { signal })
      button.addEventListener('keydown', e => {
        const step = ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : ['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : 0
        if (!step) return
        e.preventDefault()
        const j = (i + step + buttons.length) % buttons.length
        if (group.dataset.group === 'Team' && buttons[j].hidden) {
          go(3, .68)
          buttons[j].hidden = false
        }
        button.tabIndex = -1
        buttons[j].tabIndex = 0
        buttons[j].focus({ preventScroll: true })
        invoke(j)
      }, { signal })
    })
  })
  one('[data-next]').addEventListener('click', e => {
    if (!pinned) return
    e.preventDefault()
    go(1, undefined, true)
  }, { signal })
  track.addEventListener('focusin', e => {
    if (!pinned || !(e.target instanceof Element)) return
    const i = copies.findIndex(el => el.contains(e.target as Node))
    if (i >= 0 && i !== active) go(i)
  }, { signal })
  main.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    main.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: yaw, moved: false }
  }, { signal })
  main.addEventListener('pointermove', e => {
    if (drag && drag.id === e.pointerId) {
      const delta = e.clientX - drag.x
      drag.moved ||= Math.abs(delta) > 5 || Math.abs(e.clientY - drag.y) > 5
      targetYaw = drag.start + delta * 720 / view.width
    } else if (e.pointerType === 'mouse' && !drag) {
      targetYaw = 360 * Math.round(yaw / 360) + 18 * (e.clientX / view.width - (view.width < 900 ? .5 : .7275))
      targetPitch = 14 * (.5 - e.clientY / view.height)
    }
    schedule()
  }, { signal })
  function release() {
    drag = undefined
    targetYaw = 360 * Math.round(yaw / 360)
    targetPitch = 0
    schedule()
  }
  main.addEventListener('pointerup', e => {
    if (!drag || e.pointerId !== drag.id) return
    if (!drag.moved) go(1, undefined, true)
    release()
  }, { signal })
  main.addEventListener('pointercancel', release, { signal })
  main.addEventListener('pointerleave', () => { if (!drag) release() }, { signal })
  hand.forEach((el, i) => {
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = i; schedule() } }, { signal })
    el.addEventListener('pointerleave', () => { hover = -1; schedule() }, { signal })
    el.addEventListener('click', () => choose(1, i), { signal })
  })
  team.forEach((el, i) => el.addEventListener('click', () => flip(i), { signal }))
  track.addEventListener('keydown', quietHint, { signal })
  track.addEventListener('pointerdown', quietHint, { signal })
  track.addEventListener('pointermove', () => { if (hintTimer) quietHint() }, { signal })
  window.addEventListener('resize', measure, { signal })
  window.addEventListener('scroll', scroll, { passive: true, signal })
  window.addEventListener('hashchange', hash, { signal })
  calm.addEventListener('change', measure, { signal })
  document.fonts?.addEventListener('loadingdone', measure, { signal })
  select(0, 0)
  select(1, 0)
  track.style.setProperty('--screens',String(screens + .34))
  track.classList.add('ac-ready')
  measure()
  if (location.hash && pinned) {
    hash()
    if (location.hash === '#facts' || location.hash === '#move') document.querySelector(location.hash)?.scrollIntoView()
  }
  window.__ace = { seek: (beat, p) => go(typeof beat === 'number' ? beat : beats.findIndex(b => b.id === beat), p), state: () => state }
  return () => {
    events.abort()
    cancelAnimationFrame(frame)
    clearTimeout(hintTimer)
    delete window.__ace
    stage.classList.remove('ac-gather')
    track.classList.remove('ac-ready', 'ac-pin')
    track.style.removeProperty('--screens')
    copies.forEach(el => { el.inert = false; el.classList.remove('ac-live') })
    all('.ac-selected').forEach(el => el.classList.remove('ac-selected'))
    all('[data-group] button').forEach(el => {
      el.removeAttribute('tabindex')
      el.removeAttribute('aria-current')
      el.hidden = false
    })
    choices.forEach(group => group.forEach((el, i) => el.setAttribute('aria-pressed', String(i === 0))))
    values.flat().forEach(el => el.hidden = false)
    front.classList.remove('ac-suit-0')
    team.forEach(el => el.classList.remove('ac-flip'))
    count.textContent = '10'
    const styled = [stage, camera, main, cube, count, hint, ...wipes, ...faces, ...copies, ...blocks, ...shades, ...hand, ...team, ...roles]
    styled.forEach(el => el.removeAttribute('style'))
  }
}
