'use client'

import { useEffect } from 'react'
import { closest, lost } from '@/lib/lost'

export function Engine(){
  useEffect(()=>{
    const html=document.documentElement
    if(!html.dataset.theme){
      html.dataset.theme='light'
      try{
        if(localStorage.getItem('nb-theme')==='dark') html.dataset.theme='dark'
      }catch{ /* Storage can be blocked. */ }
    }
    html.classList.add('js')
    const root=document.querySelector<HTMLElement>('.lost')!
    const stage=root.querySelector<HTMLElement>('.lost-stage')!
    const button=stage.querySelector('button')!
    const links=Array.from(root.querySelectorAll<HTMLAnchorElement>('a[href]'))
    const href=closest(location.pathname,links.map(a=>a.pathname))
    const match=links.find(a=>a.pathname===href)
    if(match){
      const guess=root.querySelector<HTMLAnchorElement>('.lost-guess')!
      guess.href=match.pathname
      guess.textContent=lost.suggestion+' '+match.textContent+'?'
      guess.hidden=false
    }

    const calm=matchMedia('(prefers-reduced-motion: reduce)')
    const controller=new AbortController()
    const {signal}=controller
    let step=0, timer=0, visible=true
    function set(next:number){
      clearTimeout(timer)
      step=calm.matches?4:Math.max(0,Math.min(4,next))
      const fromButton=document.activeElement===button
      const fromMap=stage.querySelector('nav :focus')
      stage.dataset.step=String(step)
      if(step===4 && fromButton) links[0].focus({preventScroll:true})
      if(step<4 && fromMap) button.focus({preventScroll:true})
    }
    function pull(){
      if(!visible || document.hidden) return
      set(step+1)
      if(step<4) timer=window.setTimeout(pull,310)
    }
    set(0)
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting})
    observer.observe(stage)
    button.addEventListener('click',pull,{signal})
    calm.addEventListener('change',()=>set(4),{signal})
    window.addEventListener('keydown',e=>{
      if(!visible || e.metaKey || e.ctrlKey || e.altKey || calm.matches) return
      if(e.key==='Escape') set(4)
      if(e.key==='-' || e.key==='_') set(step+1)
      if(e.key==='+' || e.key==='=') set(step-1)
    },{signal})
    window.addEventListener('wheel',e=>{
      if(!e.ctrlKey && e.deltaY>0 && !step) pull()
    },{signal,passive:true})
    window.addEventListener('scroll',()=>{
      if(visible && scrollY>8 && !step) pull()
    },{signal,passive:true})
    return ()=>{
      observer.disconnect()
      controller.abort()
      clearTimeout(timer)
    }
  },[])
  return null
}
