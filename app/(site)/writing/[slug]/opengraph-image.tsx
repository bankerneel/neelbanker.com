import { getAllArticleMeta } from '@/lib/mdx'
import { OG_SIZE, poster } from '@/lib/og'
import { topics } from '@/lib/writing-zooms'

export const size = OG_SIZE
export const contentType = 'image/png'
export const runtime = 'nodejs'

export function generateStaticParams() {
  return getAllArticleMeta().map((a) => ({ slug: a.slug }))
}

export default async function ArticleOGImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = getAllArticleMeta().find((a) => a.slug === slug)
  return poster(article?.title ?? 'Writing', article ? topics[article.pillar] : 'Writing')
}
