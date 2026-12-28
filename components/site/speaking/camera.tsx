'use client'

import { useEffect } from 'react'

export function Camera() {
  useEffect(() => {
    const hall = document.querySelector<HTMLElement>('.sp-hall')!
    const stops = [...document.querySelectorAll<HTMLElement>('.sp-script > *')]
    const mobile = matchMedia('(max-width: 899px)')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let visible = false

    function draw() {
      frame = 0
      const edge = mobile.matches ? hall.offsetHeight + 24 : 0
      const line = edge + (innerHeight - edge) * 0.4
      // The pinned mobile hall takes up the top of the viewport.
      // Approach the stage as the heading crosses the reading line.
      const tops = stops.map(stop => stop.getBoundingClientRect().top)
      const index = Math.max(0, tops.findLastIndex(top => top <= line))
      const stop = stops[index]
      const scene = stop.dataset.scene || 'hall'
      const distance = scene === 'hall' ? 'hall' :
        !reduced.matches && tops[index] > edge + (line - edge) * 0.64 ? 'stage' : 'set'
      if (hall.dataset.focus !== scene) hall.dataset.focus = scene
      if (hall.dataset.distance !== distance) hall.dataset.distance = distance
    }

    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(draw)
    }
    let onScreen = false
    function updateVisibility() {
      visible = onScreen && !document.hidden
      hall.toggleAttribute('data-live', visible)
      if (visible) schedule()
      else {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      updateVisibility()
    })
    const sizes = new ResizeObserver(schedule)
    stops.forEach(stop => sizes.observe(stop))
    observer.observe(hall)
    window.addEventListener('scroll', schedule)
    window.addEventListener('resize', schedule)
    reduced.addEventListener('change', schedule)
    document.addEventListener('visibilitychange', updateVisibility)
    return () => {
      observer.disconnect()
      sizes.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reduced.removeEventListener('change', schedule)
      document.removeEventListener('visibilitychange', updateVisibility)
    }
  }, [])
  return null
}
