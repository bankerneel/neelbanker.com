import { locate, changePlace, type Mode, type Memory } from './place'

export function mountReader(root:HTMLElement){
  const controller=new AbortController()
  const {signal}=controller
  const inputs=Array.from(root.querySelectorAll<HTMLInputElement>('input[name=zoom]'))
  const sections=Array.from(root.querySelectorAll<HTMLElement>('article section'))
  const anchors=Array.from(root.querySelectorAll<HTMLElement>('article [id]'))
  const shorts=sections.flatMap((s,i)=>s.querySelector('.ln-short')?[i]:[])
  const bar=root.querySelector<HTMLElement>('.ln-bar')!
  const progress=root.querySelector<HTMLElement>('.ln-progress')!
  const body=root.querySelector('article')!
  let memory:Memory={}
  let mode:Mode='full'
  let frame=0
  function paint(){
    frame=0
    const rect=body.getBoundingClientRect()
    const fraction=(innerHeight-rect.top)/rect.height
    progress.style.transform='scaleX('+Math.max(0,Math.min(1,fraction))+')'
  }
  function schedule(){frame ||= requestAnimationFrame(paint)}
  function setMode(next:Mode){
    mode=next
    root.dataset.mode=mode
    inputs.find(el=>el.value===mode)!.checked=true
    schedule()
  }
  function write(){
    const url=new URL(location.href)
    url.hash=''
    if(mode==='full') url.searchParams.delete('zoom')
    else url.searchParams.set('zoom',mode)
    history.replaceState(history.state,'',url)
  }
  function read(){
    const url=new URL(location.href)
    const value=url.searchParams.get('zoom')
    const anchor=anchors.find(s=>'#'+encodeURIComponent(s.id)===url.hash)
    setMode(anchor?'full':inputs.find(el=>el.value===value)?.value as Mode || 'full')
    if(anchor){
      if(value){
        url.searchParams.delete('zoom')
        history.replaceState(history.state,'',url)
      }
      anchor.scrollIntoView()
    }
    memory={}
  }
  let transition:ViewTransition|undefined
  let revision=0
  const html=document.documentElement
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  function switchTo(input:HTMLInputElement,section?:HTMLElement|null){
    const next=input.value as Mode
    if(next===mode) return
    const line=Math.max(bar.offsetHeight+8,innerHeight*.3)
    const visible=mode==='short'?shorts.map(i=>sections[i]):sections
    const here=locate(visible.map(s=>s.getBoundingClientRect().top),line)
    here.index=section?sections.indexOf(section):sections.indexOf(visible[here.index])
    const result=changePlace(mode,next,here,shorts,memory)
    const pinned=bar.getBoundingClientRect().top<=1
    const id=++revision
    transition?.skipTransition()
    const update=()=>{
      if(revision!==id) return
      memory=result.memory
      setMode(next)
      write()
      input.focus({preventScroll:true})
      const target=result.target
      if(target) scrollBy(0,sections[target.index].getBoundingClientRect().top+target.offset-line)
      else if(pinned) scrollBy(0,body.getBoundingClientRect().top-bar.offsetHeight)
    }
    if(!document.startViewTransition || calm.matches) return update()
    const rect=input.getBoundingClientRect()
    html.style.setProperty('--ln-origin', (rect.left+rect.width/2)+'px '+(rect.top+rect.height/2)+'px')
    html.dataset.lnZoom=inputs.indexOf(input)>inputs.findIndex(el=>el.value===mode)?'in':'out'
    transition=document.startViewTransition(update)
    transition.finished.finally(()=>{
      if(revision===id){
        delete html.dataset.lnZoom
        html.style.removeProperty('--ln-origin')
        transition=undefined
      }
    })
  }

  root.addEventListener('change',e=>{
    if(e.target instanceof HTMLInputElement) switchTo(e.target)
  },{signal})
  root.querySelectorAll<HTMLLabelElement>('label[role=button]').forEach(label=>{
    label.addEventListener('click',e=>{
      e.preventDefault()
      switchTo(label.control as HTMLInputElement,label.closest('section'))
    },{signal})
    label.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault(); label.click()}
    },{signal})
  })
  root.querySelectorAll<HTMLButtonElement>('.ln-code button').forEach(button=>{
    button.hidden=false
    button.addEventListener('click',async()=>{
      try {
        await navigator.clipboard.writeText(button.closest('.ln-code')!.querySelector('pre')!.textContent)
        button.textContent='Copied'
      } catch { button.textContent='Select code to copy' }
      setTimeout(()=>button.textContent='Copy',1800)
    },{signal})
  })
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||!(e.key==='+'||e.key==='-')) return
    if(e.target instanceof HTMLElement && e.target.matches('input:not([type=radio]),textarea,select,[contenteditable]')) return
    const input=inputs[inputs.findIndex(el=>el.checked)+(e.key==='+'?1:-1)]
    if(input){e.preventDefault();switchTo(input)}
  },{signal})
  window.addEventListener('scroll',schedule,{signal,passive:true})
  window.addEventListener('resize',schedule,{signal})
  window.addEventListener('hashchange',read,{signal})
  window.addEventListener('popstate',read,{signal})
  read()
  return ()=>{transition?.skipTransition();controller.abort();cancelAnimationFrame(frame);delete root.dataset.mode}
}
