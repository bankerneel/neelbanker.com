import { getAllArticleMeta } from '@/lib/mdx'
import { poster } from '@/lib/og'
import { topics } from '@/lib/writing-zooms'

// A plain route, because Next adds a hash to image files inside a route group and the address here has to stay fixed.
export const dynamic = 'force-static'

export function generateStaticParams() {
  return getAllArticleMeta().map((a) => ({ slug: a.slug }))
}

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = getAllArticleMeta().find((a) => a.slug === slug)
  if (!article) return new Response('Not found', { status: 404 })
  return poster(article.title, topics[article.pillar])
}
