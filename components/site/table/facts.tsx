import type { CSSProperties, ReactNode } from 'react'
import { AWARDS, EDUCATION, JOBS, RESUME, STORY, TABLE } from '@/lib/about'
import { TALKS } from '@/lib/talks'
import { AceArt } from '../ace/card-art'
import { Council } from '../speaking/sets'
import { Art } from './art'
import { percent, ruler } from './geometry'

const month = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' })
function When({ value }: { value: string | null }) {
  return value ? <time dateTime={value}>{value.length === 4 ? value : month.format(new Date(value))}</time> : TABLE.now
}

function Card({ children, tone, roll = false }: { children: ReactNode; tone: string; roll?: boolean }) {
  return <div data-card="" className="piece">
    {roll && <i className="roll" aria-hidden="true"><i data-tone={tone}/></i>}
    <i className="cast" aria-hidden="true"/>
    <div className="stock">
      <div className="face" data-tone={tone}>{children}</div>
      {!roll && <div className="reverse" aria-hidden="true" data-tone="blue"><AceArt /></div>}
    </div>
  </div>
}

function Work({now}: {now: string}) {
  const scale = ruler(now, JOBS[2].start)
  return <div className="career" data-row="">
    <h2>{TABLE.facts}</h2>
    <h3>{TABLE.work}</h3>
    <ol>
      {JOBS.map(job => {
        const {left, width, crease} = scale.job(job)
        const copy = <>
          <h4><strong>{job.title}</strong><span className="dv-sr">, </span><b>{job.company}</b></h4>
          <p>{job.note}</p>
          <div className="dates"><When value={job.start}/>{TABLE.to}<When value={job.end}/></div>
        </>
        return <li key={job.company} className={'job job-' + job.color} style={{
          '--start': percent(left), '--length': percent(width), '--fold': percent(crease),
        } as CSSProperties}>
          <Card roll tone={job.color}>
            {job.color === 'blue' ? <><div className="current">{copy}</div><Art icon="record"/></> : job.color === 'green' ? <>
              <div><h4><b>{job.company}</b><strong>{job.title}</strong></h4><When value={job.start}/></div>
              <div><strong>{job.promotion}</strong><p>{job.note}</p>
                <svg className="team-print" viewBox="0 0 140 90" aria-hidden="true">
                  {Array.from({ length:50 }, (_,i) =>
                    <rect key={i} x={i%10*14} y={Math.floor(i/10)*18} width="10" height="14"
                      fill={i===22 || i===27 ? 'var(--gold)' : 'currentColor'}/>)}
                </svg>
                <span><When value={job.fold}/>{TABLE.to}<When value={job.end}/></span>
              </div>
            </> : copy}
            <div className="strip" aria-hidden="true">{scale.years[0]}<i><b /></i>{TABLE.now}</div>
          </Card>
        </li>
      })}
    </ol>
    <div className="ruler" aria-hidden="true">
      <svg aria-hidden="true">
        {scale.years.flatMap(year => [4,7,10].map(m => {
          const at = scale.position(year+'-'+m)
          return at < 1 && <rect key={year+'-'+m} x={percent(at)} y="15" width="1" height="5" fill="currentColor"/>
        }))}
        {[...JOBS.map(j=>j.start), JOBS[2].fold].map(date =>
          <g key={date} fill="currentColor">
            <rect x={percent(scale.position(date))} width="2" height="20"/>
            <rect x={percent(scale.position(date))} y="16" width="8" height="8" transform="translate(-3)"/>
          </g>)}
      </svg>
      {scale.years.map(year => <span key={year} style={{left: percent(scale.position(year+'-01'))}}>{year}</span>)}
      <span>{TABLE.now}</span>
    </div>
  </div>
}

function Study() {
  return <div className="study" data-row="">
    <div><h3>{TABLE.awards}</h3>
      <ul>{AWARDS.map(a => <li key={a.year || a.name}>
        <Card tone={a.year ? 'gold' : 'pink'}>
          {a.year ? <When value={a.year}/> : <Art icon="medal"/>}
          <h4>{a.name}</h4><p>{a.from}</p>
        </Card>
      </li>)}</ul>
    </div>
    <div><h3>{TABLE.education}</h3>
      <ul>{EDUCATION.map(item => <li key={item.degree}>
        <Card tone="paper">
          <Art icon={'note' in item ? 'cap' : 'book'}/>
          <h4>{item.degree}</h4><p>{item.school}</p>
          {'note' in item && <p>{item.note}</p>}
          <div className="dates"><When value={item.start}/>{TABLE.to}<When value={item.end}/></div>
        </Card>
      </li>)}</ul>
    </div>
  </div>
}

function Talks() {
  return <div className="talks" data-row="">
    <h3>{TABLE.talks}</h3>
    <ul>{TALKS.map(talk => <li key={talk.poster}>
      <a aria-labelledby={'watch-'+talk.poster} href={talk.youtubeUrl ?? '/speaking#'+talk.poster}
        target={talk.youtubeUrl ? '_blank' : undefined} rel={talk.youtubeUrl ? 'noopener noreferrer' : undefined}>
        <Card tone="paper">
          <div className={'poster ' + talk.poster}>
            {talk.poster === 'consensus' ?
              <svg aria-hidden="true" viewBox="-60 -10 340 191" stroke="#101116" strokeWidth="3.5" strokeLinejoin="round"><Council/></svg>
              : <Art icon={talk.poster}/>}
            {talk.youtubeUrl && <>
              {/* eslint-disable-next-line @next/next/no-img-element -- YouTube still over a local poster */}
              <img src={'https://i.ytimg.com/vi/'+new URL(talk.youtubeUrl).searchParams.get('v')+'/hqdefault.jpg'} loading="lazy" decoding="async" alt=""/>
              <i aria-hidden="true"/>
            </>}
          </div>
          <h4 id={'watch-'+talk.poster}>{talk.youtubeUrl && <span className="dv-sr">{TABLE.watch}</span>}{talk.title}</h4>
          <p>{talk.venue}</p>
        </Card>
      </a>
    </li>)}</ul>
  </div>
}

export function Facts({now}: {now:string}) {
  return <section id="facts" className="table-zone">
    <Work now={now}/>
    <div className="contact" data-row="">
      <Card tone="blue">
        <Art icon="mail"/><h3>{TABLE.contact}</h3>
        <a href={'mailto:'+TABLE.email}>{TABLE.email}</a>
        <button type="button" hidden aria-live="polite" data-copied={TABLE.copied}>{TABLE.copy}</button>
        <p>{TABLE.location}</p>
        <a href={RESUME.href}>{RESUME.name}</a>
      </Card>
    </div>
    <div id="story" data-row="">
      <h3>{TABLE.story}</h3>
      <ol>{STORY.map((line, i) => <li key={line}><Card tone="paper">
        <Art icon={(['nib','network','branch'] as const)[i]}/><p>{line}</p>
      </Card></li>)}</ol>
    </div>
    <Study/>
    <Talks/>
  </section>
}
