'use client'

import { useState } from 'react'

export function Slip({slug}:{slug:string}) {
  const [state,setState] = useState<'idle'|'loading'|'error'|'done'>('idle')
  const [file,setFile] = useState('')
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (data.get('website')) return
    setState('loading')
    try {
      const response = await fetch('/api/download',{
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({slug,email:data.get('email'),optIn:data.has('optIn')}),
      })
      if (!response.ok) throw Error()
      const {url} = await response.json()
      if (url !== '/resources/'+slug+'.pdf') throw Error()
      setFile(url)
      setState('done')
      window.open(url,'_blank','noopener')
    } catch { setState('error') }
  }

  return <div className="bk-slip">
    <h3>Library slip</h3>
    {state !== 'done' && <form action="/api/download" method="post" onSubmit={submit}>
      <p>Enter your email to open the PDF and get a link in your inbox.</p>
      <input type="hidden" name="slug" value={slug}/>
      <input hidden name="website" tabIndex={-1} autoComplete="off"/>
      <label>Work email<input name="email" type="email" autoComplete="email" required/></label>
      <label><input name="optIn" type="checkbox"/>Also send me The Architect’s Brief, a weekly newsletter on blockchain, AI and engineering leadership.</label>
      <button disabled={state==='loading'}>{state==='loading'?'Sending…':'Download guide →'}</button>
    </form>}
    <div role="status" aria-live="polite">
      {state==='error' && 'I couldn’t send the link. Check your email address and try again.'}
      {state==='done' && <>Download started. <a href={file}>Open the file ↗</a></>}
    </div>
  </div>
}
