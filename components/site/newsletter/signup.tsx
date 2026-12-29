'use client'

import { useRef, useState } from 'react'
import { closeLetter } from './motion'
import { brief as b } from '@/lib/newsletter'

export function Signup() {
  const [state, setState] = useState<'idle'|'pending'|'error'|'invalid'|'success'>('idle')
  const result = useRef<HTMLDivElement>(null)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'pending') return
    const data = new FormData(event.currentTarget)
    if (data.get('website')) return setState('error')
    const paper = event.currentTarget.closest<HTMLElement>('.nl-paper')!
    setState('pending')
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.get('email') }),
      })
      if (!response.ok || (await response.json())?.ok !== true) {
        setState(response.status === 400 ? 'invalid' : 'error')
        return
      }
      // Motion is optional even if the browser cannot finish the animation.
      await closeLetter(paper).catch(() => {})
      paper.setAttribute('data-closed', '')
      setState('success')
      requestAnimationFrame(() => {
        result.current?.focus({ preventScroll: true })
        const intro = document.querySelector<HTMLElement>('.nl-intro')!
        if (getComputedStyle(intro).position === 'sticky') window.scrollTo(0, 0)
        else result.current?.scrollIntoView({ block: 'center' })
      })
    } catch {
      setState('error')
    }
  }

  return <>
    {state !== 'success' && <form action="/api/subscribe" method="post" onSubmit={submit}>
      <input hidden name="website" tabIndex={-1} autoComplete="off"/>
      <label htmlFor="nl-email">{b.email}</label>
      <div>
        <input id="nl-email" required type="email" name="email" autoComplete="email" readOnly={state === 'pending'} aria-invalid={state === 'invalid'} onChange={() => {
          if (state === 'invalid' || state === 'error') setState('idle')
        }}/>
        <button className="btn" disabled={state === 'pending'}>{state === 'pending' ? b.pending : b.submit + ' →'}</button>
      </div>
      {(state === 'error' || state === 'invalid') && <p role="alert">{b[state]}</p>}
    </form>}
    <div role="status" aria-live="polite" ref={result} tabIndex={-1}>
      {state === 'success' && <><h3>{b.success}<i/></h3>{b.confirmation}
        <button type="button" className="btn btn-o" onClick={event => {
          const paper = event.currentTarget.closest('.nl-paper')!
          paper.removeAttribute('data-closed')
          paper.querySelector<HTMLElement>('.nl-cover')?.focus()
        }}>{b.open} ↑</button>
      </>}
    </div>
  </>
}
