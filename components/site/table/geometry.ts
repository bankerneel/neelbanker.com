const month = (iso: string) => {
  const [year, m] = iso.split('-').map(Number)
  return year * 12 + m - 1
}

export function ruler(now: string, first: string) {
  const start = Number(first.slice(0, 4))
  const span = month(now) - start * 12
  const position = (date: string) => (month(date) - start * 12) / span
  const years = Array.from({ length: Math.ceil(span / 12) }, (_, i) => start + i)
  function job({ start, end, fold }: {start: string; end: string | null; fold?: string}) {
    const left = position(start)
    const right = end ? position(end) : 1
    return { left, width: right - left, crease: fold ? (position(fold) - left) / (right - left) : 0 }
  }
  return { years, position, job }
}

// Coordinates in fractions of the hand width. Slot boundaries bisect adjacent centres.
export function slot(i: number, count: number) {
  const step = .75 / (count - 1)
  const d = i - (count - 1) / 2
  const center = .5 + step * d
  const left = i === 0 ? 0 : center - step / 2
  const right = i === count - 1 ? 1 : center + step / 2
  return { left, right, center, angle: d * 3.6, drop: d * d * .009 }
}

export const percent = (n: number) => n * 100 + '%'

export function dealFrames(x: number, y: number) {
  const origin = `translate(${x}px,${y}px)`
  return [
    { transform: origin + ' rotate(-8deg) rotateY(-180deg) scale(.32)' },
    { transform: `translate(${x*.45}px,${y*.6}px) rotate(6deg) rotateY(-156deg) scale(.75)`, offset: .32 },
    { transform: 'translate(0,-14px) rotate(0deg) rotateY(0deg) scale(1.03)', offset: .8 },
    { transform: 'translate(0,2px) scale(1,.98)', offset: .92 },
    { transform: 'translate(0,0) scale(1)' },
  ]
}

export function playFrames(x: number, y: number, mobile: boolean) {
  const scale = mobile ? .78 : .55
  return [
    { transform: 'translate(0,0) rotateY(0deg) scale(1)' },
    { transform: `translate(${x*.58}px,${y*.7-24}px) rotateY(205deg) scale(.92)`, offset: .55 },
    { transform: `translate(${x}px,${y}px) rotateY(360deg) scale(${scale})`, offset: .92 },
    { transform: `translate(${x}px,${y+3}px) rotateY(360deg) scale(${scale})` },
  ]
}
