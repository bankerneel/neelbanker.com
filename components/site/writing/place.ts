export type Mode = 'sentence'|'short'|'full'
export type Place = {index:number; offset:number}
export type Memory = {full?:Place;short?:Place}

// Zero is the reading line. A negative index means the reader is still in the introduction.
export function locate(tops:number[],line:number):Place {
  const index=tops.findLastIndex(top=>top<=line+1)
  return {index,offset:index<0?0:line-tops[index]}
}

export function changePlace(from:Mode,to:Mode,here:Place,shorts:number[],memory:Memory){
  const next={...memory}
  const project=(index:number)=>shorts.findLast(i=>i<=index) ?? shorts[0] ?? -1
  if(from!=='sentence'){
    if(from==='short' && next.full && project(next.full.index)!==here.index) delete next.full
    if(from==='full') delete next.short
    next[from]=here
  }
  const source=next.full ?? next.short
  let target:Place|undefined
  if(to!=='sentence' && source && source.index>=0){
    target=next[to] ?? {index:to==='short'?project(source.index):source.index,offset:0}
  }
  return {target,memory:next}
}
