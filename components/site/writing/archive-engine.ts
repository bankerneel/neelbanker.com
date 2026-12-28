type Words=Record<string,{id:string;heading:string;text:string}[]>
let loading:Promise<Words>|undefined

export function mountArchive(root:HTMLElement){
  const controller=new AbortController()
  const {signal}=controller
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  loupe(root,calm,signal)
  const bar=root.querySelector<HTMLElement>('.ln-find')!
  const field=bar.querySelector('input')!
  const buttons=Array.from(bar.querySelectorAll<HTMLButtonElement>('[aria-pressed]'))
  const entries=Array.from(root.querySelectorAll<HTMLElement>('.ln-entry')).map(el=>{
    const picture=el.querySelector<SVGGElement>('.ln-picture')!
    const [x,y,size]=picture.dataset.depth!.split(',').map(Number)
    const {slug='',pillar}=el.dataset
    const summary=[pillar,el.querySelector('h3')!.textContent,el.querySelector('.ln-deck')!.textContent].join(' ').toLowerCase()
    // Let the detail ease back, then hand transforms straight back to scroll.
    let timer=0
    function release(){
      el.classList.add('ln-return')
      clearTimeout(timer)
      timer=window.setTimeout(()=>el.classList.remove('ln-return'),520)
    }
    el.addEventListener('pointerleave',release,{signal})
    el.addEventListener('focusout',release,{signal})
    return {el,picture,x,y,size,slug,pillar,summary,hit:el.querySelector<HTMLAnchorElement>('.ln-hit')!}
  })
  let topic=''
  let words:Words|undefined
  bar.hidden=false
  function apply(write=false){
    const q=field.value.trim().toLowerCase()
    if(write){
      const bottom=root.querySelector('.ln-intro')!.getBoundingClientRect().bottom
      if(bottom<0) window.scrollBy(0,bottom)
    }
    const old=entries.map(({el})=>!calm.matches && !el.hidden?el.getBoundingClientRect():null)
    let count=0
    entries.forEach(({el,summary,pillar,slug,hit})=>{
      const inside=!summary.includes(q)
      const part=inside && words?.[slug]?.find(s=>(s.heading+' '+s.text).toLowerCase().includes(q))
      hit.hidden=!part
      if(part){
        const i=Math.max(0,part.text.toLowerCase().indexOf(q))
        const quote=part.text.slice(Math.max(0,i-26),i+q.length+36)
        hit.textContent='In “'+part.heading+'” · “'+(i>26?'…':'')+quote+(i+q.length+36<part.text.length?'…':'')+'”'
        hit.href='/writing/'+slug+'#'+part.id
      }
      el.hidden=!!(topic && pillar!==topic) || (inside && !part)
      if(!el.hidden) count++
    })
    root.toggleAttribute('data-filtered',count<entries.length)
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(topic===b.value)))
    bar.querySelector('output')!.textContent=count+' of '+entries.length+' articles'
    bar.querySelector('p')!.hidden=count>0
    bar.querySelector<HTMLElement>('.ln-clear')!.hidden=!topic && !q
    entries.forEach(({el},i)=>{
      const before=old[i]
      if(!before||el.hidden) return
      const after=el.getBoundingClientRect()
      const dx=before.left-after.left,dy=before.top-after.top
      if(dx||dy) el.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:280,easing:'ease-out'})
    })
    if(write){
      const url=new URL(location.href)
      for(const [key,value] of [['pillar',topic],['q',field.value.trim()]])
        if(value) url.searchParams.set(key,value)
        else url.searchParams.delete(key)
      history.replaceState(history.state,'',url)
    }
    schedule()
  }
  async function load(){
    if(words) return
    try{
      loading ??= fetch('/writing/words.json').then(r=>r.json())
      words=await loading
      if(!signal.aborted && field.value) apply()
    }catch{ loading=undefined }
  }
  function read(){
    const params=new URLSearchParams(location.search)
    topic=buttons.find(b=>b.value===params.get('pillar'))?.value ?? ''
    field.value=params.get('q') ?? ''
    if(field.value) void load()
    apply()
  }
  field.addEventListener('focus',load,{signal})
  field.addEventListener('input',()=>{apply(true);void load()},{signal})
  buttons.forEach(b=>b.addEventListener('click',()=>{topic=b.value;apply(true)},{signal}))
  bar.querySelector('.ln-clear')!.addEventListener('click',()=>{topic=field.value='';apply(true);field.focus()},{signal})
  window.addEventListener('popstate',read,{signal})

  let frame=0
  const visible=new Set<Element>()
  function draw(){
    frame=0
    if(calm.matches) return
    for(const {picture,x,y,size} of entries){
      if(!visible.has(picture.ownerSVGElement!)) continue
      const rect=picture.ownerSVGElement!.getBoundingClientRect()
      const p=Math.max(0,Math.min(1,1-(rect.top+rect.height/2)/innerHeight))
      picture.style.transform=`scale(${600/(600+(size-600)*p)}) translate(${-x*p}px,${-y*p}px)`
    }
  }
  function schedule(){if(!calm.matches) frame ||= requestAnimationFrame(draw)}
  const observer=new IntersectionObserver(changes=>{
    for(const {target,isIntersecting} of changes){
      if(isIntersecting){visible.add(target);target.closest('.ln-entry')?.classList.add('ln-arrived')}
      else visible.delete(target)
    }
    schedule()
  })
  entries.forEach(({picture})=>observer.observe(picture.ownerSVGElement!))
  calm.addEventListener('change',()=>{
    if(calm.matches) entries.forEach(({picture})=>picture.style.removeProperty('transform'))
    else schedule()
  },{signal})
  window.addEventListener('scroll',schedule,{signal,passive:true})
  window.addEventListener('resize',schedule,{signal})
  read()
  return ()=>{controller.abort();observer.disconnect();cancelAnimationFrame(frame)}
}

function loupe(root:HTMLElement,calm:MediaQueryList,signal:AbortSignal){
  const intro=root.querySelector<HTMLElement>('.ln-intro')!
  const hand=intro.querySelector<SVGGElement>('.ln-hand')!
  const letters=intro.querySelector<SVGTextElement>('#ln-letters text')!
  const touch=matchMedia('(pointer: coarse)')
  let x=300,y=66,tx=x,ty=y,frame=0
  function move(){
    x+=(tx-x)*.17
    y+=(ty-y)*.17
    const done=Math.abs(tx-x)+Math.abs(ty-y)<.08
    if(done){x=tx;y=ty}
    hand.setAttribute('transform',`translate(${x} ${y}) scale(.85)`)
    letters.setAttribute('transform',`translate(${-1.647*(x-7)} ${-1.647*y})`)
    frame=done?0:requestAnimationFrame(move)
  }
  function aim(a=300,b=66){
    if(calm.matches) return
    tx=Math.min(300,Math.max(48,a))
    ty=Math.min(68,Math.max(36,b))
    frame ||= requestAnimationFrame(move)
  }
  intro.addEventListener('pointermove',e=>{
    if(touch.matches||calm.matches) return
    const rect=hand.ownerSVGElement!.getBoundingClientRect()
    aim(345*(e.clientX-rect.left)/rect.width,102*(e.clientY-rect.top)/rect.height)
  },{signal})
  intro.addEventListener('pointerleave',()=>aim(),{signal})
  window.addEventListener('scroll',()=>{
    if(touch.matches && scrollY<450) aim(300-scrollY*.8)
  },{signal,passive:true})
  function stop(){cancelAnimationFrame(frame);frame=0}
  signal.addEventListener('abort',stop)
  calm.addEventListener('change',()=>{stop();x=tx=300;y=ty=66;move()},{signal})
}
