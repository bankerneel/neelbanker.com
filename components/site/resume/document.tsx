import { resume as r, type Line } from '@/lib/resume'
import { TABLE } from '@/lib/about'
import { contacts, dates } from '@/lib/resume-format'

function Row({ item, children }: { item: Pick<Line, 'topics' | 'page'>; children: React.ReactNode }) {
  return (
    <li data-move="" data-topics={item.topics.join(' ')} className={item.page ? undefined : 'rs-full'}>
      <span>{children}</span>
    </li>
  )
}

function Ruler({ index }: { index: number }) {
  const roles = r.jobs[index].roles
  const start = Number(roles.at(-1)!.start.slice(0, 4))
  // The first band covers the time shared by both current roles.
  const end = index === 1 ? r.jobs[0].roles[0].start : roles[0].end
  const years = end ? Number(end.slice(0, 4)) - start : 0
  return (
    <aside aria-hidden="true" className="rs-ruler">
      <b>{end?.slice(0, 4) ?? TABLE.now}</b>
      {index === 0 && <i />}
      <i />
      {Array.from({ length: years - 1 }, (_, i) => (
        <span key={i} style={{ bottom: ((i + 1) * 100) / years + '%' }}>
          {start + i + 1}
        </span>
      ))}
      <b>{start}</b>
    </aside>
  )
}

export function Document() {
  const h = r.headings
  return (
    <article className="rs-sheet">
      <header>
        <h2 data-move="">{r.name}</h2>
        <strong data-move="">{r.role}</strong>
        <p data-move="">{r.scope}</p>
        <address data-move="">
          {[contacts.slice(0, 3), contacts.slice(3)].map((group) => (
            <div key={group[0][0]}>
              {group.map(([label, href]) =>
                href ? (
                  <a key={label} href={href}>
                    {label}
                  </a>
                ) : (
                  <span key={label}>{label}</span>
                ),
              )}
            </div>
          ))}
        </address>
      </header>
      <section className="rs-profile">
        <h3 data-move="">{h.profile}</h3>
        <p className="rs-line">
          {r.line.split(' ').map((word, i) => (
            <span key={i} data-move="">
              {i ? ' ' : ''}
              {word}
            </span>
          ))}
        </p>
        <button className="btn rs-copy" data-done={r.copied}>
          {r.copy}
        </button>
        <p className="rs-full">{r.profile}</p>
      </section>
      <section className="rs-jobs">
        <h3 data-move="">{h.jobs}</h3>
        {r.jobs.map((job, i) => (
          <div className="rs-job" key={job.company}>
            <Ruler index={i} />
            {job.roles.map((role) => (
              <div key={role.title}>
                <h4 data-move="">
                  <a href={job.href}>{job.company}</a> <span>{role.title}</span> <small>{job.place}</small>{' '}
                  <time>{dates(role)}</time>
                </h4>
                <ul>
                  {role.lines.map((line) => (
                    <Row key={line.text} item={line}>
                      {line.text}
                    </Row>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </section>
      <section className="rs-projects">
        <h3 data-move="">{h.projects}</h3>
        <ul>
          {r.projects.map((p) => (
            <Row key={p.name} item={p}>
              {p.href ? <a href={p.href}>{p.name}</a> : <b>{p.name}</b>} {p.text}{' '}
              <em className="rs-full">{p.stack}</em>
            </Row>
          ))}
        </ul>
      </section>
      <section>
        <h3 data-move="">{h.skills}</h3>
        <ul>
          {r.skills.map((s) => (
            <Row key={s.label} item={{ topics: s.topics, page: true }}>
              <b>{s.label}</b> {s.items}
            </Row>
          ))}
        </ul>
      </section>
      <section className="rs-education" data-move="">
        <h3>{h.education}</h3>
        {r.education.map((e, i) => (
          <div key={e.degree}>
            <p className="rs-degree">
              <b>{e.degree}</b> {e.school} <time>{dates(e)}</time>
            </p>
            {!i && (
              <p>
                {r.medal} <span className="rs-full">{r.paper}</span>
              </p>
            )}
          </div>
        ))}
      </section>
      <section className="rs-full">
        <h3>{h.awards}</h3>
        <ul>
          {r.awards.map((a) => (
            <li key={a.name}>
              <b>{a.name}</b> {a.from} {a.year}
            </li>
          ))}
        </ul>
      </section>
      <section className="rs-full">
        <h3>{h.talks}</h3>
        <ul>
          {r.talks.map((t) => (
            <li key={t.title}>
              {t.href ? <a href={t.href}>{t.title}</a> : t.title} {t.venue}
            </li>
          ))}
        </ul>
      </section>
      <section className="rs-full">
        <h3>{h.learning}</h3>
        <p>{r.learning}</p>
      </section>
      <section className="rs-full">
        <h3>{h.languages}</h3>
        <p>{r.languages}</p>
      </section>
    </article>
  )
}
