import { existsSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import matter from 'gray-matter'
import { guides } from '@/lib/resources'

it.each(guides())('stores a complete PDF and every section of $slug', ({slug, title, pages, fileUrl, comingSoon}) => {
  expect(existsSync('public'+fileUrl)).toBe(!comingSoon)
  const bytes = readFileSync((comingSoon ? 'content' : 'public')+fileUrl)
  expect(bytes.length).toBeGreaterThan(10240)
  expect(bytes.subarray(0,5).toString()).toBe('%PDF-')
  expect(bytes.subarray(-32).toString().trimEnd()).toMatch(/%%EOF$/)
  const {content} = matter(readFileSync('content/resources/'+slug+'.mdx','utf8'))
  expect(['# '+title,...pages].join(' ').replace(/\s+/g,' ')).toBe(content.trim().replace(/\s+/g,' '))
  expect(pages.every(page => page.trim())).toBe(true)
})
