import { expect, test } from 'vitest'
import { getAllArticleMeta, getArticleBySlug } from '@/lib/mdx'
import { articleSections } from '@/lib/project-sections'
import { duration, zooms } from '@/lib/writing-zooms'

const articles = getAllArticleMeta()
test('only published slugs', () => expect(Object.keys(zooms).sort()).toEqual(articles.map(a => a.slug).sort()))
test.each(articles)('$slug has matching zooms', ({slug, readingTime}) => {
  const headings = articleSections(getArticleBySlug(slug).content).map(s => s.heading)
  const {sentence, parts} = zooms[slug]
  expect(sentence).toBeTruthy()
  expect(parts.length > 0).toBe(readingTime > 2)
  for (const {heading,text} of parts) {
    expect(headings).toContain(heading)
    expect(text).toBeTruthy()
  }
  expect(duration(parts)).toBeLessThanOrEqual(readingTime === 3 ? 1 : 2)
})
test('anchors include opening text, skip fences and avoid collisions', () => {
  expect(articleSections('Intro\n## Hi!\n~~~md\n## No\n~~~\n## Hi\n## Hi-1').map(s => s.id))
    .toEqual(['start','hi','hi-1','hi-1-1'])
})
