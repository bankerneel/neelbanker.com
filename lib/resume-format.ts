import { TABLE } from './about'
import { resume } from './resume'

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const month = (date: string) => {
  const [year, m] = date.split('-')
  return m ? months[+m - 1] + ' ' + year : year
}
export function dates({ start, end }: { start: string; end: string | null }) {
  return month(start) + TABLE.to + (end ? month(end) : TABLE.now)
}

const c = resume.contact
export const contacts = [
  [c.phone, 'tel:' + c.phone.replaceAll(' ', '')],
  [c.email, 'mailto:' + c.email],
  [c.location, ''],
  ...[c.linkedin, c.github, c.site].map((url) => [url.replace(/^https:\/\/(www\.)?/, ''), url]),
]
