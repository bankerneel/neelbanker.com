import { readFileSync, readdirSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import Projects from '@/app/(site)/projects/page'
import ProjectPage, { generateStaticParams, generateMetadata } from '@/app/(site)/projects/[slug]/page'
import { city, stories, quarter } from '@/lib/city'
import { getProjectBySlug } from '@/lib/mdx'
import { splitSections } from '@/lib/project-sections'
import { bandOf, door, drawing, ground, laneTop, matches, road, roomDepth, sheetWidth, stand } from '@/components/site/city/geometry'
import sitemap from '@/app/sitemap'
import { mountMap } from '@/components/site/city/map-engine'

const places=city()
const files=readdirSync('content/projects').filter(f=>f.endsWith('.mdx')).map(f=>f.slice(0,-4))
it('pairs every story with a file, a static route and one address',()=>{
  expect(stories.map(s=>s[1]).sort()).toEqual(files.sort())
  expect(generateStaticParams().map(p=>p.slug).sort()).toEqual(files)
  expect(sitemap().filter(p=>p.url.includes('/projects/')).map(p=>p.url.split('/').pop()).sort()).toEqual(files)
  expect(new Set(places.map(p=>p.slug)).size).toBe(38)
  expect(places.map(p=>p.number)).toEqual(Array.from({length:38},(_,i)=>i+1))
  expect(places.filter(p=>!p.year)).toHaveLength(15)
  expect(places.filter(p=>p.street===quarter)).toHaveLength(16)
})

it('ships a complete map and index with identical destinations before scripts run',()=>{
  const root=document.createElement('div')
  root.innerHTML=renderToStaticMarkup(<Projects/>)
  const rows=root.querySelectorAll('#index li')
  expect(rows).toHaveLength(38)
  expect(root.querySelector('.ct-find')).toHaveAttribute('hidden')
  places.forEach((place,i)=>{
    const link=rows[i].querySelector('a')!
    expect(link.textContent).toBe(place.name)
    expect(link.getAttribute('href')).toBe(place.href)
    const house=root.querySelectorAll('.ct-sheet a')[i]
    expect(house.getAttribute('href')).toBe(place.href)
    expect([...house.querySelectorAll('.ct-name')].map(t=>t.textContent).join(' ').replace('. ','.')).toBe(place.name)
    expect(house.querySelector('.ct-wall')).toBeTruthy()
    expect(house.querySelectorAll('.ct-windows [data-floor]')).toHaveLength(place.floors)
    if(place.sign) expect(house.querySelectorAll('[data-part]').length).toBeGreaterThanOrEqual(3)
    else expect(link.target).toBe('_blank')
  })
})

it.each(files)('renders every floor of %s in order',async slug=>{
  const params=Promise.resolve({slug})
  const meta=await generateMetadata({params})
  expect(meta.alternates.canonical).toBe('/projects/'+slug)
  const root=document.createElement('div')
  root.innerHTML=renderToStaticMarkup(await ProjectPage({params}))
  const current=places.find(p=>p.slug===slug)!
  expect(root.querySelectorAll('.rm-block a')).toHaveLength(places.filter(p=>p.street===current.street).length-1)
  expect(root.querySelector('.rm-block div[aria-current]')?.textContent).toContain('You are here')
  const project=getProjectBySlug(slug)
  const sections=splitSections(project.content)
  expect(sections.length).toBeGreaterThan(0)
  expect([...root.querySelectorAll('.rm-story h2')].map(el=>el.textContent)).toEqual(sections.map(s=>s.name))
  expect(root.querySelectorAll('.rm-directory a')).toHaveLength(sections.length)
  for(const room of root.querySelectorAll('.rm-room')){
    expect(room.querySelector('.rm-setting .rm-furniture')).toBeTruthy()
    expect(room.querySelector('.rm-story p, .rm-story li, .rm-story pre, .rm-story table')).toBeTruthy()
    expect(root.querySelector(`.rm-directory a[href="#${room.id}"]`)).toBeTruthy()
  }
  if(project.content.includes('<50ms')) expect(root.textContent).toContain('<50ms')
  if(project.content.includes('<10M')) expect(root.textContent).toContain('<10M')
  expect(root.querySelector('pre:not([tabindex])')).toBeNull()
})

it('matches whole kinds and company, and ignores case and outer spaces in stack searches',()=>{
  const record={company:'solulab',tags:'chains platforms',search:'DocTrace Hyperledger Fabric'}
  const filter={for:'solulab',kind:'chains',q:' FABRIC '}
  expect(matches(record,filter)).toBe(true)
  expect(matches(record,{...filter,kind:'ai'})).toBe(false)
  expect(matches(record,{...filter,for:'personal'})).toBe(false)
  expect(matches(record,{...filter,q:'Rust'})).toBe(false)
})

it('projects the far wall towards the window centre without negative edges',()=>{
  expect(roomDepth(500,600,400,1000)).toMatchObject({ceiling:0,floor:84})
  expect(roomDepth(-300,600,400,1000)).toMatchObject({ceiling:84,floor:0})
  expect(roomDepth(-3000,10000,400,1000).floor).toBe(112)
})

// Measure unkerned advances directly from the shipped TrueType tables.
const font=readFileSync('public/site/fonts/HostS-800.ttf')
function table(name:string){
  for(let i=12;i<12+16*font.readUInt16BE(4);i+=16)
    if(font.toString('ascii',i,i+4)===name) return font.readUInt32BE(i+8)
  throw new Error(name)
}
const cmap=table('cmap')
const format=cmap+font.readUInt32BE(cmap+8)
function width(text:string,size:number){
  const n=font.readUInt16BE(format+6)/2
  const ends=format+14
  return [...text].reduce((total,char)=>{
    const code=char.charCodeAt(0)
    let i=0
    while(font.readUInt16BE(ends+i)<code) i+=2
    const start=font.readUInt16BE(ends+2*n+2+i)
    const delta=font.readInt16BE(ends+4*n+2+i)
    const address=ends+6*n+2+i
    const offset=font.readUInt16BE(address)
    const id=((offset?font.readUInt16BE(address+offset+2*(code-start)):code)+delta)&65535
    return total+size*(font.readUInt16BE(table('hmtx')+4*id)/font.readUInt16BE(table('head')+18)-.035)
  },0)
}

it.each(places)('draws $name whole: upright, inside its own walls, with its object on the roof',p=>{
  const d=drawing(p)
  // The largest size used: narrow laptops set small fronts at 17.5.
  const size=d.wide?d.size:17.5
  for(const line of d.lines) expect(width(line,size),line).toBeLessThan(d.w-4)
  expect(d.lines.length*size).toBeLessThan(42)
  for(const row of d.floors) for(const b of row){
    expect(b.x).toBeGreaterThanOrEqual(5)
    expect(b.x+b.w).toBeLessThanOrEqual(d.w-5)
    expect(b.y).toBeGreaterThan(-d.wall+40)
    expect(b.y+b.h).toBeLessThan(-door.h)
  }
  for(const plane of d.planes){
    const [a,b,c,e]=plane.points
    // Every plane is the front edge pushed back by the same step, so roof, side and front always meet.
    expect([c[0]-b[0],c[1]-b[1]]).toEqual([expect.closeTo(d.depth),expect.closeTo(-d.rise)])
    expect([e[0]-a[0],e[1]-a[1]]).toEqual([expect.closeTo(d.depth),expect.closeTo(-d.rise)])
  }
  if(d.object){
    expect(d.object.center).toBeLessThan(d.middle.y)
    expect(d.object.x+60*d.object.scale).toBeCloseTo(d.w/2+d.depth/2)
  }
})

it('stands every building on its own plot without touching a neighbour, a road or the edge',()=>{
  const sections=ground([...new Set(places.map(p=>p.street))])
  for(const s of sections){
    const spots=places.filter(p=>p.street===s.street).map(p=>{
      const d=drawing(p), {x,up}=stand(places,p,s.at)
      return {name:p.name,left:x-(d.w+d.depth)/2,right:x+(d.w+d.depth)/2,bottom:up,top:up-d.box.y}
    })
    for(const a of spots){
      expect(a.left,a.name).toBeGreaterThan(s.at(0,s.band/2))
      expect(a.right,a.name).toBeLessThan(s.at(1,s.band/2))
      expect(a.bottom).toBeGreaterThan(road)
      expect(a.top,a.name).toBeLessThan(bandOf(s.street)+road)
      for(const b of spots) if(a!==b)
        expect(a.right<=b.left || b.right<=a.left || a.top<=b.bottom || b.top<=a.bottom,`${a.name} and ${b.name}`).toBe(true)
    }
  }
  // Newest at the top, and the ground widens towards the reader all the way down.
  expect(sections.map(s=>s.street)).toEqual(['2026','2025','2024',quarter])
  expect(sections.map(s=>[s.first,s.last])).toEqual([[true,false],[false,false],[false,false],[false,true]])
  const last=sections.at(-1)!
  expect(last.at(1,last.height)).toBeCloseTo(sheetWidth)
  for(const [i,s] of sections.slice(1).entries()) expect(s.at(1,0)).toBeCloseTo(sections[i].at(1,sections[i].height))
  expect(laneTop).toBeLessThan(bandOf(quarter))
})

it('restores a shared search, filters both views, handles no results and clears the query',()=>{
  const root=document.createElement('div')
  document.body.append(root)
  root.innerHTML=renderToStaticMarkup(<Projects/>)
  history.replaceState(null,'','/projects?for=personal&kind=ai&q=Rust')
  vi.stubGlobal('matchMedia',()=>({matches:true,addEventListener:vi.fn()}))
  vi.stubGlobal('ResizeObserver',class {observe(){} disconnect(){}})
  const unmount=mountMap(root)
  try {
    const input=root.querySelector('input')!
    const count=root.querySelector('output')!
    expect(input.value).toBe('Rust')
    expect(count.textContent).toBe('1 of 38 projects')
    expect(root.querySelector('#index li:not([hidden]) a')?.textContent).toBe('Who Ate My Tokens')
    expect(root.querySelector<HTMLElement>('#hashirai')!.inert).toBe(true)
    input.value='nothing fits this search'
    input.dispatchEvent(new Event('input'))
    expect(count.textContent).toBe('0 of 38 projects')
    expect(root.querySelector('.ct-find p')).not.toHaveAttribute('hidden')
    root.querySelector<HTMLButtonElement>('.ct-clear')!.click()
    expect(location.search).toBe('')
    expect(count.textContent).toBe('38 of 38 projects')
    expect(root.querySelector<HTMLElement>('#hashirai')!.inert).toBe(false)
    root.querySelector<HTMLButtonElement>('[value=solulab]')!.click()
    expect(location.search).toBe('?for=solulab')
    expect(count.textContent).toBe('16 of 38 projects')
  } finally {
    unmount()
    root.remove()
    history.replaceState(null,'','/')
    vi.unstubAllGlobals()
  }
})
