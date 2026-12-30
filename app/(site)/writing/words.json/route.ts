import { getAllArticleMeta, getArticleBySlug } from '@/lib/mdx'
import { articleSections } from '@/lib/project-sections'
import { fromMarkdown } from 'mdast-util-from-markdown'
import { gfm } from 'micromark-extension-gfm'
import { gfmFromMarkdown } from 'mdast-util-gfm'
import { toString } from 'mdast-util-to-string'
import type { Nodes } from 'mdast'

export const dynamic = 'force-static'

// Preserve spacing between list items and table cells without splitting inline phrases.
function plain(node: Nodes): string {
  if (node.type === 'paragraph' || node.type === 'heading' || !('children' in node)) return toString(node)
  return node.children.map(plain).join(' ')
}

export function GET(){
  return Response.json(Object.fromEntries(getAllArticleMeta().map(({slug})=>[
    slug,articleSections(getArticleBySlug(slug).content).map(({id,heading,body})=>{
      const markdown=body.replace(/\{\/\*[\s\S]*?\*\/\}|<\/?Callout[^>]*>/g,'')
      const tree=fromMarkdown(markdown,{extensions:[gfm()],mdastExtensions:[gfmFromMarkdown()]})
      return {id,heading,text:plain(tree).replace(/\s+/g,' ').trim()}
    }),
  ])))
}
