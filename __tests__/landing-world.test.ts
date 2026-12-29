import { readFileSync } from 'node:fs'
import { beforeAll, expect, it, vi } from 'vitest'

type Call = { text?:string, box?:number[], style:string, px:number }
type Scene = Record<string, unknown>
let calls:Call[] = []

/* A canvas that only remembers what was filled, in level pixels, with every letter .55em wide. */
function paper(){
  const ctx:Record<string,unknown> = { fillStyle:'', font:'' }
  const size=()=>Number(/([\d.]+)px/.exec(String(ctx.font))?.[1])
  ctx.measureText=(s:string)=>({width:s.length*size()*.55})
  ctx.fillText=(s:string,x:number)=>calls.push({text:s,box:[x],style:String(ctx.fillStyle),px:size()})
  ctx.fillRect=(...box:number[])=>calls.push({box,style:String(ctx.fillStyle),px:0})
  return new Proxy(ctx,{get:(t,k)=>k in t?t[k as string]:()=>{},set:(t,k,v)=>{t[k as string]=v;return true}})
}
const wide = 384, small = 664, hidden = 57
let world:{ layout:(...a:unknown[])=>{tiles:{n:string,w:number,x:number}[]}, frame:(...a:unknown[])=>void }

beforeAll(()=>{
  document.body.innerHTML=/<details id="cases">[\s\S]*?<\/details>/.exec(readFileSync('public/home/index.html','utf8'))![0]
  vi.stubGlobal('ZoomCity',()=>null)
  new Function(readFileSync('public/home/world.js','utf8'))()
  const words:Record<string,{top:number,bottom:number}>={'#sentence h1':{top:104,bottom:200},'.dv-lead':{top:470,bottom:650},'#work .dv-tx':{top:102,bottom:345},'#system .dv-tx':{top:102,bottom:250}}
  world=(window as unknown as {ZoomWorld:(...a:unknown[])=>typeof world}).ZoomWorld(()=>null,(s:string)=>words[s])
})
function draw(state:Scene){
  calls=[]
  world.frame(paper(),1,{level:0,t:0,city:0,flow:0,run:0,lens:0,career:-1,id:'h0',people:{n:1,f1:0,f2:0,f3:0},...state},'light')
}

it('paints every scene down past a hidden browser bar',()=>{
  world.layout(wide,small,true,hidden)
  for(const [level,colour] of ['#ffffff','#ffda29','#ff5438','#004d3c','#101116'].entries()){
    draw({level,id:'h'+level})
    expect(calls[0],'level '+level).toMatchObject({box:[0,0,wide,small+hidden],style:colour})
  }
})

it('keeps every project name inside its tile on a phone, close up',()=>{
  const {tiles}=world.layout(wide,small,true,hidden)
  draw({level:1,t:.45,id:'z1'})
  for(const [name,lines] of [['Clean Code Shit',['Clean Code Shit']],['Who Ate My Tokens',['Who Ate','My Tokens']],['Keystone',['Keystone']],['Sentinel',['Sentinel']]] as const){
    const tile=tiles.find(t=>t.n===name)!
    for(const line of lines){
      const label=calls.find(c=>c.text===line)!
      expect(label.px*line.length*.55,line).toBeLessThanOrEqual(tile.w*.9+.01)
    }
  }
})

it('hides the way out of the code until the code has gone',()=>{
  world.layout(wide,small,true,hidden)
  draw({level:3,id:'h3'})
  expect(calls.some(c=>c.style==='#101116')).toBe(false)
  draw({level:3,id:'z3',t:.3})
  expect(calls.some(c=>c.style==='#101116')).toBe(true)
})
