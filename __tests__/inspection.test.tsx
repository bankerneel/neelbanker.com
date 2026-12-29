import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { renderToReadableStream } from 'react-dom/server'
import { expect, it } from 'vitest'
import type { Metadata } from 'next'
import { HEADER_LINKS } from '@/lib/site-links'
import sitemap from '@/app/sitemap'
import * as about from '@/app/(site)/about/page'
import * as projects from '@/app/(site)/projects/page'
import * as writing from '@/app/(site)/writing/page'
import * as work from '@/app/(site)/work-with-me/page'
import * as resume from '@/app/(site)/resume/page'
import * as speaking from '@/app/(site)/speaking/page'
import * as resources from '@/app/(site)/resources/page'
import * as newsletter from '@/app/(site)/newsletter/page'
import * as missing from '@/app/(site)/page-not-found-preview/page'
import * as project from '@/app/(site)/projects/[slug]/page'
import * as article from '@/app/(site)/writing/[slug]/page'

const pages = {about, projects, writing, 'work-with-me':work, resume, speaking, resources, newsletter, 'page-not-found-preview':missing}
const read = (path:string) => readFileSync(path,'utf8')
const home = read('public/home/index.html')

it('keeps dashes out of prose, including the shorter zooms, but preserves code',()=>{
  const files = ['content/writing-zooms.md']
  for (const dir of ['projects','writing','resources']) {
    for (const file of readdirSync('content/'+dir)) if(file.endsWith('.mdx')) files.push('content/'+dir+'/'+file)
  }
  for (const path of files) {
    const prose = read(path).replace(/^```[^\n]*\n[\s\S]*?^```/gm,'').replace(/`[^`]*`/g,'')
    expect(prose,path).not.toMatch(/[—–]/)
  }
})

it('uses only media features browsers understand',()=>{
  // (width >= height) compares two features, which no browser accepts, so the whole rule is dropped.
  for(const path of ['public/home/style.css','public/site/site.css']) expect(read(path),path).not.toMatch(/\((width|height)\s*[<>]=?\s*(width|height)\)/)
})

it('keeps the shared frame, route metadata, words and link targets intact',async()=>{
  const docs = new Map<string,Document>()
  const parse = (html:string) => new DOMParser().parseFromString(html,'text/html')
  const landing=parse(home)
  docs.set('/',landing)
  expect(landing.title).toMatch(/^Neel Banker, .{1,54}$/)
  expect(landing.querySelector('link[rel=canonical]')?.getAttribute('href')).toBe('https://neelbanker.com/')
  for(const name of ['description','og:description','twitter:description']){
    const content=landing.querySelector(`meta[name="${name}"],meta[property="${name}"]`)?.getAttribute('content')
    expect(content?.length).toBeGreaterThanOrEqual(70)
    expect(content?.length).toBeLessThanOrEqual(160)
  }
  for(const el of landing.querySelectorAll('[src],link[href^="/"]')){
    const file=el.getAttribute('src') ?? el.getAttribute('href')!
    expect(existsSync('public'+file.split('?')[0]),file).toBe(true)
  }
  const script=read('public/home/main.js')
  for(const [,selector] of script.matchAll(/\$\('(a\[href="[^"]+"\])'\)/g)){
    expect(landing.querySelector(selector),selector).toBeTruthy()
  }
  async function add(path:string, element:React.ReactNode, meta:Metadata){
    const stream=await renderToReadableStream(element)
    await stream.allReady
    docs.set(path,parse(await new Response(stream).text()))
    expect([meta.title,meta.description].join(' '),path).not.toMatch(/[—–]|Principal/)
    expect(meta.alternates?.canonical,path).toBe(path)
    expect(String(meta.title).length,path).toBeLessThanOrEqual(52)
    expect(meta.description?.length,path).toBeGreaterThanOrEqual(70)
    expect(meta.description?.length,path).toBeLessThanOrEqual(160)
    for(const share of [meta.openGraph,meta.twitter]){
      expect(share?.title,path).toBeTruthy()
      expect(share?.description,path).toBe(meta.description)
      expect(share?.images,path).toBeTruthy()
    }
  }
  for(const [key,page] of Object.entries(pages)) await add('/'+key,page.default(),page.metadata)
  for(const [base,page] of [['projects',project],['writing',article]] as const){
    for(const entry of page.generateStaticParams()){
      const props={params:Promise.resolve(entry)}
      await add('/'+base+'/'+entry.slug,await page.default(props),await page.generateMetadata(props))
    }
  }
  expect(sitemap().map(p=>new URL(p.url).pathname).sort()).toEqual([...docs.keys()].filter(k=>k!=='/page-not-found-preview').sort())
  for(const path of ['design-lab','home-film-preview']) expect(existsSync('app/(bazaar)/'+path+'/page.tsx')).toBe(false)
  for(const [path,doc] of docs){
    if(path!=='/') expect(doc.querySelector('body > footer'),path).toBeTruthy()
    const links=[...doc.querySelectorAll('.site-head nav a:not(.wide)')]
    expect(links.map(a=>a.getAttribute('href')),path).toEqual(HEADER_LINKS.map(a=>a.href))
    const section=HEADER_LINKS.find(a=>path===a.href || path.startsWith(a.href+'/'))
    if(section) expect(doc.querySelector('nav[aria-label=Main] [aria-current=page]')?.getAttribute('href')).toBe(section.href)
    expect(doc.querySelectorAll('h1'),path).toHaveLength(1)
    expect(doc.querySelector('.skip'),path).toBeTruthy()
    expect(doc.querySelector('footer a:last-child')?.getAttribute('href'),path).toBe('#top')
    for(const el of doc.querySelectorAll('a[href]')){
      const url=new URL(el.getAttribute('href')!, 'https://neelbanker.com'+path)
      if(el.getAttribute('target')==='_blank') expect(el.getAttribute('rel'),el.outerHTML).toMatch(/noopener|noreferrer/)
      if(url.origin!=='https://neelbanker.com') continue
      const target=docs.get(url.pathname)
      expect(!!target||existsSync('public'+url.pathname),path+' to '+url.href).toBe(true)
      if(url.hash && url.hash!=='#top') expect(target?.getElementById(decodeURIComponent(url.hash.slice(1))),path+' to '+url.href).toBeTruthy()
    }
    doc.querySelectorAll('pre,code,script,style').forEach(el=>el.remove())
    expect(doc.body.textContent,path).not.toMatch(/[—–]/)
    for(const el of doc.querySelectorAll('[alt],[title],[aria-label]')){
      for(const attr of ['alt','title','aria-label']) expect(el.getAttribute(attr)??'',path).not.toMatch(/[—–]/)
    }
  }
},30000)
