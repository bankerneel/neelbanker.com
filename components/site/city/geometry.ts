export const clamp = (n:number, limit=1) => Math.max(-limit, Math.min(limit,n))
export const streetHeight = 620
export const tilt = (progress:number) => 49 + 1 * clamp(progress)
export const facadeHeight = (floors:number) => 74 + floors*19
export function roomDepth(top:number, height:number, center:number, width:number) {
  // Project the two horizontal slab edges onto a wall behind the opening.
  const inset = Math.min(width*.06, 90)
  const edge = (y:number) => Math.min(112, Math.max(0, y * 2 * inset / width))
  return { inset, ceiling: edge(center-top), floor: edge(top+height-center),
    progress: clamp((center-top-height/2)/height) }
}

export type Filter = { for:string; kind:string; q:string }
export function matches(record: {company:string; tags:string; search:string}, filter:Filter) {
  return (!filter.for || record.company===filter.for) &&
    (!filter.kind || record.tags.split(' ').includes(filter.kind)) &&
    record.search.toLowerCase().includes(filter.q.trim().toLowerCase())
}

export function plane(p:{company:string;street:string;floors:number;sign?:string}) {
  const wall=facadeHeight(p.floors)
  const roof=p.company==='hashirai'?86:22
  const sign=!p.sign?0:p.street==='2026'?110:p.company==='solulab'?106:80
  return {wall,roof,sign,height:wall+roof+sign,side:9}
}
