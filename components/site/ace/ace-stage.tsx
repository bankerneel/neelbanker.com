import Link from 'next/link'
import type { ReactNode } from 'react'
import { AWARDS, DECISIONS, HAND, HIRING } from '@/lib/about'
import { AceArt, Plan, Skill } from './card-art'
import { AceMount } from './ace-mount'
import './ace.css'

const roles = ['Frontend', 'Backend', 'Mobile', 'DevOps', 'QA']
const people = Array.from({ length: 50 }, (_, i) => roles[(i + Math.floor(i / 5) * 2) % roles.length])

function Sides() {
  return <>{['left', 'right', 'top', 'bottom'].map(side => <i key={side} className={'ac-side ac-' + side} />)}</>
}

function Table() {
  return <div className="ac-table" aria-hidden="true">
    <div className="ac-shades">
      {Array.from({ length: 58 }, (_, i) => <i key={i} />)}
    </div>
    <div className="ac-camera">
      <div className="ac-object ac-main">
        <div className="ac-face ac-blue"><AceArt /><AceArt photo /><Skill i={0} /></div>
        <div className="ac-face ac-back ac-plan"><Plan /></div>
        <Sides />
      </div>
      <div className="ac-object ac-cube"><div className="ac-face" /><Sides /></div>
      {(['kept', 'gave'] as const).map((field, i) => <div key={field} className={'ac-object ac-block ac-block-' + i}>
        <div className="ac-face"><b>{i ? 'Gave up' : 'Kept'}</b>
          {DECISIONS.map(d => <span key={d.id}>{d[field]}</span>)}
        </div>
        <Sides />
      </div>)}
      {HAND.map((item, i) => <div key={item.id} data-skill={i} className={'ac-object ac-skill ac-suit-' + i}>
        <div className="ac-face"><Skill i={i} /></div>
        <div className="ac-face ac-back ac-blue"><AceArt /></div>
      </div>)}
      {people.map((role, i) => {
        const year = i === 22 ? AWARDS[0].year : i === 27 ? AWARDS[1].year : null
        return <div key={i} data-person={i} className={'ac-object ac-person ac-role-' + (i % 4)}>
          <div className="ac-face"><i /></div>
          <div className="ac-face ac-back">{year && <b>{year}</b>}<span>{role[0]}</span></div>
        </div>
      })}
    </div>
  </div>
}

function Choices({ group, labels }: { group: string; labels: readonly string[] }) {
  return <div className="ac-options" role="group" aria-label={group} data-group={group}>
    {labels.map((label, i) => <button type="button" key={label} aria-pressed={i === 0}>{label}</button>)}
  </div>
}

function Still({ children }: { children: ReactNode }) {
  return <div aria-hidden="true" className="ac-still">{children}</div>
}

export function AceStage({ header }: { header: ReactNode }) {
  return <section id="ace-track" aria-label="About Neel Banker">
    <div className="ac-stage">
      <div className="ac-wipe" aria-hidden="true"><i /><i /></div>
      {header}
      <section id="ace" className="ac-copy" tabIndex={-1}>
        <div>
          <h1>I can build any part of it<i aria-hidden="true" /></h1>
          <p>I’m Neel Banker, a technical architect in Ahmedabad, India. Currently working at Hashirai, where I build audit systems that record what AI agents did and why.</p>
          <p><strong>With AI beside me, I work across frontend, backend, mobile, DevOps, desktop apps and blockchain.</strong></p>
          <p className="ac-note">Hukum ka Ekka is Hindi for the trump ace, the card that can answer any suit. That’s how I like to work.</p>
          <div className="ac-actions"><a href="#architect" className="btn" data-next>Turn the card</a><a href="#facts" className="btn btn-o">Just the facts</a></div>
        </div>
        <Still><div className="ac-blue"><AceArt /></div></Still>
      </section>
      <section id="architect" className="ac-copy" tabIndex={-1}>
        <div>
          <h2>The architect</h2>
          <p>Every good decision gives something up. I say what it is before we build.</p>
          <Choices group="Decision" labels={DECISIONS.map(d => d.question)} />
          <div className="ac-answers" aria-live="polite">
            {DECISIONS.map(d => <div key={d.id}>
              <p className="ac-question">{d.question}</p>
              <h3>{d.project}</h3><p>{d.story}</p>
              <div className="ac-pair"><p><b>Kept</b> {d.kept}</p><p><b>Gave up</b> {d.gave}</p></div>
            </div>)}
          </div>
        </div>
        <Still><div className="ac-plan"><Plan /></div></Still>
      </section>
      <section id="builder" className="ac-copy" tabIndex={-1}>
        <div>
          <h2>The builder</h2>
          <p>Blockchain is one card in my hand. Pick any of the seven and see something I built with it.</p>
          <Choices group="Skill" labels={HAND.map(d => d.label)} />
          <div className="ac-answers" aria-live="polite">
            {HAND.map(d => <div key={d.id}>
              <p className="ac-question">{d.label}</p>
              <h3>{d.project}</h3><p>{d.line}</p>
              <a className="more" href={d.href}>{d.link}</a>
            </div>)}
          </div>
        </div>
        <Still>{HAND.map((d, i) => <div key={d.id} className={'ac-suit-' + i}><Skill i={i} /></div>)}</Still>
      </section>
      <section id="lead" className="ac-copy" tabIndex={-1}>
        <div>
          <h2>The team lead</h2>
          <p><strong>Blockchain Team Lead at SoluLab, Apr 2021 to May 2024</strong></p>
          <p>My team grew from 10 engineers to more than 50. My job changed too, from making the decisions to helping other people make good ones.</p>
          <h3>How I hired, in this order</h3>
          <ol>{HIRING.map(item => <li key={item.rule}><b>{item.rule}</b> {item.why}</li>)}</ol>
          <p>{AWARDS[0].name}, {AWARDS[0].year} and {AWARDS[1].year}.</p>
          <Link className="more" href="/writing/leading-blockchain-team-growth">What broke on the way to 50</Link>
        </div>
        <Still><div className="ac-person"><i /></div></Still>
      </section>
      <div className="ac-count" aria-hidden="true">10</div>
      <Table />
      <div className="ac-roles" role="group" aria-label="Team" data-group="Team">
            {people.map((role, i) => <button key={i} type="button" aria-label={`${i + 1} ${role}`}>{role[0]}</button>)}
      </div>
      <nav className="ac-nav" aria-label="About" data-group="About">
        {['Ace', 'Architect', 'Builder', 'Team lead'].map(label => <button type="button" key={label}>{label}</button>)}
        <span>Scroll to turn it</span>
      </nav>
    </div>
    <AceMount />
  </section>
}
