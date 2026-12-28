import { TABLE } from './about'
import { resume } from './resume'

export function dates({ start, end }: { start: string; end: string | null }) {
  return start.slice(0, 4) + TABLE.to + (end?.slice(0, 4) ?? TABLE.now)
}

const c = resume.contact
export const contacts = [
  [c.phone, 'tel:' + c.phone.replaceAll(' ', '')],
  [c.email, 'mailto:' + c.email],
  [c.location, ''],
  ...[c.linkedin, c.github, c.site].map((url) => [url.replace(/^https:\/\/(www\.)?/, ''), url]),
]
