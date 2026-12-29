// @vitest-environment node
import { expect, it } from 'vitest'
import home from '@/app/opengraph-image'
import { GET as article } from '@/app/(site)/writing/[slug]/share.png/route'
import { generateMetadata } from '@/app/(site)/writing/[slug]/page'
import { getAllArticleMeta } from '@/lib/mdx'

it('renders local PNG posters for the site and the longest article title', async () => {
  const longest = getAllArticleMeta().sort((a,b)=>b.title.length-a.title.length)[0]
  for (const image of [home(), await article(new Request('https://neelbanker.com'),{params:Promise.resolve(longest)})]) {
    expect(image.headers.get('content-type')).toContain('image/png')
    const png = Buffer.from(await image.arrayBuffer())
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200,630])
  }
})

it('points each article at its own share picture', async () => {
  const { slug } = getAllArticleMeta()[0]
  const meta = await generateMetadata({ params: Promise.resolve({ slug }) } as never)
  expect(meta.openGraph?.images).toEqual([`/writing/${slug}/share.png`])
  expect(meta.twitter?.images).toEqual([`/writing/${slug}/share.png`])
})
