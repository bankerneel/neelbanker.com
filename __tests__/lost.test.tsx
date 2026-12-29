import { renderToStaticMarkup } from 'react-dom/server'
import { render, fireEvent, act } from '@testing-library/react'
import { it, expect, vi, afterEach } from 'vitest'
import Lost from '@/app/(site)/lost'
import sitemap from '@/app/sitemap'
import { closest } from '@/lib/lost'

const html=renderToStaticMarkup(<Lost/>)
const doc=new DOMParser().parseFromString(html,'text/html')
const routes=Array.from(doc.querySelectorAll('main a[href]'),a=>a.getAttribute('href')!)

it('ships every public destination as a real link',()=>{
  expect(routes.sort()).toEqual(sitemap().map(r=>new URL(r.url).pathname).sort())
  expect(doc.querySelector('h1')?.textContent).toBe('Page not found')
  expect(doc.querySelectorAll('main nav a svg')).toHaveLength(9)
  expect(doc.querySelector('footer a[href="#top"]')).toBeTruthy()
  expect(doc.querySelector('canvas')).toBeNull()
})

it.each([
  ['/blog','/writing'],['/project/x','/projects'],['/abotu','/about'],
  ['/project/clean-code-shi','/projects/clean-code-shit'],
  ['/blog/cross-chain-credential-verificatio','/writing/cross-chain-credential-verification'],
  ['/writing/wrong','/writing'],['/definitely-not-a-page',undefined],['/'+ 'a'.repeat(5000),undefined],
])('suggests a known path locally for %s',(path,expected)=>{
  expect(closest(path!,routes)).toBe(expected)
})

afterEach(()=>{
  vi.useRealTimers()
  vi.unstubAllGlobals()
  history.replaceState(null,'','/')
})

it('runs four stops, then lets keys reverse, advance and skip',()=>{
  vi.useFakeTimers()
  vi.stubGlobal('matchMedia',()=>Object.assign(new EventTarget(),{matches:false}))
  vi.stubGlobal('IntersectionObserver',class {observe(){} disconnect(){}})
  history.replaceState(null,'','/blog')
  const {container}=render(<Lost/>)
  const stage=container.querySelector('.lost-stage')!
  expect(container.querySelector('.lost-guess')).toHaveAttribute('href','/writing')
  const button=stage.querySelector('button')!
  button.focus()
  fireEvent.click(button)
  for(let i=1;i<=4;i++){
    expect(stage).toHaveAttribute('data-step',String(i))
    act(()=>vi.advanceTimersByTime(310))
  }
  expect(stage.querySelector('a')).toHaveFocus()
  for(const [key,step] of [['+','3'],['+','2'],['-','3'],['Escape','4']]){
    fireEvent.keyDown(window,{key})
    expect(stage).toHaveAttribute('data-step',step)
  }
})
