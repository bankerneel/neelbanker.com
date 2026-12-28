// pagereveal can precede hydration. Install the listeners while parsing server HTML.
const travel=`(()=>{
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  let named
  function clear(){
    if(named) named.style.removeProperty('view-transition-name')
    named=null
  }
  function name(path,transition){
    clear()
    if(calm.matches||!path) return
    const reader=document.querySelector('.ln-reader')
    const slug=path.split('/')[2]
    if(reader && path==='/writing') named=reader.querySelector('.ln-title .ln-lens')
    else if(!reader && slug && path.startsWith('/writing/')){
      const entry=Array.from(document.querySelectorAll('.ln-entry')).find(el=>el.dataset.slug===slug)
      named=entry?.querySelector('.ln-lens')
    }
    if(named){
      named.style.viewTransitionName='ln-travel'
      transition?.finished.finally(clear)
    }
  }
  addEventListener('click',e=>{
    const link=e.target.closest?.('.ln-entry a,.ln-title a')
    if(link && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey){
      name(link.pathname)
      setTimeout(clear,4000)
    }
  })
  addEventListener('pageswap',e=>{
    if(e.viewTransition && e.activation?.entry.url) name(new URL(e.activation.entry.url).pathname,e.viewTransition)
  })
  addEventListener('pagereveal',e=>{
    const from=window.navigation?.activation?.from?.url
    if(e.viewTransition && from) name(new URL(from).pathname,e.viewTransition)
    else clear()
  })
})()`
export function Travel(){
  return <script dangerouslySetInnerHTML={{__html:travel}}/>
}
