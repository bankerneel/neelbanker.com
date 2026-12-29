import { SiteFooter, SiteHeader } from '@/components/site/site-shell'
import { TABLE } from '@/lib/about'
import { work, services } from '@/lib/work'
import { ContactForm } from '@/components/site/work/form'
import { Calendar } from '@/components/site/work/calendar'
import { Badge } from '@/components/site/work/badge'
import { Stage } from '@/components/site/work/stage'
import '@/components/site/work/work.css'

const {title, description} = work
export const metadata = {
  title, description, alternates:{canonical:'/work-with-me'},
  twitter:{card:'summary_large_image' as const,title,description,images:['/opengraph-image']},
  openGraph:{title, description, url:'/work-with-me', images:['/opengraph-image']},
}

function Links({links}:{links:string[][]}) {
  return <div className="wk-links">{links.map(([href,label]) =>
    <a key={href} href={href}>{label}</a>)}</div>
}

export default function WorkWithMe() {
  return <>
    <a className="skip" href="#content">Skip to content</a>
    <SiteHeader current="/work-with-me"/>
    <main id="content" tabIndex={-1} className="wk-work">
      <div className="wk-intro">
        <h1 className="big">{work.heading}<i/></h1>
        <p>{work.summary}</p>
        <div>{work.scope}</div>
        <Links links={[[ '#recruiters', work.hiring ],['#book',work.book],['#enquire',work.write]]}/>
      </div>
      <div className="wk-track">
        <Stage/>
        <div className="wk-stops">
          {services.map(s => <section key={s.id} id={s.id} className="wk-stop">
            <div>
              <strong>{s.stop}</strong>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
              {s.label && <p><b>{s.label}</b>{s.detail}</p>}
              <b>{work.get}</b>
              <ul>{s.items.map(item => <li key={item}>{item}</li>)}</ul>
              {s.note && <p>{s.note}</p>}
              <a className="btn" data-service={s.id} href={s.href}>{s.button}</a>
            </div>
          </section>)}
        </div>
      </div>
      <section id="recruiters" className="wk-hiring">
        <div>
          <h2>{work.hiring}</h2>
          <p>{work.roles}</p><p>{work.teams}</p>
          <Links links={[...work.roleLinks,...work.links]}/>
        </div>
        <Badge/>
      </section>
      <section id="book" className="wk-book">
        <h2>{work.book}</h2><p>{work.prep}</p>
        <Calendar/>
        <div>{work.calendar} <a href="https://cal.com/neelbanker/15min" target="_blank" rel="noopener">{work.open}</a></div>
      </section>
      <section id="enquire" className="wk-enquire">
        <ContactForm
          intro={<><h2>{work.enquire}</h2><p>{work.brief}</p></>}
          mail={<div>{work.mail} <a href={'mailto:'+TABLE.email}>{TABLE.email}</a></div>}
        />
      </section>
      <Links links={work.links}/>
    </main>
    <SiteFooter current="/work-with-me"/>
  </>
}
