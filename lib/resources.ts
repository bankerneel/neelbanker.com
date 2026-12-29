import { readFileSync } from 'node:fs'
import matter from 'gray-matter'
import { getAllResourceMeta } from './mdx'

export const library = {
  title: 'Free Resources',
  description: 'Free guides and playbooks on blockchain architecture and smart contract security.',
  intro: 'Open either guide to read it for free. I’ve included a PDF at the end.',
}

export function guides() {
  return getAllResourceMeta().map(resource => {
    const { content } = matter(readFileSync(`content/resources/${resource.slug}.mdx`, 'utf8').replace(/\r\n/g, '\n'))
    const body = content.replace(/^# .+$/m, '').trim()
    const vault = resource.slug === 'blockchain-custody-guide'
    const parts = body.split(vault ? /\n\n(?=\|)/ : /\n(?=## )/)
    const pages = vault ? parts : [parts.slice(0,3).join('\n'), parts.slice(3).join('\n')]
    return { ...resource, vault, pages }
  })
}
