import { clamp, matches, tilt, type Filter } from './geometry'

export function mountMap(root: HTMLElement) {
  const controller = new AbortController()
  const {signal} = controller
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const phone = matchMedia('(max-width:899px)')
  const bar = root.querySelector<HTMLElement>('.ct-find')!
  const field = bar.querySelector('input')!
  const clear = bar.querySelector<HTMLButtonElement>('.ct-clear')!
  const toggle = bar.querySelector<HTMLButtonElement>('[aria-controls]')!
  const buttons = Array.from(bar.querySelectorAll<HTMLButtonElement>('[data-field]'))
  const frame = root.querySelector<HTMLElement>('.ct-frame')!
  const sheet = root.querySelector<HTMLElement>('.ct-sheet')!
  const panels = Array.from(sheet.querySelectorAll<HTMLElement>('.ct-street'))
  const lots = Array.from(sheet.querySelectorAll<HTMLAnchorElement>('.ct-house')).map(link=>{
    const row = document.getElementById('row-'+link.id)!
    const {company='', tags='', search=''} = row.dataset
    return {link, row, company, tags, search, front:link.querySelector<HTMLElement>('.ct-front')!, y:0}
  })
  const tip = document.createElement('div')
  tip.className='ct-tip'
  tip.hidden=true
  tip.setAttribute('aria-hidden','true')
  root.append(tip)
  bar.hidden=false
  const filter:Filter = {for:'',kind:'',q:''}
  function apply(write:boolean) {
    tip.hidden=true
    let count=0
    for (const lot of lots) {
      const show=matches(lot,filter)
      lot.link.inert=lot.row.hidden=!show
      if(show) count++
    }
    for (const b of buttons) b.setAttribute('aria-pressed', String(filter[b.dataset.field as keyof Filter]===b.value))
    bar.querySelector('output')!.textContent=`${count} of ${lots.length} projects`
    bar.querySelector('p')!.hidden=count!==0
    clear.hidden=!Object.values(filter).some(Boolean)
    if(write){
      const url=new URL(location.href)
      if(lots.some(l=>l.link.inert && url.hash==='#'+l.link.id)){
        url.hash=''
        root.querySelectorAll('[data-mark]').forEach(el=>el.removeAttribute('data-mark'))
      }
      for(const [key,value] of Object.entries(filter)){
        if(value) url.searchParams.set(key,value)
        else url.searchParams.delete(key)
      }
      history.replaceState(history.state,'',url)
    }
  }
  function read(){
    const query=new URLSearchParams(location.search)
    for(const key of ['for','kind'] as const)
      filter[key]=buttons.find(b=>b.dataset.field===key && b.value===query.get(key))?.value || ''
    field.value=filter.q=query.get('q')||''
    apply(false)
  }
  read()
  field.addEventListener('input',()=>{ filter.q=field.value; apply(true) },{signal})
  clear.addEventListener('click',()=>{
    filter.q=field.value=filter.kind=filter.for=''
    apply(true)
    field.focus()
  },{signal})
  toggle.addEventListener('click',()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true')),{signal})
  for(const b of buttons) b.addEventListener('click',()=>{
    filter[b.dataset.field as keyof Filter]=b.value
    apply(true)
  },{signal})
  bar.addEventListener('keydown',e=>{
    if(e.key==='Escape'){ toggle.setAttribute('aria-expanded','false'); if(phone.matches) toggle.focus() }
  },{signal})

  let top=0, height=0, raf=0, angle=49
  let playing:Animation[]=[]
  // Server HTML is upright without script. Only animate a sheet that was
  // marked before paint. An expired fallback must never rewind the scene.
  const marker=frame.previousElementSibling
  let arrived=false
  function settle(){
    arrived=true
    marker?.removeAttribute('data-fold')
    playing.forEach(a=>a.cancel())
    playing=[]
    frame.classList.add('ct-ready')
  }
  function openMap(){
    arrived=true
    if(!marker?.hasAttribute('data-fold')) return settle()
    const timing={duration:560, delay:530, fill:'backwards', easing:'cubic-bezier(.2,.72,.22,1)'} as const
    if(!phone.matches) playing.push(sheet.animate([
      {transform:'perspective(16000px) rotateX(0deg) scale(.65)'},
      {transform:`perspective(16000px) rotateX(${angle}deg) scale(1)`},
    ],timing))
    panels.forEach((panel,i)=>{
      const order=phone.matches?i:panels.length-i-1
      playing.push(panel.animate([
        {transform:'scaleY(.02)',transformOrigin:'top'},
        {transform:'scaleY(1)',transformOrigin:'top'},
      ],{...timing,delay:order*120,duration:280}))
      for(const front of panel.querySelectorAll<HTMLElement>('.ct-house:not([inert]) .ct-front')){
        // The final frame resolves the very same variable as the resting plane.
        playing.push(front.animate([
          {transform:'scaleY(1)'},
          {transform:'scaleY(calc(1 / cos(var(--angle))))'},
        ], {...timing,delay:940+order*145,duration:460}))
      }
    })
    marker.removeAttribute('data-fold')
    Promise.all(playing.map(a=>a.finished)).then(settle,()=>{})
  }
  function draw(){
    raf=0
    const y=scrollY+innerHeight/2
    if(!calm.matches && !dive){
      if(phone.matches){
        for(const lot of lots) if(Math.abs(lot.y-y)<innerHeight) lot.link.style.setProperty('--angle',9+clamp((lot.y-y)/innerHeight)*7+'deg')
      } else {
        angle=tilt((y-top-height/2)*2/height)
        frame.style.setProperty('--angle',angle+'deg')
      }
      if(!arrived && top<scrollY+innerHeight && top+height>scrollY) openMap()
    }
  }
  function measure(){
    top=frame.getBoundingClientRect().top+scrollY
    height=frame.offsetHeight
    frame.style.removeProperty('--angle')
    for(const lot of lots) lot.link.style.removeProperty('--angle')
    for(const lot of lots){
      if(phone.matches) lot.y=lot.link.getBoundingClientRect().top+scrollY+lot.link.offsetHeight/2
    }
    cancelAnimationFrame(raf)
    draw()
  }
  function mark(){
    const slug=location.hash.slice(1)
    for(const {link,row} of lots){
      const current=slug===link.id
      row.toggleAttribute('data-mark',current)
      link.toggleAttribute('data-mark',current)
      if(current){
        settle()
        if(link.inert) {
          filter.q=field.value=filter.kind=filter.for=''
          apply(true)
        }
        const target=phone.matches?row:link
        target.scrollIntoView({block:'center'})
      }
    }
  }

  let dive:Animation|undefined
  let stage:HTMLElement|undefined
  let fall:Animation|undefined
  function reset(){
    dive?.cancel()
    fall?.cancel()
    stage?.remove()
    fall=undefined
    stage=undefined
    dive=undefined
    tip.hidden=true
  }
  for(const {link,front} of lots){
    function label(){
      if(phone.matches || link.inert) return
      const box=front.getBoundingClientRect()
      if(dive) return
      tip.replaceChildren(...Array.from(link.querySelector('.ct-note')!.childNodes,n=>n.cloneNode(true)))
      tip.hidden=false
      tip.style.left=(box.right+290<innerWidth?box.right+16:box.left-280)+'px'
      tip.style.top=Math.max(bar.offsetHeight+8, Math.min(innerHeight-tip.offsetHeight-12,box.top))+'px'
    }
    link.addEventListener('pointerenter',label,{signal})
    // Scrolling hides the label. The next move over the same building brings it back.
    link.addEventListener('pointermove',()=>{if(tip.hidden) label()},{signal})
    link.addEventListener('focus',()=>{settle();label()},{signal})
    link.addEventListener('pointerleave',()=>tip.hidden=true,{signal})
    link.addEventListener('blur',()=>tip.hidden=true,{signal})
    link.addEventListener('click',e=>{
      if(!frame.animate || link.target || calm.matches || e.button || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.defaultPrevented) return
      e.preventDefault()
      reset()
      // Keep the camera fixed to the viewport. Only the selected facade grows
      // beyond the viewport, so the zoom cannot change document scroll extents.
      const box=front.getBoundingClientRect()
      const door=front.querySelector('.ct-door')!.getBoundingClientRect()
      const x=door.left+door.width/2, y=door.top+door.height/2
      const distance=Math.max(innerWidth/door.width,innerHeight/door.height)*1.3
      stage=document.createElement('div')
      stage.className='ct-camera'
      stage.setAttribute('aria-hidden','true')
      stage.dataset.company=link.dataset.company
      const copy=front.cloneNode(true) as HTMLElement
      Object.assign(copy.style,{
        left:x-(x-box.left)*front.offsetWidth/box.width+'px',
        top:y-(y-box.top)*front.offsetHeight/box.height+'px',width:front.offsetWidth+'px',
        transformOrigin:`${100*(x-box.left)/box.width}% ${100*(y-box.top)/box.height}%`,
      })
      stage.append(copy)
      root.append(stage)
      const timing={duration:450,easing:'cubic-bezier(.65,0,.8,.4)',fill:'forwards'} as const
      fall=frame.animate([
        {transform:'perspective(1200px) translateY(0) rotateX(0deg)'},
        {transform:'perspective(1200px) translateY(55vh) rotateX(42deg)'},
      ],{...timing,easing:'ease-in'})
      dive=copy.animate([
        {transform:`translate(0,0) scale(${box.width/front.offsetWidth})`},
        {transform:`translate(${innerWidth/2-x}px,${innerHeight/2-y}px) scale(${distance})`},
      ],timing)
      dive.onfinish=()=>location.assign(link.href)
    },{signal})
  }
  if(calm.matches || location.hash || scrollY>0 || !sheet.animate) settle()
  measure()
  mark()
  const resize=new ResizeObserver(measure)
  resize.observe(frame)
  resize.observe(bar)
  window.addEventListener('scroll',()=>{
    tip.hidden=true
    if(playing.length) settle()
    if(!raf && !calm.matches) raf=requestAnimationFrame(draw)
  },{passive:true,signal})
  window.addEventListener('resize',()=>{settle();measure();tip.hidden=true},{signal})
  window.addEventListener('pointerdown',()=>{settle();reset()},{signal,capture:true})
  window.addEventListener('keydown',e=>{settle();if(e.key==='Escape') reset()},{signal})
  window.addEventListener('hashchange',mark,{signal})
  window.addEventListener('popstate',read,{signal})
  window.addEventListener('pagehide',reset,{signal})
  window.addEventListener('pageshow',e=>{if(e.persisted){reset();read();measure()}},{signal})
  calm.addEventListener('change',()=>{reset();settle();measure()},{signal})
  return ()=>{controller.abort();resize.disconnect();cancelAnimationFrame(raf);reset();settle();tip.remove();bar.hidden=true}
}
