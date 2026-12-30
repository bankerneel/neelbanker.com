import type { Place } from '@/lib/city'

export const clamp = (n:number, limit=1) => Math.max(-limit, Math.min(limit,n))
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

/* THE BUILDINGS. Every building is one drawing in its own units: x runs right along the front wall from its left
   corner, y runs up from the ground as a negative number. The front is never tilted, stretched or skewed. Its roof
   and side wall are the same outline pushed back by (depth, -rise), so the three always meet. */
export type Point = readonly [number, number]
export type Box = { x:number; y:number; w:number; h:number; dim?:boolean }
export type Shape = 'site'|'wallets'|'chains'|'contracts'|'ai'|'platforms'|'tools'|'leadership'|'gable'|'flat'|'steps'
// Where each object's drawing touches down, in its own 120 unit square.
const feet: Partial<Record<string,number>> = {
  Coffer:106, Relay:106, StayWise:103, Orbit:98, Pulse:98, Ignite:115, Vector:113, Atlas:113, Harbor:113,
  CredSeal:113, 'Sentinel Audit':113, 'Who Ate My Tokens':113, Enclave:114,
}
export const facadeHeight = (floors:number) => 74 + floors*19
export const door = { w:30, h:25 }

function roofline(shape:Shape, w:number): Point[] {
  switch(shape){
    case 'wallets': case 'leadership': return [[0,0],[w*.16,-20],[w*.84,-20],[w,0]]
    case 'chains': case 'steps':
      return [[0,0],[w*.12,0],[w*.12,-9],[w*.28,-9],[w*.28,-18],[w*.72,-18],[w*.72,-9],[w*.88,-9],[w*.88,0],[w,0]]
    case 'gable': return [[0,0],[w/2,-18],[w,0]]
    case 'ai': return Array.from({length:13},(_,i)=>[w/2-w/2*Math.cos(Math.PI*i/12), -18*Math.sin(Math.PI*i/12)] as const)
    case 'tools': return [[0,0],[w/3,-16],[w/3,0],[w*2/3,-16],[w*2/3,0],[w,-16],[w,0]]
    default: return [[0,0],[w,0]]
  }
}

function rowOf(from:number, to:number, y:number, w:number, h:number, gap:number, seed:number): Box[] {
  const n=Math.floor((to-from+gap)/(w+gap))
  const start=(from+to-n*w-(n-1)*gap)/2
  return Array.from({length:n},(_,i)=>({x:start+i*(w+gap),y,w,h,dim:(i*7+seed*5)%6===0}))
}

export function nameLines(name:string, size:number, room:number){
  const words=name.replace('.','. ').split(' ')
  const lines:string[]=[]
  for(const word of words){
    const joined=lines.length?lines[lines.length-1]+' '+word:word
    if(lines.length && !lines[lines.length-1].endsWith('.') && joined.length*size*.53<=room) lines[lines.length-1]=joined
    else lines.push(word)
  }
  return lines
}

/* The two posts an object stands on, in its own 120 unit box. They end just above its foot, behind something solid. */
const reach: Partial<Record<string,[up:number,apart:number]>> = {
  'Keystone Bridge':[8,17], Scales:[8,17], 'Canopy Chain':[8,17], Enclave:[24,17], Ignite:[36,17], 'Sentinel Audit':[18,9], Atlas:[24,4],
}
export function postsUnder(name:string) {
  const [up,apart]=reach[name]??[18,17]
  return {top:(feet[name]??111)-up, apart}
}

export function drawing(p:Pick<Place,'name'|'company'|'street'|'floors'|'sign'|'kinds'|'number'|'slug'>) {
  const shape:Shape=p.company==='hashirai'?'site':p.sign?p.kinds[0]:(['gable','flat','steps'] as const)[p.number%3]
  const wide=p.street==='2026'||p.name==='Canopy Chain'||p.name==='DocTrace'
  const w=p.name==='DocTrace'?156:wide?190:100
  const depth=wide?20:12, rise=wide?13:8
  const wall=facadeHeight(p.floors)
  const size=wide?20:16
  const roof=roofline(shape,w).map(([x,y])=>[x,y-wall] as const)
  const outline:Point[]=[[0,0],...roof,[w,0]]
  // Each edge that faces up or right becomes one plane of the roof or the side wall.
  const planes=outline.slice(1).flatMap((b,i)=>{
    const a=outline[i], ex=b[0]-a[0], ey=b[1]-a[1]
    if(ey*depth+ex*rise<=0.01) return []
    return [{face:ey<=0?'top':ex>0?'slope':'side',points:[a,b,[b[0]+depth,b[1]-rise],[a[0]+depth,a[1]-rise]] as Point[]}]
  })
  const scaffold=shape==='site'?84:0
  const deck=-wall-(shape==='site'?scaffold:shape==='tools'?22:shape==='wallets'||shape==='leadership'?20:
    ['chains','steps','ai'].includes(shape)?18:0)
  const middle={x:w/2+depth/2,y:deck-rise/2}
  const scale=(p.name==='DocTrace'?96:wide?112:84)/120
  const foot=feet[p.name]??111, post=postsUnder(p.name)
  // A crane stands on its deck. Everything else is bolted to the roof on two short posts.
  const lift=shape==='site'?0:8
  const object=p.sign?{scale,posts:lift>0,x:middle.x-60*scale,y:middle.y-lift-foot*scale,top:middle.y-lift-foot*scale+4*scale,center:middle.y-lift-(foot-post.top)*scale,apart:post.apart*scale}:undefined
  const floors:Box[][]=[]
  const inset=shape==='wallets'?18:shape==='ai'?6:10
  for(let row=0;row<p.floors;row++){
    const y=-wall+43+row*19, seed=p.number+row
    if(shape==='platforms' && row===p.floors-1) break
    if(shape==='chains'){
      const block=wide?19:15, line=rowOf(8,w-8,y,block,12,4,seed)
      floors.push(row%2?line.slice(1).map(b=>({...b,x:b.x-(block+4)/2})):line)
    } else if(shape==='contracts') floors.push([{x:12,y:y+1,w:w-24,h:3},{x:12,y:y+7,w:(w-24)*(.6+(seed*3%5)/12),h:2}])
    else if(shape==='tools') floors.push([{x:12,y,w:w-24,h:12}])
    else if(shape==='ai') floors.push(rowOf(inset,w-inset,y,wide?15:12,17,2,seed))
    else floors.push(rowOf(inset,w-inset,y,wide?13:9,12,6,seed))
  }
  const lines=nameLines(p.name,size,w-8)
  const top=object?object.top:Math.min(...roof.map(r=>r[1]))-rise
  return {shape,wide,w,depth,rise,wall,roof,outline,planes,scaffold,middle,object,floors,lines,size,
    box:{x:-3,y:top-3,w:w+depth+6,h:3-top+3}}
}

/* THE GROUND. The sheet is 1290 units wide at the front edge and recedes to 1200 at the back. Only the ground recedes:
   the buildings stand on it, upright, at the spot worked out here. */
export const sheetWidth=1290
export const road=46
const recede=45
export const bands:Record<string,number>={'2026':366,'2025':356,'2024':356}
export const quarterBand=326, laneTop=150, lane=16
export const bandOf=(street:string)=>bands[street]??quarterBand

export function ground(streets:string[]){
  // Streets arrive newest first, and the newest lies along the back edge, at the top of the page. y runs down from there.
  const total=streets.reduce((sum,s)=>sum+bandOf(s)+road,0)
  let y=0
  return streets.map(street=>{
    const band=bandOf(street), height=band+road
    const top=y
    y+=height
    // The x of a share of the sheet's width, at a distance below this street's own back edge.
    const at=(share:number,down:number)=>{
      const edge=recede*(1-(top+down)/total)
      return edge+share*(sheetWidth-2*edge)
    }
    return {street,band,height,at,first:top===0,last:y===total}
  })
}

const shares:Record<string,[number,number][]>={
  '2026':[[0,.19],[.19,.59],[.61,1]],
  '2025':[[0,.59],[.61,.805],[.805,1]],
  other:[[0,.59],[.61,1]],
}
export const districtShares=(street:string,count:number):[number,number][]=>count===1?[[0,1]]:shares[street]??shares.other

/** Whole dashes for the free stretches of a road, so none is cut by a name or a car. */
export function dashes(from:number, to:number, taken:[number,number][]){
  const line:[number,number][]=[], long=30, gap=22
  let start=from
  for(const [a,b] of [...taken.toSorted((m,n)=>m[0]-n[0]),[to,to]] as [number,number][]){
    const free=a-start, n=Math.floor((free-gap)/(long+gap))
    const pad=(free-n*(long+gap)+gap)/2
    for(let i=0;i<n;i++) line.push([start+pad+i*(long+gap),long])
    start=Math.max(start,b)
  }
  return line
}

/** The middle of a building and its distance above the bottom of the street's section. */
export function stand(places:Place[], p:Place, at:(share:number,down:number)=>number){
  const row=places.filter(o=>o.street===p.street)
  if(p.street in bands){
    const companies=[...new Set(row.map(o=>o.company))]
    const [from,to]=districtShares(p.street,companies.length)[companies.indexOf(p.company)]
    const mates=row.filter(o=>o.company===p.company)
    // Canopy Chain shares its half of the block with a small park.
    const slots=mates.length===1 && p.street==='2024'?2:mates.length
    const down=bandOf(p.street)-13
    return {x:at(from+(to-from)*(.01+.98*(mates.indexOf(p)+.5)/slots),down),up:road+13}
  }
  const i=row.indexOf(p)
  if(!i) return {x:at(.083,quarterBand-13),up:road+13}
  const back=i<=8, down=back?laneTop-7:quarterBand-13
  return {x:at(.163+.83*((back?i-1:i-9)+.5)/8,down),up:quarterBand+road-down}
}
