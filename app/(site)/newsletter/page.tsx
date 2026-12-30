import { SiteFooter, SiteHeader } from '@/components/site/site-shell'
import { Cover, Stamp } from '@/components/site/newsletter/post'
import { Signup } from '@/components/site/newsletter/signup'
import { LetterMotion } from '@/components/site/newsletter/motion'
import { brief as b } from '@/lib/newsletter'
import '@/components/site/newsletter/letter.css'

const { title, description } = b
export const metadata = {
  title, description, alternates: { canonical: '/newsletter' },
  twitter:{card:'summary_large_image' as const,title,description,images:['/opengraph-image']},
  openGraph: { title, description, url: '/newsletter', images: ['/opengraph-image'] },
}

export default function Newsletter() {
  return <>
    <a className="skip" href="#join">{b.join}</a>
    <SiteHeader current="/newsletter"/>
    <main className="nl">
      <div className="nl-intro">
        <p className="nl-label">{b.label}</p>
        <h1 className="big">{b.title.replaceAll(' ', '\n')}<i/></h1>
        <p>{b.intro}</p>
        <nav aria-label={b.title}>
          <a className="btn" href="#join">{b.join} ↓</a>
          <a className="more" href="/writing">Writing ↗</a>
        </nav>
      </div>
      <article className="nl-paper">
        <a className="nl-cover" href="#fit" aria-label={b.open}><Cover/><span>{b.open} ↓</span></a>
        <section className="nl-fold nl-fit" id="fit">
          <h2>{b.fit}</h2>
          <p>{b.note}</p>
        </section>
        <section className="nl-fold nl-inside" id="what-you-get">
          <h2>{b.inside}</h2>
          <p>{b.rotation}</p>
          <ul>{b.topics.map(([name, text]) =>
            <li key={name}><h3>{name}</h3><p>{text}</p></li>
          )}</ul>
        </section>
        <section className="nl-fold nl-join" id="join">
          <Stamp/>
          <h2>{b.join}</h2>
          <p>{b.consent}</p>
          <Signup/>
          <small>{b.unsubscribe}</small>
        </section>
      </article>
      <LetterMotion/>
    </main>
    <SiteFooter current="/newsletter"/>
  </>
}
