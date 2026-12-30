import { expect, test } from 'vitest'
import { renderToReadableStream, renderToStaticMarkup } from 'react-dom/server'
import Writing from '@/app/(site)/writing/page'
import Article, { generateMetadata, generateStaticParams } from '@/app/(site)/writing/[slug]/page'
import { GET } from '@/app/(site)/writing/words.json/route'
import { getAllArticleMeta } from '@/lib/mdx'
import { reading } from '@/lib/writing-zooms'

const articles=getAllArticleMeta()
const index=GET().json()
test('the server archive links every static article in date order',()=>{
  const root=document.createElement('div')
  root.innerHTML=renderToStaticMarkup(<Writing/>)
  const paths=Array.from(root.querySelectorAll<HTMLAnchorElement>('.ln-entry h3 a'),a=>a.pathname)
  expect(paths).toEqual(generateStaticParams().map(({slug})=>'/writing/'+slug))
  expect(root.querySelectorAll('a[href$="?zoom=short"]')).toHaveLength(articles.filter(a=>reading(a).short).length)
})

test.each(articles)('search, metadata and full HTML agree for $slug',async article=>{
  const params=Promise.resolve({slug:article.slug})
  const meta=await generateMetadata({params})
  expect(meta.alternates?.canonical).toBe('/writing/'+article.slug)
  expect(meta.openGraph).toMatchObject({type:'article',publishedTime:article.date})
  const stream=await renderToReadableStream(await Article({params}))
  await stream.allReady
  const root=document.createElement('div')
  root.innerHTML=await new Response(stream).text()
  const {parts}=reading(article)
  expect(root.querySelectorAll('input[type=radio]')).toHaveLength(parts.length?3:2)
  expect(root.querySelector('input[checked]')).toHaveAttribute('value','full')
  const words=(await index)[article.slug]
  const sections=Array.from(root.querySelectorAll('article section'))
  expect(sections.map(s=>s.id)).toEqual(words.map((w:{id:string})=>w.id))
  expect(root.querySelectorAll('section .ln-short')).toHaveLength(parts.length)
  for(const section of sections) expect(section.querySelector('.ln-full')?.textContent).toBeTruthy()
  expect(root.querySelector('pre:not([tabindex])')).toBeNull()
})
