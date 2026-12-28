import { readFileSync } from 'node:fs'
import { computeReadingTime } from './mdx'
import type { ArticleMeta } from '@/types/content'

export type WritingZoom = { sentence: string; parts: { heading: string; text: string }[] }

export function parseZooms(source: string): Record<string, WritingZoom> {
  return Object.fromEntries(source.replace(/<!--[\s\S]*?-->/g, '').split(/^## /m).slice(1).map(entry => {
    const [intro, ...sections] = entry.split(/^### /m)
    const [slug, ...sentence] = intro.split('\n')
    const parts = sections.map(section => {
      const [heading, ...lines] = section.split('\n')
      return { heading: heading.trim(), text: lines.join('\n').trim() }
    })
    return [slug.trim(), {sentence: sentence.join('\n').trim(), parts}]
  }))
}

export const zooms = parseZooms(readFileSync('content/writing-zooms.md', 'utf8'))
export const topics = { blockchain: 'Blockchain', ai: 'AI', leadership: 'Leadership' }
export const duration = (parts: WritingZoom['parts']) => computeReadingTime(parts.map(p => p.text).join(' '))

export function reading(article: ArticleMeta) {
  const {sentence, parts} = zooms[article.slug] ?? {sentence: article.excerpt, parts: []}
  const short = parts.length ? (duration(parts) === 1 ? 'One minute' : 'Two minutes') : ''
  return { sentence, parts, short, full: 'In full, ' + article.readingTime + ' min' }
}
