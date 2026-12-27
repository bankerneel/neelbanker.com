'use client'

import { useTheme } from '@/lib/use-theme'

/** Turns the page over like a card where the browser can (View Transitions), otherwise just switches. */
export function flipTheme() {
  const root = document.documentElement
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
  const apply = () => {
    root.dataset.theme = next
    try {
      localStorage.setItem('nb-theme', next)
    } catch {
      // storage blocked (private mode): the switch still applies to this page view
    }
  }
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply()
  root.dataset.flip = next
  document.startViewTransition(apply).finished.finally(() => delete root.dataset.flip)
}

/** The word in the header. Its look lives in public/site/site.css (#theme), shared with the static homepage. */
export function ThemeButton() {
  const dark = useTheme() === 'dark'
  return (
    <button type="button" id="theme" onClick={flipTheme} aria-label={dark ? 'Switch to the light theme' : 'Switch to the dark theme'}>
      <i aria-hidden="true" />
      <span>{dark ? 'Light' : 'Dark'}</span>
    </button>
  )
}

/** The invitation at the end of a page. */
export function TurnOver() {
  const dark = useTheme() === 'dark'
  return (
    <button type="button" className="turn-over" onClick={flipTheme}>
      <span>{dark ? 'You’re on the night side.' : 'This page has a night side.'}</span>
      <b>{dark ? 'Turn it back to day' : 'Turn it over'}</b>
    </button>
  )
}
