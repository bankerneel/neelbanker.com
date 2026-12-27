import type { Metadata } from 'next'
import { AceStage } from '@/components/site/ace/ace-stage'
import { SiteFooter, SiteHeader } from '@/components/site/site-shell'
import { TurnOver } from '@/components/site/theme-button'
import { AWARDS, EDUCATION, JOBS, STORY } from '@/lib/about'
import { TALKS } from '@/lib/talks'
import './about.css'

const description =
  'Neel Banker is a technical architect in Ahmedabad, India, currently at Hashirai. He builds with AI across frontend, backend, mobile, DevOps, desktop apps and blockchain, and led a team of more than 50 engineers.'

export const metadata: Metadata = {
  title: 'About',
  description,
  alternates: { canonical: '/about' },
  openGraph: { title: 'About Neel Banker, technical architect', description, url: '/about', type: 'profile', images: ['/opengraph-image'] },
}

const person = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  mainEntity: {
    '@type': 'Person',
    name: 'Neel Banker',
    jobTitle: 'Technical Architect',
    worksFor: { '@type': 'Organization', name: 'Hashirai', url: 'https://hashirai.com' },
    address: { '@type': 'PostalAddress', addressLocality: 'Ahmedabad', addressCountry: 'IN' },
    award: AWARDS.map((award) => [award.name, award.from, award.year].filter(Boolean).join(', ')),
    alumniOf: EDUCATION.map((item) => ({ '@type': 'CollegeOrUniversity', name: item.school.split(',')[0] })),
    sameAs: ['https://github.com/bankerneel', 'https://linkedin.com/in/neelbanker'],
    url: 'https://neelbanker.com/about',
  },
}

export default function AboutPage() {
  return (
    <>
      <a className="skip" href="#facts">
        Skip to the facts
      </a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <main>
        {/* The card: four sides of ordinary text. The client part pins them and turns the card between them. */}
        <AceStage header={<SiteHeader current="/about" />} />

        <section id="story" className="s a story">
          <h2>How I got here</h2>
          <ol>
            {STORY.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        </section>

        <section id="facts" className="s a facts">
          <div className="facts-head">
            <h2>Just the facts</h2>
            {/* eslint-disable-next-line @next/next/no-img-element -- one small, pre-sized photo */}
            <img className="me" src="/home/img/neel.webp" alt="Neel Banker" width={320} height={320} loading="lazy" />
          </div>
          <div className="fact">
            <h3>Work</h3>
            <ol>
              {JOBS.map((job) => (
                <li key={job.company}>
                  <p className="fact-dates">{job.dates}</p>
                  <div>
                    <h4>
                      {job.title}, {job.company}
                    </h4>
                    <p>{job.note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="fact">
            <h3>Awards</h3>
            <ul>
              {AWARDS.map((award) => (
                <li key={award.name + award.year}>
                  <p className="fact-dates">{award.year || award.from}</p>
                  <div>
                    <h4>{award.name}</h4>
                    {award.year && <p>{award.from}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="fact">
            <h3>Education</h3>
            <ul>
              {EDUCATION.map((item) => (
                <li key={item.degree}>
                  <p className="fact-dates">{item.dates}</p>
                  <div>
                    <h4>{item.degree}</h4>
                    <p>{item.school}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="fact">
            <h3>Talks</h3>
            <ul>
              {TALKS.map((talk) => (
                <li key={talk.title}>
                  <p className="fact-dates">{talk.venue.split(' · ').reverse().join(', ').replace('Internal Session', 'team session')}</p>
                  <div>
                    <h4>{talk.title}</h4>
                    <p>
                      <a className="more" href={talk.youtubeUrl} target="_blank" rel="noopener">
                        Watch the talk<span className="dv-sr">: {talk.title}</span>
                      </a>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="fact">
            <h3>Contact</h3>
            <ul>
              <li>
                <p className="fact-dates">Email</p>
                <p>
                  <a className="more" href="mailto:neelhbanker@gmail.com">
                    neelhbanker@gmail.com
                  </a>
                </p>
              </li>
              <li>
                <p className="fact-dates">Based in</p>
                <p>Ahmedabad, India. I usually reply within two business days.</p>
              </li>
              <li>
                <p className="fact-dates">On paper</p>
                <p>
                  <a className="more" href="/resume">
                    Read my resume
                  </a>
                </p>
              </li>
            </ul>
          </div>
        </section>

        <section id="move" className="s t">
          <h2 className="big">
            Your move
            <i aria-hidden="true" />
          </h2>
          <div className="move-row">
            <p>I’m open to technical architecture and engineering leadership roles. You can also hire me for a shorter job.</p>
            <p className="grow">
              <a href="/work-with-me">Work with me</a>
            </p>
          </div>
          <TurnOver />
          <SiteFooter />
        </section>
      </main>
    </>
  )
}
