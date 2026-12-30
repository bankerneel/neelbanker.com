'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { contactFormSchema, type ContactFormInput } from '@/lib/contact-schema'
import { options, serviceOption, sheet } from '@/lib/work'
import { Still } from './still'

const initial: ContactFormInput = { name:'', email:'', company:'', service:'', description:'', source:'' }
type Field = keyof ContactFormInput

export function ContactForm({intro,mail}:{intro?:React.ReactNode, mail?:React.ReactNode}) {
  const uid = useId()
  const status = useRef<HTMLDivElement>(null)
  const [form, setForm] = useState(initial)
  const [state, setState] = useState<'idle'|'loading'|'done'>('idle')
  const [errors, setErrors] = useState<Partial<Record<Field,string[]>>>({})
  const [failure, setFailure] = useState('')

  function update(field: Field, value: string) {
    setForm(prev => ({...prev, [field]:value}))
    setErrors(prev => ({...prev, [field]:undefined}))
    setFailure('')
  }

  useEffect(() => {
    function read() {
      const value = serviceOption(new URLSearchParams(location.search).get('service'))
      if (value) update('service',value)
    }
    read()
    const controller = new AbortController()
    document.querySelectorAll<HTMLElement>('[data-service]').forEach(link => {
      link.addEventListener('click', () => update('service',serviceOption(link.dataset.service!)), {signal:controller.signal})
    })
    return () => controller.abort()
  }, [])
  useEffect(() => { if (state === 'done') status.current?.focus() },[state])

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const node = event.currentTarget as HTMLFormElement
    if (new FormData(node).get('website')) return
    const parsed = contactFormSchema.safeParse(form)
    if (!parsed.success) {
      const issues = parsed.error.flatten().fieldErrors
      setErrors(issues)
      node.querySelector<HTMLElement>('[name="'+Object.keys(issues)[0]+'"]')?.focus()
      return
    }
    setState('loading')
    setFailure('')
    try {
      const response = await fetch('/api/contact', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(form),
      })
      const payload = await response.json()
      if (response.ok && payload?.ok === true) {
        setState('done')
        return
      }
      setFailure(typeof payload?.error === 'string' ? payload.error : sheet.error)
    } catch {
      setFailure(sheet.error)
    }
    setState('idle')
  }

  function field(key:Field, autoComplete?:string) {
    const id = uid + key
    const error = errors[key]?.[0]
    const props = {
      id, name:key, required:key !== 'company' && key !== 'source', value:form[key],
      'aria-invalid':!!error, 'aria-describedby':error ? id+'-error' : undefined,
      onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>) => update(key,e.target.value),
    }
    return <div>
      <label htmlFor={id}>{sheet[key]}</label>
      {key === 'service' ? <select {...props}>
        <option value="">{sheet.select}</option>
        {options.map(s => <option key={s.id} value={s.option}>{s.id === 'cto' ? 'Fractional CTO / advisor' : s.title}</option>)}
      </select> : key === 'description' ? <textarea rows={5} {...props}/> :
        <input type={key === 'email' ? 'email' : 'text'} autoComplete={autoComplete} {...props}/>}
      {error && <div className="wk-error" id={id+'-error'}>{error}</div>}
    </div>
  }

  return <>
    <div className="wk-brief">{intro}<Still service={form.service}/></div>
    <div>
      <div className="wk-board">
        {state === 'done' ? <div ref={status} tabIndex={-1} role="status" className="wk-sheet">
            <h3>{sheet.received}</h3><p>{sheet.thanks}</p>
          </div> : <form action="/api/contact" method="post" onSubmit={submit} noValidate className="wk-sheet">
            <input type="text" name="website" hidden tabIndex={-1} autoComplete="off"/>
            <div className="wk-pair">{field('name','name')}{field('email','email')}</div>
            {field('company','organization')}
            {field('service')}
            {field('description')}
            {field('source')}
            <button type="submit" className="btn" disabled={state==='loading'}>
              {state==='loading' ? sheet.sending : sheet.send}
            </button>
            {failure && <div role="alert" className="wk-error">{failure}</div>}
          </form>}
      </div>
      {mail}
    </div>
  </>
}
