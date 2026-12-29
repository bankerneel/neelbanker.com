import { SiteFooter, SiteHeader } from '@/components/site/site-shell'
import { getAllArticleMeta } from '@/lib/mdx'
import { stories } from '@/lib/city'
import { lost, places } from '@/lib/lost'
import { themeScript } from '@/lib/theme-script'
import { Engine } from '@/components/site/lost/engine'
import { Sign, Ground, Landmark } from '@/components/site/lost/art'
import '@/components/site/lost/lost.css'

export const metadata = { title: lost.title }

export default function Lost(){
  return <>
    <script dangerouslySetInnerHTML={{__html:themeScript}}/>
    <SiteHeader/>
    <main className="lost">
      <div className="lost-intro">
        <h1 className="big">{lost.title}<i/></h1>
        <div><p>{lost.intro}</p><a hidden className="lost-guess"/></div>
      </div>
      <section className="lost-stage" aria-label={lost.map}>
        <Ground/>
        <div className="lost-post"><Sign/><strong>{lost.marker}</strong></div>
        <nav aria-label={lost.map}>
          {places.map(([href,label],i)=><a key={href} href={href}>
            <Landmark index={i}/><span>{label}</span>
          </a>)}
        </nav>
        <button type="button" aria-describedby="lost-hint">{lost.zoom}</button>
        <span id="lost-hint" className="dv-sr">{lost.hint}</span>
      </section>
      <details>
        <summary>{lost.index}</summary>
        {getAllArticleMeta().map(a=><a key={a.slug} href={'/writing/'+a.slug}>{a.title.replace(/\s*[–—]\s*/g,'. ')}</a>)}
        {stories.map(([name,slug])=><a key={slug} href={'/projects/'+slug}>{name}</a>)}
      </details>
      <Engine/>
    </main>
    <SiteFooter/>
  </>
}
