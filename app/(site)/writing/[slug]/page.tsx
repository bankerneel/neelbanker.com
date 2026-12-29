import { Travel } from '@/components/site/writing/travel'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAllArticleMeta, getArticleBySlug } from '@/lib/mdx'
import { parseDate } from '@/lib/utils-date'
import { reading, topics } from '@/lib/writing-zooms'
import { articleSections } from '@/lib/project-sections'
import { SiteHeader, SiteFooter } from '@/components/site/site-shell'
import { Inline, Lens } from '@/components/site/writing/lens'
import { Prose } from '@/components/site/writing/prose'
import { Reader } from '@/components/site/writing/reader'
import '@/components/site/writing/writing.css'
import '@/components/site/writing/article.css'

type Props = {params: Promise<{slug:string}>}
export const dynamicParams=false
export function generateStaticParams(){
  return getAllArticleMeta().map(({slug})=>({slug}))
}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {slug}=await params
  const article=getAllArticleMeta().find(a=>a.slug===slug)
  if(!article) return {title:'Page not found'}
  const {excerpt:description,date:publishedTime}=article
  const title=article.seoTitle ?? article.title
  const url='/writing/'+slug
  return {title,description,alternates:{canonical:url},twitter:{card:'summary_large_image' as const,title,description,images:[url+'/opengraph-image']},
    openGraph:{type:'article',title,description,publishedTime,url,images:[url+'/opengraph-image']}}
}

const init=`(()=>{const z=location.hash?'full':new URLSearchParams(location.search).get('zoom')
if(z==='sentence'||z==='short'){const el=document.getElementById('ln-'+z);if(el)el.checked=true}})()`

function Closer({mode='full',text='Closer',about}:{mode?:string;text?:string;about?:string}){
  return <label role="button" tabIndex={0} htmlFor={'ln-'+mode} aria-label={about && text+': '+about}>{text}</label>
}

export default async function Article({params}:Props){
  const {slug}=await params
  const all=getAllArticleMeta()
  const i=all.findIndex(a=>a.slug===slug)
  if(i<0) notFound()
  const article=getArticleBySlug(slug)
  const {sentence,parts,full,short}=reading(article)
  const choices=Object.entries({sentence:'One sentence',short,full}).filter(([,name])=>name)
  const topic=topics[article.pillar]
  const others=all.filter((a,j)=>Math.abs(i-j)>1 && a.pillar===article.pillar).slice(0,3)
  const structured = {
    '@context':'https://schema.org', '@type':'Article', headline:article.title,
    description:article.excerpt, datePublished:article.date,
    author:{'@type':'Person',name:'Neel Banker',url:'https://neelbanker.com/about'},
    url:'https://neelbanker.com/writing/'+slug,
    image:'https://neelbanker.com/writing/'+slug+'/opengraph-image',
  }
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/>
    <Travel/>
    <a className="skip" href="#article-body">Skip to content</a>
    <SiteHeader current="/writing"/>
    <main className="ln-page ln-reader" data-slug={slug} data-topic={article.pillar}>
      <header className="ln-title">
        <div><a href="/writing">All writing</a>
          <p className="ln-meta">{article.draft && 'Draft · '}{topic} · {parseDate(article.date)}</p>
          <h1>{article.title}</h1>
        </div>
        <Lens article={article}/>
      </header>
      <div className="ln-bar">
        <Lens article={article}/>
        <fieldset><legend>Zoom</legend>
          <div className="ln-dial">
            {choices.map(([value,name])=><label key={value}>
              <input type="radio" aria-label={name} name="zoom" id={'ln-'+value} value={value} defaultChecked={value==='full'}/>{name}
            </label>)}
            <i aria-hidden="true"/>
          </div>
        </fieldset>
        <span className="ln-progress"/>
      </div>
      <script dangerouslySetInnerHTML={{__html:init}}/>
      <article id="article-body" className="ln-body">
        <p className="ln-sentence"><Inline text={sentence}/></p>
        <div className="ln-closer">Closer: {choices.slice(1).map(([mode,text])=><Closer key={mode} mode={mode} text={text}/>)}</div>
        {articleSections(article.content).map(({id,heading,body})=>{
          const part=parts.find(p=>p.heading===heading)
          return <section id={id} key={id}>
            {heading!=='Start' && <h2>{heading} <a href={'#'+id} aria-label={'Link to '+heading}>#</a></h2>}
            {part && <div className="ln-short"><p><Inline text={part.text}/></p><Closer about={heading==='Start'?'the opening in full':heading+' in full'}/></div>}
            <Prose body={body} section={id}/>
          </section>
        })}
        {short && <div className="ln-short ln-end"><Closer text={'Read it '+full.toLowerCase()}/></div>}
      </article>
      <aside className="ln-next">
        {[i-1,i+1].map(j=>all[j] && <div key={j} data-topic={all[j].pillar}>
          <Lens article={all[j]}/>
          <div><h2 className="ln-meta">{j<i?'Newer':'Earlier'}</h2>
            <a href={'/writing/'+all[j].slug}>{all[j].title}</a>
            <p><Inline text={reading(all[j]).sentence}/></p>
          </div>
        </div>)}
        <section><h2>More on {topic}</h2>
          {others.map(a=><p key={a.slug}><a href={'/writing/'+a.slug}>{a.title}</a></p>)}
          <a className="more" href={'/writing?pillar='+article.pillar}>All articles on {topic}</a>
        </section>
      </aside>
      <p className="ln-mail"><a href="/newsletter">Get The Architect’s Brief by email</a> <a href="/work-with-me">Work with me</a></p>
      <Reader/>
    </main>
    <SiteFooter/>
  </>
}
