export const beats = [
  { id: 'ace', start: 0, end: .115, stop: 0 },
  { id: 'architect', start: .115, end: .367, stop: .225 },
  { id: 'builder', start: .367, end: .66, stop: .441 },
  { id: 'lead', start: .66, end: .953, stop: .719 },
  { id: 'home', start: .953, end: 1, stop: 1 },
] as const
export type Beat = typeof beats[number]['id']
export type View = { width: number; height: number; tops?: number[] }
export type Choices = {
  pick?: number
  weights?: number[]
  tilt?: number
  slide?: number
  drop?: number
  yaw?: number
  pitch?: number
  hover?: number
  flips?: number[]
}
export type Pose = {
  x: number; y: number; z: number; h: number
  rx: number; ry: number; rz: number; twist: number
}
export const clamp = (x: number) => Math.max(0, Math.min(1, x))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t

// Extra reading time for the two complete deals. Map both ways so anchors
// and native scroll pass through exactly the same poses.
const stops = [
  [0, 0], [.719, 7.19], [.724, 7.74], [.87, 9.2], [.879, 9.99], [1, 11.2],
] as const
export const screens = stops[stops.length - 1][1]
function mapStop(value: number, source: 0 | 1) {
  const dest = 1 - source
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i]
    if (value <= b[source]) return mix(a[dest], b[dest], clamp((value - a[source]) / (b[source] - a[source])))
  }
  return stops[stops.length - 1][dest]
}
export const trackAt = (p: number) => mapStop(p, 0) / screens
export const progressAt = (fraction: number) => mapStop(fraction * screens, 1)

export function ease(p: number, start = 0, end = 1) {
  const t = clamp((p - start) / (end - start))
  return t * t * (3 - 2 * t)
}

function pose(x: number, y: number, h: number, z = 0, rx = 0, ry = 0, rz = 0, twist = 0): Pose {
  return { x, y, z, h, rx, ry, rz, twist }
}
function between(a: Pose, b: Pose, t: number) {
  return pose(mix(a.x, b.x, t), mix(a.y, b.y, t), mix(a.h, b.h, t), mix(a.z, b.z, t),
    mix(a.rx, b.rx, t), mix(a.ry, b.ry, t), mix(a.rz, b.rz, t), mix(a.twist, b.twist, t))
}

export function area({ width: w, height: h, tops }: View, i: number) {
  const stacked = w < 900
  const top = stacked ? tops?.[i] ?? h * [.51, .59, .5, .58][i] : 76
  const bottom = h - (stacked ? (i === 0 ? 86 : 66) : 32)
  const left = stacked ? 12 : w * .48
  const width = w - left - (stacked ? 12 : w * .025)
  const height = Math.max(1, bottom - top)
  return { top, left, width, height, x: left + width / 2, y: top + height / 2, stacked }
}

export function ground(p: number) {
  const beat = beats.findIndex(b => p < b.end)
  const active = beat < 0 ? 4 : beat
  const wipes = beats.slice(1).map(b => b.start)
  const index = wipes.findIndex(t => p < t + .023)
  const wipe = index < 0 ? 1 : ease(p, wipes[index] - .004, wipes[index] + .023)
  return {
    active, from: index < 0 ? 4 : index, wipe, text: index < 0 ? 1 :
      1 - ease(p, wipes[index] - (index === 3 ? .068 : .016), wipes[index] - (index === 3 ? .049 : .004)) + ease(wipe, .95, 1)
  }
}

export function selection(p: number, pick?: number) {
  const position = pick ?? 6 * clamp((p - .446) / .154)
  const weights = Array.from({ length: 7 }, (_, i) => 1 - ease(Math.abs(position - i), .035, .965))
  return { pick: Math.round(position), weights }
}

export const slopes = [-12, -8, -4]
export function exchange(from: number, to: number, t: number) {
  const landing = ease(t, .32, .72)
  return {
    tilt: from * (1 - ease(t, 0, .36)) + to * (landing + .32 * (ease(t, .55, .72) - ease(t, .72, 1))),
    slide: ease(t, 0, .32) * (1 - ease(t, .32, .42)),
    drop: ease(t, .32, .66),
  }
}

export function scene(p: number, view: View, c: Choices = {}) {
  const { width: w, height: h } = view
  const a = area(view, 0), b = area(view, 1), f = area(view, 2), g = area(view, 3)
  const camera = Math.max(w, h) * 2.6
  const size = Math.min(a.width * .92, a.height * .84, h * .62)
  const spin = ease(p, .063, .161), fall = ease(p, .122, .204)
  const rise = ease(p, .299, .376), turn = ease(p, .331, .395)
  const balance = ease(p, .166, .214) * (1 - ease(p, .298, .33))
  const angle = (c.tilt ?? slopes[0]) * balance
  const span = Math.min(b.width * .855, b.height * 1.22)
  const plank = pose(b.x, b.y + span * .055, span, 0, 69, 180, angle, 90)
  const deck = pose(f.x, f.y, Math.min(f.height * .64, f.width * .48))
  const small = pose(g.x, g.y, Math.min(g.height * .21, g.width * .145))
  const home = pose(w / 2, h * .81, Math.min(h * .22, w * .38), 0, -5, 360, -6)
  const input = 1 - ease(p, .025, .063)
  const front = pose(a.x, a.y - size * .026, size, 0, -7 + (c.pitch ?? 0) * input, -18 + (c.yaw ?? 0) * input, 8)
  let main = between(front, plank, fall)
  main.ry = mix(front.ry, 180, spin)
  main.y -= size * .052 * Math.sin(spin * Math.PI)
  main = between(main, { ...deck, ry: 180 }, rise)
  main.ry += 180 * turn
  // The outside of the grid travels nearly half a viewport. Give the sweep
  // a long constant-speed middle, with a short ramp at either end.
  const t = clamp((p - .879) / .12)
  const sweep = (t < .08 ? t * t / .16 : t > .92 ? .92 - (1 - t) ** 2 / .16 : t - .04) / .92
  const gather = ease(p, .89, .991)
  const returnCard = between(small, home, gather)
  returnCard.x = mix(g.x, home.x, sweep)
  returnCard.ry = 180 + 180 * ease(p, .952, .999)
  const close = ease(p, .59, .662)
  const base = between(deck, small, close)
  if (p >= .395) main = p < .662 ? { ...base, ry: 360 } : { ...returnCard, ry: 360 + 180 * ease(p, .68, .82) + returnCard.ry - 180 }

  if (a.stacked && p < .395) {
    // Keep the long diagonal clear of the answers as the plan stands up.
    main.h *= 1 - .25 * (ease(p, .095, .143) - ease(p, .143, .195) + ease(p, .298, .336) - ease(p, .336, .38))
    main.y += (b.y - a.y) * (ease(p, .086, .139) - fall)
  }
  const arrival = ease(p, .169, .213)
  const slide = c.slide ?? 0
  const drop = Math.min(arrival, c.drop ?? 1)
  const blocks = [-1, 1].map(side => {
    const x = side * (.304 + slide * .124)
    const y = -.123 - (1 - drop) * .185 * (1 - slide)
    const rad = angle * Math.PI / 180
    return pose(plank.x + span * (x * Math.cos(rad) - y * Math.sin(rad)),
      plank.y + span * (x * Math.sin(rad) + y * Math.cos(rad)), span * .22, span * .025, 0, 0, angle)
  })
  const cube = pose(plank.x, plank.y + span * .139, span * .178, 0, -14, -22)
  const open = ease(p, .395, .448) * (1 - close)
  const { pick, weights } = selection(p, c.pick)
  const lift = c.weights ?? weights
  const phone = w < 600
  const fanSize = Math.min(f.height * .49, f.width * (f.stacked ? .43 : .38))
  const hand = weights.map((_, i) => {
    const k = lift[i]
    let d = i - 3
    const spread = Math.min(f.width * .095, fanSize * .28)
    let offset = spread * d * (1 - k * Math.min(1, 99 / (3 * spread)))
    let depth = -2 * Math.abs(d) - i * .12
    if (phone) {
      // Leave three exposed edges on each side regardless of the selected suit.
      d = 0
      for (let j = 0; j < lift.length; j++) {
        if (j === i) continue
        const slot = i < j ? i : i - 1
        d += lift[j] * (slot < 3 ? slot - 3 : slot - 2)
      }
      offset = Math.min(f.width * .078, fanSize * .2, 32) * d
      depth = -Math.abs(d) * 2 - i * .12
    }
    const card = pose(f.x + offset,
      f.y + fanSize * (.06 + .021 * d * d - Math.min(.26, 112 / fanSize) * k - (c.hover === i ? .065 : 0) * (1 - k)),
      fanSize * (1 + Math.min(.38, 114 / fanSize) * k), depth + 24 * k, 0, 0, d * (f.stacked ? 8 : 10) * (1 - k))
    return between(between({ ...deck, z: -i * .6 }, card, ease(p, .395, .448)), { ...small, z: -i * .6 }, close)
  })

  const cols = phone ? 5 : 10
  const rows = 50 / cols
  const dx = Math.min(g.width / (cols + .8), g.height / (phone ? 3 : 6))
  const dy = Math.min(g.height / (rows + .65), dx * (phone ? .75 : 1.38))
  const ch = Math.min(dy * (phone ? .93 : 1.02), dx * (phone ? .43 : 1.2))
  const teamWidth = phone ? .7 + 1.4 * (ease(p, .654, .701) - ease(p, .882, .965)) : .7
  const award = ease(p, .834, .869)
  let count = 0
  const shown: boolean[] = []
  const team = Array.from({ length: 50 }, (_, i) => {
    const row = Math.floor(i / cols), col = i % cols
    const start = i < 10 ? .650 + i * .0007 : .724 + (i - 10) * .00088
    const deal = ease(p, start, start + .076)
    shown.push(i === 0 || deal > 0)
    if (deal > .91) count++
    const collect = ease(p, .884 + (49 - i) * .00025, .97)
    const slap = Math.sin(deal * Math.PI)
    const flip = c.flips?.[i] ?? 0
    const medal = i === 22 || i === 27
    const raised = (medal ? award : flip) * (1 - ease(p, .887, .936))
    const y = (row - (rows - 1) / 2) * dy
    const x = (col - (cols - 1) / 2) * dx
    const first = i < 10 ? 1 - ease(p, .724, .803) : 0
    const target = pose(g.x + (phone && medal ? (i === 22 ? -1 : 1) * dx * raised : 0) + x * (1 - .045 * y / g.height) + (!phone && i < 10 ? first * (col < 5 ? 2.5 : -2.5) * dx : 0),
      g.y + (g.stacked ? 0 : g.height * .06) + y + first * dy * (rows / 2 - .5 - (!phone && col < 5 ? 1 : phone ? .5 : 0)),
      ch * (1 + .17 * slap + .09 * first + raised * (phone ? .95 : .32)), y * .27 + slap * 54 + raised * 88, (phone ? 24 : 30) * (1 - raised) - slap * 38,
      180 * (medal ? award : 0) + (medal && award >= .5 ? 360 : 180) * flip, -slap * 13)
    const origin = { ...base, z: -i * .32 }
    const end = { ...returnCard, ry: 0, z: -i * .38 }
    const card = between(between(origin, target, deal), end, collect)
    card.x = mix(origin.x, target.x, deal) * (1 - sweep) + home.x * sweep
    card.y = mix(mix(origin.y, target.y, deal), home.y, sweep)
    card.ry += returnCard.ry - 180
    return card
  })
  return {
    camera, main, plank, cube, blocks, hand, team, shown, teamWidth, pick, open, balance, drop, slide, award,
    count: Math.max(10, count), ground: ground(p), phone, origin: a
  }
}
