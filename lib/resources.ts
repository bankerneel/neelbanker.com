import { readFileSync } from 'node:fs'
import matter from 'gray-matter'
import { getAllResourceMeta } from './mdx'

export const library = {
  title: 'Resources',
  description: 'My guides to blockchain custody and smart contract security, with practical checks for engineering teams.',
  pending: 'Coming soon',
  writing: 'Two guides are on their way.',
  mixed: 'One guide is ready to read. The other is on its way.',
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
