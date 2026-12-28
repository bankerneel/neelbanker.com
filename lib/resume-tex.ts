import { resume as r } from './resume'
import { contacts, dates } from './resume-format'

const escapes: Record<string, string> = {
  '\\': '\\textbackslash{}',
  '~': '\\textasciitilde{}',
  '^': '\\textasciicircum{}',
}
export const escapeTex = (value: string) =>
  value.replace(/[\\{}$&#%_^~]/g, (char) => escapes[char] ?? '\\' + char)

export function resumeTex(preamble: string) {
  const t = escapeTex
  const bold = (s: string) => `\\textbf{${t(s)}}`
  const link = (label: string, href: string) =>
    href ? `\\href{${t(new URL(href, r.contact.site).href)}}{${t(label)}}` : t(label)
  const section = (key: keyof typeof r.headings) => `\\section*{${t(r.headings[key])}}`
  const items = (rows: string[]) =>
    ['\\begin{itemize}', ...rows.map((row) => '\\item ' + row), '\\end{itemize}'].join('\n')
  const contact = contacts.map(([label, href]) => link(label, href))
  return [
    preamble.trimEnd().replaceAll('@name@', t(r.name)).replaceAll('@title@', t(r.title)),
    '\\begin{center}',
    `{\\Huge ${bold(r.name)}}\\\\[4pt]`,
    `{\\large ${t(r.role)}}\\\\[2pt]`,
    t(r.scope) + '\\\\[4pt]',
    '\\small ' + contact.slice(0, 3).join('\\quad ') + '\\\\[2pt]',
    contact.slice(3).join('\\quad '),
    '\\end{center}',
    section('profile'),
    t(r.line),
    '',
    t(r.profile),
    section('jobs'),
    ...r.jobs.flatMap((job) =>
      job.roles.flatMap((role) => [
        `\\role{${t(role.title)}}{${link(job.company, job.href)}}{${t(dates(role))}}{${t(job.place)}}`,
        items(role.lines.map((l) => t(l.text))),
      ]),
    ),
    section('projects'),
    items(r.projects.map((p) => `\\textbf{${link(p.name, p.href)}} ${t(p.text)} \\textit{${t(p.stack)}}`)),
    section('skills'),
    ...r.skills.map((s) => `\\skilltag{${t(s.label)}}${t(s.items)}\\par`),
    section('education'),
    ...r.education.flatMap((e, i) => [
      `${bold(e.degree)} ${t(e.school)} ${t(dates(e))}\\par`,
      ...(!i ? [t(r.medal) + ' ' + t(r.paper) + '\\par'] : []),
    ]),
    section('awards'),
    items(r.awards.map((a) => [bold(a.name), t(a.from), t(a.year)].join(' ').trimEnd())),
    section('talks'),
    items(r.talks.map((a) => link(a.title, a.href) + ' ' + t(a.venue))),
    section('learning'),
    t(r.learning),
    section('languages'),
    t(r.languages),
    '\\end{document}',
    '',
  ].join('\n')
}
