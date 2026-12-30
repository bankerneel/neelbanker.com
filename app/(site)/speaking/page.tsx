import { SiteFooter, SiteHeader } from '@/components/site/site-shell'
import { Hall } from '@/components/site/speaking/hall'
import { Camera } from '@/components/site/speaking/camera'
import { speaking as copy } from '@/lib/speaking'
import { TALKS } from '@/lib/talks'
import '@/components/site/speaking/speaking.css'

const { title, description } = copy
export const metadata = {
  title, description, alternates: { canonical: '/speaking' },
  twitter:{card:'summary_large_image' as const,title,description,images:['/opengraph-image']},
  openGraph: { title, description, url: '/speaking', images: ['/opengraph-image'] },
}

export default function Speaking() {
  return <>
    <a className="skip" href="#talks">Skip to talks</a>
    <SiteHeader current="/speaking" />
    <main className="sp">
      <header>
        <h1 className="big">{title}<i /></h1>
        <p>{copy.intro}</p>
      </header>
      <div className="sp-track">
        <Hall />
        <Camera />
        <div className="sp-script">
          <nav id="talks" aria-labelledby="sp-heading">
            <h2 id="sp-heading">{copy.programme}</h2>
            <p>{copy.guide}</p>
            {TALKS.map((talk, i) =>
              <a key={talk.poster} href={'#' + talk.poster} data-scene={talk.poster}>
                <b aria-hidden="true">0{i+1}</b>{talk.title}<span aria-hidden="true">↘</span>
              </a>)}
            <a href="#invite" data-scene="invite"><b aria-hidden="true">+</b>{copy.invite}<span aria-hidden="true">↘</span></a>
          </nav>
          {TALKS.map((talk, i) =>
            <article id={talk.poster} data-scene={talk.poster} key={talk.poster} tabIndex={-1}>
              <div className="sp-cue"><b>0{i+1}</b>{talk.type}</div>
              <h2>{talk.title}</h2>
              <strong>{talk.venue}</strong>
              <p>{talk.description}</p>
              <ul aria-label="Topics">{talk.topics.map(topic => <li key={topic}>{topic}</li>)}</ul>
              <div className="sp-actions">
                {talk.youtubeUrl ? <a className="btn" href={talk.youtubeUrl} target="_blank" rel="noopener noreferrer">{copy.watch} ↗</a> : <span>{copy.pending}</span>}
                {talk.eventUrl && <a href={talk.eventUrl} target="_blank" rel="noopener noreferrer">{copy.event} ↗</a>}
                <a href="#talks">{copy.programme} ↑</a>
              </div>
            </article>)}
          <section id="invite" data-scene="invite" tabIndex={-1}>
            <h2>{copy.invite}</h2>
            <p>{copy.formats}</p>
            <p>{copy.audience}</p>
            <p>{copy.topics}</p>
            <p>{copy.ask}</p>
            <div className="sp-actions">
              <a className="btn" href="/work-with-me#enquire">{copy.contact} →</a>
              <a href="/about">{copy.profile}</a>
            </div>
          </section>
        </div>
      </div>
    </main>
    <SiteFooter current="/speaking" />
  </>
}
