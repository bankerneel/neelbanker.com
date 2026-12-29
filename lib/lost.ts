export const lost = {
  title: 'Page not found',
  intro: 'I can’t find that page. The link may be old or I may have moved it.',
  zoom: 'Zoom out',
  hint: 'Scroll or press − to zoom out, + to zoom in. Escape opens the map.',
  marker: 'You are not here',
  map: 'Site map',
  suggestion: 'Did you mean',
  index: 'All writing and projects',
}

export const places = [
  ['/', 'Home'], ['/about', 'About'], ['/projects', 'Projects'],
  ['/writing', 'Writing'], ['/speaking', 'Speaking'], ['/resume', 'Resume'],
  ['/resources', 'Resources'], ['/newsletter', 'Newsletter'], ['/work-with-me', 'Work with me'],
] as const

// One row of edit distances. Only compare short path segments with known destinations.
function distance(a:string,b:string){
  const row=Array.from({length:b.length+1},(_,i)=>i)
  for(let i=1;i<=a.length;i++){
    let diagonal=row[0]
    row[0]=i
    for(let j=1;j<=b.length;j++){
      const old=row[j]
      row[j]=Math.min(old+1,row[j-1]+1,diagonal+Number(a[i-1]!==b[j-1]))
      diagonal=old
    }
  }
  return row[b.length]
}

export function closest(path:string, routes:string[]){
  const [section,slug]=path.toLowerCase().split('/').filter(Boolean)
  if(!section || section.length>128) return
  const base=section==='blog'?'writing':section==='project'?'projects':section
  function match(word:string, prefix:string){
    if(word.length>128) return
    let best=Math.min(6,Math.ceil(word.length/4))+1
    let result
    for(const href of routes){
      if(!href.startsWith(prefix)) continue
      const name=href.slice(prefix.length)
      if(!name || name.includes('/') || Math.abs(name.length-word.length)>=best) continue
      const score=distance(word,name)
      if(score<best){best=score;result=href}
    }
    return result
  }
  const parent=match(base,'/')
  if(slug && parent) return match(slug,parent+'/') ?? parent
  return parent ?? match(base,'/writing/') ?? match(base,'/projects/')
}
