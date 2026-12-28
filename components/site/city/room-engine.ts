import { roomDepth } from './geometry'

export function mountRooms(root:HTMLElement) {
  const controller=new AbortController()
  const {signal}=controller
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  const block=root.querySelector<HTMLElement>('.rm-block')!
  const here=block.querySelector<HTMLElement>('[aria-current]')!
  if(block.scrollWidth>block.clientWidth){
    block.scrollLeft=here.getBoundingClientRect().left-block.getBoundingClientRect().left+(here.offsetWidth-block.clientWidth)/2
  }
  const car=root.querySelector<HTMLElement>('.rm-car')!
  const dial=car.querySelector('b')!
  const label=car.querySelector('span')!
  const rooms=Array.from(root.querySelectorAll<HTMLElement>('.rm-room'),room=>({
    room,top:0,height:0,width:0,number:room.dataset.floor!,name:room.querySelector('h2')!.textContent,
  }))
  let raf=0
  function draw(){
    raf=0
    const center=scrollY+innerHeight/2
    let current=rooms[0]
    for(const r of rooms){
      if(r.top<=center) current=r
      if(calm.matches || r.top>center+innerHeight || r.top+r.height<center-innerHeight) continue
      const {ceiling,floor,progress}=roomDepth(r.top,r.height,center,r.width)
      const style=r.room.style
      style.setProperty('--ceiling',ceiling+'px')
      style.setProperty('--floor',floor+'px')
      style.setProperty('--pull',12+progress*6+'px')
    }
    if(label.textContent!==current.name){
      dial.textContent=current.number
      dial.toggleAttribute('data-ground',current.number==='Ground')
      label.textContent=current.name
    }
  }
  function measure(){
    for(const r of rooms){
      const rect=r.room.getBoundingClientRect()
      r.top=rect.top+scrollY
      r.height=rect.height
      r.width=rect.width
      if(calm.matches) r.room.removeAttribute('style')
    }
    cancelAnimationFrame(raf)
    draw()
  }
  const observer=new ResizeObserver(measure)
  rooms.forEach(({room})=>observer.observe(room))
  observer.observe(root)
  window.addEventListener('scroll',()=>{if(!raf) raf=requestAnimationFrame(draw)},{signal,passive:true})
  window.addEventListener('resize',measure,{signal})
  calm.addEventListener('change',measure,{signal})
  measure()
  const entrance:Animation[]=[]
  if(!calm.matches && !location.hash && !scrollY && typeof root.animate==='function'){
    root.querySelectorAll('.rm-sign, .rm-directory').forEach((el,i)=>{
      entrance.push(el.animate([{transform:'translateY(80%) rotateX(82deg)'},{transform:'none'}],
        {duration:580,delay:i*130,easing:'cubic-bezier(.15,.9,.28,1.12)',fill:'backwards'}))
    })
  }
  function finish(){entrance.forEach(a=>a.cancel())}
  calm.addEventListener('change',finish,{signal})
  window.addEventListener('pointerdown',finish,{signal})
  window.addEventListener('keydown',finish,{signal})
  return ()=>{controller.abort();observer.disconnect();cancelAnimationFrame(raf);finish()}
}
