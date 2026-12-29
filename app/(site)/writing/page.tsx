import { Travel } from '@/components/site/writing/travel'
import { Loupe, Benches } from '@/components/site/writing/optics'
import type { CSSProperties } from 'react'
import { getAllArticleMeta } from '@/lib/mdx'
import { topics, reading } from '@/lib/writing-zooms'
import { SiteHeader, SiteFooter } from '@/components/site/site-shell'
import { Lens, Inline } from '@/components/site/writing/lens'
import { Archive } from '@/components/site/writing/archive'
import '@/components/site/writing/writing.css'
import '@/components/site/writing/archive.css'

const description='Read any article at the distance you like: in one sentence, in two minutes or less, or in full.'
export const metadata={title:'Writing',description,alternates:{canonical:'/writing'},
  twitter:{card:'summary_large_image' as const,title:'Writing',description,images:['/opengraph-image']},
  openGraph:{title:'Writing',description,url:'/writing',images:['/opengraph-image']}}

export default function Writing(){
  const articles=getAllArticleMeta()
  return <>
    <a className="skip" href="#articles">Skip to articles</a>
    <Travel/>
    <SiteHeader current="/writing"/>
    <main className="ln-page ln-archive">
      <div className="ln-intro">
        <div className="ln-word"><h1 className="big">Writing<i/></h1><Loupe articles={articles}/></div>
        <div><p>{description}</p><small>The bigger the lens, the longer the article.</small></div>
      </div>
      <div className="ln-find" hidden role="search">
        <input type="search" aria-label="Find an article" placeholder="Find an article"/>
        <div role="group" aria-label="Filter by topic">
          {Object.entries({'':'Everything',...topics}).map(([value,name])=>
            <button key={value} value={value} data-topic={value || undefined} aria-pressed={!value}>{name}</button>)}
        </div>
        <output aria-live="polite">{articles.length} of {articles.length} articles</output>
        <button className="ln-clear" hidden>Clear</button>
        <p hidden>No articles found. Try a shorter phrase or choose Everything.</p>
      </div>
      <section id="articles">
        <h2 className="dv-sr">All articles, newest first</h2>
        {articles.map(a=>{
          const {sentence,short,full}=reading(a)
          const href='/writing/'+a.slug
          return <article className="ln-entry" key={a.slug} data-slug={a.slug} data-pillar={a.pillar} data-topic={a.pillar} data-long={a.readingTime>4 || undefined}
            style={{'--ln-size':Math.min(400,148+42*a.readingTime)+'px'} as CSSProperties}>
            <a href={href} aria-hidden="true" tabIndex={-1}><Lens article={a}/></a>
            <div>
              <p className="ln-meta">{a.draft && 'Draft · '}{topics[a.pillar]} · {new Date(a.date).toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'})}</p>
              <h3><a href={href}>{a.title}</a></h3>
              <p className="ln-deck"><Inline text={sentence}/></p>
              <a className="ln-hit" hidden/>
              <div className="ln-notches">
                {short && <a href={href+'?zoom=short'}>{short}</a>}
                <a href={href}>{full}</a>
              </div>
            </div>
          </article>
        })}
      </section>
      <Benches articles={articles}/>
      <p className="ln-mail">New articles go out in The Architect’s Brief. <a href="/newsletter">Get it by email</a></p>
      <Archive/>
    </main>
    <SiteFooter current="/writing"/>
  </>
}
