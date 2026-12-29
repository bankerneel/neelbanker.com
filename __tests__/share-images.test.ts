// @vitest-environment node
import { expect, it } from 'vitest'
import home from '@/app/opengraph-image'
import article from '@/app/(site)/writing/[slug]/opengraph-image'
import { getAllArticleMeta } from '@/lib/mdx'

it('renders local PNG posters for the site and the longest article title', async () => {
  const longest = getAllArticleMeta().sort((a,b)=>b.title.length-a.title.length)[0]
  for (const image of [home(), await article({params:Promise.resolve(longest)})]) {
    expect(image.headers.get('content-type')).toContain('image/png')
    const png = Buffer.from(await image.arrayBuffer())
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200,630])
  }
})
